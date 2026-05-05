'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, Loader2, Trash2 } from 'lucide-react';
import UpgradeToProButton from '@/components/UpgradeToProButton';

type AlertRow = {
  id: string;
  societyId: number;
  societySlug: string;
  societyName: string;
  type: 'new_deal' | 'price_below_sqft';
  thresholdSqftPrice?: number;
  email?: string;
  triggered?: boolean;
  reason?: string;
};

export default function AlertsManager() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillId = searchParams.get('societyId');

  const [plan, setPlan] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<AlertRow[] | null>(null);
  const [societyId, setSocietyId] = useState(prefillId ?? '');
  const [type, setType] = useState<'new_deal' | 'price_below_sqft'>('new_deal');
  const [thresholdSqftPrice, setThresholdSqftPrice] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const [sess, al] = await Promise.all([
      fetch('/api/session').then((r) => r.json()),
      fetch('/api/alerts').then((r) => r.json()),
    ]);
    setPlan(sess.plan ?? 'free');
    setAlerts(al.alerts ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (prefillId) setSocietyId(prefillId);
  }, [prefillId]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const id = parseInt(societyId, 10);
    if (!Number.isFinite(id) || id <= 0) {
      setError('Enter a valid society ID (from the URL or search).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          societyId: id,
          type,
          thresholdSqftPrice:
            type === 'price_below_sqft' && thresholdSqftPrice.trim()
              ? Number(thresholdSqftPrice.replace(/,/g, ''))
              : undefined,
          email: email.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not create alert');
        return;
      }
      setSocietyId('');
      setThresholdSqftPrice('');
      router.replace('/alerts');
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const removeAlert = async (id: string) => {
    await fetch(`/api/alerts?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    load();
  };

  if (alerts === null || plan === null) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center gap-2 text-[var(--pt-text-muted)]">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Bell className="mx-auto h-10 w-10 text-[var(--pt-brand)]" />
      <h1 className="mt-6 text-center text-2xl font-semibold text-[var(--pt-text)]">
        Price & deal alerts
      </h1>
      <p className="mt-3 text-center text-sm text-[var(--pt-text-muted)]">
        Rules are evaluated against registered sales in our dataset. Email delivery is optional metadata for now —
        check this page or your dashboard for status.
      </p>

      <div className="mt-6 flex justify-center gap-2">
        <span className="rounded-full border border-[var(--pt-border)] px-3 py-1 text-xs font-medium uppercase text-[var(--pt-text-muted)]">
          {plan === 'pro' ? 'Pro' : 'Free'}
        </span>
        {plan === 'free' && <UpgradeToProButton />}
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-4 text-left">
        <div>
          <label htmlFor="societyId" className="block text-xs font-medium text-[var(--pt-text-muted)]">
            Society ID
          </label>
          <input
            id="societyId"
            type="text"
            inputMode="numeric"
            value={societyId}
            onChange={(e) => setSocietyId(e.target.value)}
            placeholder="e.g. 12"
            className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-4 py-3 text-sm"
          />
          <p className="mt-1 text-xs text-[var(--pt-text-muted)]">
            Open a society page — the ID is in <code className="rounded bg-slate-100 px-1">?societyId=</code> when you use Alerts from there, or check the URL slug against search.
          </p>
        </div>
        <div>
          <label htmlFor="type" className="block text-xs font-medium text-[var(--pt-text-muted)]">
            Alert type
          </label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value as 'new_deal' | 'price_below_sqft')}
            className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-4 py-3 text-sm"
          >
            <option value="new_deal">New registration</option>
            <option value="price_below_sqft">Avg ₹/sqft below threshold</option>
          </select>
        </div>
        {type === 'price_below_sqft' && (
          <div>
            <label htmlFor="thr" className="block text-xs font-medium text-[var(--pt-text-muted)]">
              Threshold ₹/sqft
            </label>
            <input
              id="thr"
              type="text"
              value={thresholdSqftPrice}
              onChange={(e) => setThresholdSqftPrice(e.target.value)}
              placeholder="e.g. 12000"
              className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-4 py-3 text-sm"
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="block text-xs font-medium text-[var(--pt-text-muted)]">
            Email (optional)
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-4 py-3 text-sm"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-[var(--pt-brand)] py-3 text-sm font-semibold text-white hover:bg-[var(--pt-brand-hover)] disabled:opacity-60"
        >
          {submitting ? 'Saving…' : 'Create alert'}
        </button>
      </form>

      {alerts.length > 0 && (
        <div className="mt-10 border-t border-[var(--pt-border)] pt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">
            Your alerts
          </h2>
          <ul className="mt-4 space-y-4">
            {alerts.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4"
              >
                <div>
                  <Link href={`/society/${a.societySlug}`} className="font-medium text-[var(--pt-brand)] hover:underline">
                    {a.societyName}
                  </Link>
                  <p className="text-xs text-[var(--pt-text-muted)]">
                    {a.type === 'new_deal' ? 'New registration' : 'Price below threshold'}
                    {a.thresholdSqftPrice != null && <> · {a.thresholdSqftPrice.toLocaleString('en-IN')}/sqft</>}
                  </p>
                  {a.reason && (
                    <p className="mt-2 text-xs">
                      {a.triggered ? (
                        <span className="font-medium text-amber-800">{a.reason}</span>
                      ) : (
                        <span className="text-[var(--pt-text-muted)]">{a.reason}</span>
                      )}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeAlert(a.id)}
                  className="inline-flex items-center gap-1 text-xs text-[var(--pt-text-muted)] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link href="/" className="mt-10 inline-block text-sm font-medium text-[var(--pt-brand)] hover:underline">
        ← Home
      </Link>
    </div>
  );
}

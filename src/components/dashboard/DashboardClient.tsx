'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bookmark, Bell, GitCompare, Loader2, Trash2 } from 'lucide-react';
import UpgradeToProButton from '@/components/UpgradeToProButton';

type Saved = {
  id: number;
  name: string;
  slug: string;
  areaName: string;
  cityName: string;
  avgPricePerSqft: number;
};

type AlertRow = {
  id: string;
  societyId: number;
  societySlug: string;
  societyName: string;
  type: string;
  thresholdSqftPrice?: number;
  triggered?: boolean;
  reason?: string;
};

export default function DashboardClient() {
  const [plan, setPlan] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved[] | null>(null);
  const [alerts, setAlerts] = useState<AlertRow[] | null>(null);

  const load = async () => {
    const [sess, sv, al] = await Promise.all([
      fetch('/api/session').then((r) => r.json()),
      fetch('/api/saved').then((r) => r.json()),
      fetch('/api/alerts').then((r) => r.json()),
    ]);
    setPlan(sess.plan ?? 'free');
    setSaved(sv.saved ?? []);
    setAlerts(al.alerts ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const removeSaved = async (id: number) => {
    await fetch(`/api/saved?societyId=${id}`, { method: 'DELETE' });
    load();
  };

  const removeAlert = async (id: string) => {
    await fetch(`/api/alerts?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    load();
  };

  if (saved === null || alerts === null || plan === null) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-[var(--pt-text-muted)]">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading your dashboard…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--pt-text)]">Your dashboard</h1>
          <p className="mt-2 text-sm text-[var(--pt-text-muted)]">
            Saved societies and alert rules tied to this browser session.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[var(--pt-border)] bg-[var(--pt-surface-muted)] px-3 py-1 text-xs font-medium uppercase text-[var(--pt-text-muted)]">
            {plan === 'pro' ? 'Pro' : 'Free'}
          </span>
          {plan === 'free' && <UpgradeToProButton />}
        </div>
      </div>

      <div className="mt-10 grid gap-6">
        <section className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-[var(--pt-brand)]" />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">
              Saved properties
            </h2>
          </div>
          {saved.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--pt-text-muted)]">
              No saves yet. Open a society and tap <strong>Save</strong> on the hero.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--pt-border)]">
              {saved.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0">
                  <div>
                    <Link
                      href={`/society/${s.slug}`}
                      className="font-medium text-[var(--pt-text)] hover:text-[var(--pt-brand)]"
                    >
                      {s.name}
                    </Link>
                    <p className="text-xs text-[var(--pt-text-muted)]">
                      {s.areaName}, {s.cityName}
                      {s.avgPricePerSqft > 0 && <> · avg ₹{Math.round(s.avgPricePerSqft).toLocaleString('en-IN')}/sqft</>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSaved(s.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--pt-border)] px-2 py-1 text-xs text-[var(--pt-text-muted)] hover:bg-slate-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[var(--pt-brand)]" />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">
              Alerts
            </h2>
          </div>
          {alerts.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--pt-text-muted)]">
              No alerts.{' '}
              <Link href="/alerts" className="font-medium text-[var(--pt-brand)] hover:underline">
                Create one
              </Link>{' '}
              or use <strong>Alerts</strong> on a society page.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--pt-border)]">
              {alerts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0">
                  <div>
                    <Link
                      href={`/society/${a.societySlug}`}
                      className="font-medium text-[var(--pt-text)] hover:text-[var(--pt-brand)]"
                    >
                      {a.societyName}
                    </Link>
                    <p className="text-xs text-[var(--pt-text-muted)]">
                      {a.type === 'new_deal' ? 'New registration' : 'Price below ₹/sqft threshold'}
                      {a.thresholdSqftPrice != null && (
                        <> · threshold {a.thresholdSqftPrice.toLocaleString('en-IN')}/sqft</>
                      )}
                    </p>
                    {a.reason && (
                      <p className="mt-1 text-xs text-[var(--pt-text)]">
                        {a.triggered ? (
                          <span className="font-medium text-amber-800">Triggered — {a.reason}</span>
                        ) : (
                          <span className="text-[var(--pt-text-muted)]">{a.reason}</span>
                        )}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAlert(a.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--pt-border)] px-2 py-1 text-xs text-[var(--pt-text-muted)] hover:bg-slate-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="rounded-xl border border-dashed border-[var(--pt-border)] bg-[var(--pt-surface-muted)] p-6">
          <div className="flex items-center gap-2 text-[var(--pt-text-muted)]">
            <GitCompare className="h-5 w-5" />
            <span className="text-sm font-medium text-[var(--pt-text)]">Compare stack</span>
          </div>
          <p className="mt-2 text-sm text-[var(--pt-text-muted)]">
            Side-by-side society compare is on the roadmap — use saved properties above to jump between societies for now.
          </p>
        </div>
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/check-deal"
          className="inline-block rounded-lg bg-[var(--pt-brand)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--pt-brand-hover)]"
        >
          Check a deal
        </Link>
      </div>
    </div>
  );
}

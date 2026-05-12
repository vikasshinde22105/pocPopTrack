'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle, Sparkles } from 'lucide-react';
import { evaluateDealQuote } from '@/lib/fairPriceQuote';
import { formatINR } from '@/lib/format';

interface SocietyOption {
  id: number;
  name: string;
  slug: string;
  areaName: string;
  cityName: string;
  avgPricePerSqft: number;
  priceRange: { min: number; max: number };
  totalSaleDeals: number;
}

export default function CheckDealClient() {
  const searchParams = useSearchParams();
  const preSlug = searchParams.get('society');

  const [list, setList] = useState<SocietyOption[]>([]);
  const [societyId, setSocietyId] = useState<number | ''>('');
  const [quotedLakh, setQuotedLakh] = useState('');
  const [sqft, setSqft] = useState('1000');

  useEffect(() => {
    fetch('/api/societies')
      .then((r) => r.json())
      .then((d: { societies: SocietyOption[] }) => {
        setList(d.societies || []);
        if (preSlug && d.societies?.length) {
          const m = d.societies.find((s) => s.slug === preSlug);
          if (m) setSocietyId(m.id);
        }
      });
  }, [preSlug]);

  const selected = useMemo(() => list.find((s) => s.id === societyId), [list, societyId]);

  const evaluation = useMemo(() => {
    if (!selected || selected.avgPricePerSqft <= 0) return null;
    const q = parseFloat(quotedLakh.replace(/,/g, ''));
    const s = parseInt(sqft, 10);
    if (!q || q <= 0 || !s || s <= 0) return null;
    return evaluateDealQuote({
      quotedTotal: q * 100000,
      sqft: s,
      avgPricePerSqft: selected.avgPricePerSqft,
      priceMinPerSqft: selected.priceRange.min,
      priceMaxPerSqft: selected.priceRange.max,
    });
  }, [quotedLakh, sqft, selected]);

  const Icon =
    evaluation?.verdict === 'good'
      ? CheckCircle2
      : evaluation?.verdict === 'overpriced'
        ? XCircle
        : AlertTriangle;

  const iconClass =
    evaluation?.verdict === 'good'
      ? 'text-[var(--pt-up)]'
      : evaluation?.verdict === 'overpriced'
        ? 'text-[var(--pt-down)]'
        : 'text-amber-600';

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--pt-text-muted)] hover:text-[var(--pt-brand)]"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--pt-brand)]/10">
          <Sparkles className="h-6 w-6 text-[var(--pt-brand)]" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--pt-text)]">Check my deal</h1>
          <p className="text-sm text-[var(--pt-text-muted)]">
            Compare your quote to registered transactions — Pune-first MVP.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-5 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
        <div>
          <label className="text-xs font-medium text-[var(--pt-text-muted)]">Society</label>
          <select
            value={societyId === '' ? '' : String(societyId)}
            onChange={(e) => setSocietyId(e.target.value ? parseInt(e.target.value, 10) : '')}
            className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-3 py-2.5 text-sm text-[var(--pt-text)]"
          >
            <option value="">Select society…</option>
            {list.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.areaName}, {s.cityName}
              </option>
            ))}
          </select>
          {selected && (
            <p className="mt-2 text-xs text-[var(--pt-text-muted)]">
              {selected.totalSaleDeals} sale registrations · avg {formatINR(selected.avgPricePerSqft)}/sqft
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[var(--pt-text-muted)]">Quoted price (₹ Lakh)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="95"
              value={quotedLakh}
              onChange={(e) => setQuotedLakh(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--pt-text-muted)]">Sqft (saleable)</label>
            <input
              type="text"
              inputMode="numeric"
              value={sqft}
              onChange={(e) => setSqft(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>
      </div>

      {evaluation && (
        <div className="mt-8 rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface-muted)] p-6">
          <div className="flex items-start gap-4">
            <Icon className={`h-10 w-10 shrink-0 ${iconClass}`} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">Result</p>
              <p className="mt-1 text-2xl font-bold capitalize text-[var(--pt-text)]">
                {evaluation.verdict === 'good'
                  ? 'Good deal'
                  : evaluation.verdict === 'overpriced'
                    ? 'Likely overpriced'
                    : 'Average vs registrations'}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--pt-text)]">{evaluation.summary}</p>
              <div className="mt-4 rounded-lg bg-white/80 p-4 text-sm">
                <p className="font-medium text-[var(--pt-text)]">Similar flats (registered)</p>
                <p className="mt-1 text-[var(--pt-text-muted)]">
                  Recent society average ~{formatINR(evaluation.fairMidPerSqft)}/sqft · observed band{' '}
                  {selected ? `${formatINR(selected.priceRange.min)}–${formatINR(selected.priceRange.max)}` : ''}{' '}
                  /sqft.
                </p>
              </div>
              {evaluation.suggestedOfferTotal != null && evaluation.verdict === 'overpriced' && (
                <p className="mt-4 text-sm font-semibold text-[var(--pt-text)]">
                  Indicative anchor: {formatINR(evaluation.suggestedOfferTotal)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-[var(--pt-text-muted)]">
        Alerts, saved deals & comparisons →{' '}
        <Link href="/dashboard" className="font-medium text-[var(--pt-brand)] hover:underline">
          Dashboard
        </Link>{' '}
        (coming soon)
      </p>
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { Scale, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { evaluateDealQuote } from '@/lib/fairPriceQuote';
import { formatINR } from '@/lib/format';

export default function NegotiationAssistant({
  societySlug,
  societyName,
  avgPricePerSqft,
  priceMinPerSqft,
  priceMaxPerSqft,
}: {
  societySlug: string;
  societyName: string;
  avgPricePerSqft: number;
  priceMinPerSqft: number;
  priceMaxPerSqft: number;
}) {
  const [quotedLakh, setQuotedLakh] = useState('');
  const [sqft, setSqft] = useState('1000');

  const evaluation = useMemo(() => {
    const q = parseFloat(quotedLakh.replace(/,/g, ''));
    const s = parseInt(sqft, 10);
    if (!q || q <= 0 || !s || s <= 0 || avgPricePerSqft <= 0) return null;
    const quotedTotal = q * 100000;
    return evaluateDealQuote({
      quotedTotal,
      sqft: s,
      avgPricePerSqft,
      priceMinPerSqft,
      priceMaxPerSqft,
    });
  }, [quotedLakh, sqft, avgPricePerSqft, priceMinPerSqft, priceMaxPerSqft]);

  const verdictStyles =
    evaluation?.verdict === 'good'
      ? 'border-[var(--pt-up)] bg-emerald-50/80 text-emerald-950'
      : evaluation?.verdict === 'overpriced'
        ? 'border-[var(--pt-down)] bg-red-50/80 text-red-950'
        : 'border-amber-200 bg-amber-50/80 text-amber-950';

  return (
    <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--pt-brand)]/10">
          <Scale className="h-5 w-5 text-[var(--pt-brand)]" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[var(--pt-text)]">Negotiation assistant</h2>
          <p className="text-sm text-[var(--pt-text-muted)]">
            Compare the seller&apos;s ask to recent registered deals — not listings.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--pt-text-muted)]">Quoted price (₹ Lakh)</label>
          <input
            type="text"
            inputMode="decimal"
            placeholder="e.g. 95"
            value={quotedLakh}
            onChange={(e) => setQuotedLakh(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-3 py-2 text-sm font-medium tabular-nums text-[var(--pt-text)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--pt-text-muted)]">Carpet / saleable sqft</label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="e.g. 1000"
            value={sqft}
            onChange={(e) => setSqft(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--pt-border)] bg-white px-3 py-2 text-sm font-medium tabular-nums text-[var(--pt-text)]"
          />
        </div>
      </div>

      {evaluation && (
        <div className={`mt-5 rounded-lg border-2 p-4 ${verdictStyles}`}>
          <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Verdict</p>
          <p className="mt-1 text-xl font-bold">
            {evaluation.verdict === 'good'
              ? 'Good deal'
              : evaluation.verdict === 'overpriced'
                ? 'Overpriced vs registrations'
                : 'Average'}
          </p>
          <p className="mt-2 text-sm leading-relaxed opacity-95">{evaluation.summary}</p>
          {evaluation.suggestedOfferTotal != null && evaluation.verdict === 'overpriced' && (
            <p className="mt-3 text-sm font-semibold">
              Suggested anchor offer: {formatINR(evaluation.suggestedOfferTotal)}{' '}
              <span className="font-normal opacity-80">(indicative, before negotiation)</span>
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pt-border)] pt-4">
        <p className="text-[11px] text-[var(--pt-text-muted)]">
          Full scenario modelling →{' '}
          <Link href={`/check-deal?society=${societySlug}`} className="font-medium text-[var(--pt-brand)] hover:underline">
            Check my deal
          </Link>
        </p>
        <Link
          href={`/check-deal?society=${societySlug}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--pt-brand)] hover:underline"
        >
          Open deal checker <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Landmark, Lock } from 'lucide-react';
import { formatINR } from '@/lib/format';
import UpgradeToProButton from '@/components/UpgradeToProButton';

type FreePayload = {
  plan: 'free';
  teaser: true;
  financialYear: string;
  midEstimatePerSqft: number;
  disclaimer: string;
  areaLabel: string;
  unlockMessage: string;
};

type ProPayload = {
  plan: 'pro';
  teaser: false;
  financialYear: string;
  circleRateBandMinPerSqft: number;
  circleRateBandMaxPerSqft: number;
  midEstimatePerSqft: number;
  avgRegisteredPricePerSqft: number;
  gapVsCircleMidPct: number | null;
  source: string;
  disclaimer: string;
  areaLabel: string;
};

export default function CircleRateCard({ societyId }: { societyId: number }) {
  const [data, setData] = useState<FreePayload | ProPayload | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/circle-rate?societyId=${societyId}`)
      .then((r) => {
        if (!r.ok) throw new Error('Failed');
        return r.json();
      })
      .then(setData)
      .catch(() => setErr('Could not load circle-rate estimate'));
  }, [societyId]);

  if (err || !data) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--pt-border)] bg-slate-50/50 p-6 text-sm text-[var(--pt-text-muted)]">
        {err || 'Loading…'}
      </div>
    );
  }

  if (data.plan === 'free') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex gap-3">
            <Landmark className="h-5 w-5 shrink-0 text-[var(--pt-text-muted)]" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-[var(--pt-text)]">Circle rate vs deal price</h3>
                <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                  <Lock className="h-3 w-3" /> Pro
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--pt-text-muted)]">FY {data.financialYear} · {data.areaLabel}</p>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-[var(--pt-text)]">
                ~{formatINR(data.midEstimatePerSqft)}
                <span className="text-sm font-normal text-[var(--pt-text-muted)]"> /sqft mid (teaser)</span>
              </p>
              <p className="mt-3 text-sm text-[var(--pt-text-muted)]">{data.unlockMessage}</p>
              <p className="mt-2 text-xs text-[var(--pt-text-muted)]">{data.disclaimer}</p>
            </div>
          </div>
          <UpgradeToProButton />
        </div>
      </div>
    );
  }

  const gap = data.gapVsCircleMidPct;
  return (
    <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
      <div className="flex gap-3">
        <Landmark className="h-5 w-5 shrink-0 text-[var(--pt-brand)]" />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[var(--pt-text)]">Circle rate vs registered deals</h3>
          <p className="mt-1 text-xs text-[var(--pt-text-muted)]">
            FY {data.financialYear} · {data.areaLabel} · model {data.source}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-medium uppercase text-[var(--pt-text-muted)]">Illustrative circle band</p>
              <p className="text-lg font-semibold tabular-nums text-[var(--pt-text)]">
                {formatINR(data.circleRateBandMinPerSqft)} – {formatINR(data.circleRateBandMaxPerSqft)}{' '}
                <span className="text-sm font-normal text-[var(--pt-text-muted)]">/sqft</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase text-[var(--pt-text-muted)]">Avg registered ₹/sqft</p>
              <p className="text-lg font-semibold tabular-nums text-[var(--pt-text)]">
                {data.avgRegisteredPricePerSqft > 0 ? formatINR(data.avgRegisteredPricePerSqft) : '—'}
              </p>
            </div>
          </div>
          {gap != null && (
            <p className="mt-4 text-sm text-[var(--pt-text)]">
              Deals vs mid circle estimate:{' '}
              <span className={gap > 0 ? 'font-semibold text-[var(--pt-up)]' : 'font-semibold text-[var(--pt-down)]'}>
                {gap > 0 ? '+' : ''}
                {gap}%
              </span>{' '}
              <span className="text-[var(--pt-text-muted)]">(registered avg vs synthetic circle mid)</span>
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-[var(--pt-text-muted)]">{data.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}

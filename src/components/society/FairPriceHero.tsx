import { TrendingUp, Percent } from 'lucide-react';
import { formatINR } from '@/lib/format';
import type { FairPriceBand } from '@/lib/fairPriceBand';

export default function FairPriceHero({
  societyName,
  band,
  avgPerSqft,
}: {
  societyName: string;
  band: FairPriceBand | null;
  avgPerSqft: number;
}) {
  if (!band) {
    return (
      <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">
          Fair price range
        </h2>
        <p className="mt-2 text-sm text-[var(--pt-text-muted)]">
          Not enough registered transactions in our dataset to estimate a reliable band for {societyName}. Upload IGR
          data or check back as more deals are added.
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--pt-border)] bg-gradient-to-br from-[var(--pt-surface)] to-slate-50/80 p-6 sm:p-8 shadow-[var(--pt-shadow)]">
      <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[var(--pt-brand)]/5 blur-2xl" aria-hidden />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-[var(--pt-brand)]/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--pt-brand)]">
            <TrendingUp className="h-3 w-3" />
            Fair price engine
          </span>
          <span className="text-[11px] text-[var(--pt-text-muted)]">Typical unit ~{band.typicalSqft.toLocaleString('en-IN')} sqft</span>
        </div>
        <h2 className="mt-3 text-lg font-semibold text-[var(--pt-text)] sm:text-xl">
          Estimated fair consideration (from registrations)
        </h2>
        <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-[var(--pt-text)] sm:text-4xl">
          {formatINR(band.lowTotal)}
          <span className="mx-2 text-xl font-normal text-[var(--pt-text-muted)]">–</span>
          {formatINR(band.highTotal)}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--pt-up)]/10">
              <Percent className="h-5 w-5 text-[var(--pt-up)]" />
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase text-[var(--pt-text-muted)]">Confidence</p>
              <p className="text-lg font-semibold tabular-nums text-[var(--pt-text)]">{band.confidence}%</p>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase text-[var(--pt-text-muted)]">Avg registered ₹/sqft</p>
            <p className="text-lg font-semibold tabular-nums text-[var(--pt-text)]">
              {avgPerSqft > 0 ? formatINR(avgPerSqft) : '—'}
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[var(--pt-text-muted)]">
          Range uses the 15th–85th percentile of total consideration in available sale registrations — similar to how
          execution platforms show volume clusters, not listing ask prices.
        </p>
      </div>
    </div>
  );
}

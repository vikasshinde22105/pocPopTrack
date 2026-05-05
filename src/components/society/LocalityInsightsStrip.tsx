import { MapPinned, LineChart } from 'lucide-react';
import Link from 'next/link';

export default function LocalityInsightsStrip({
  areaName,
  cityName,
  nearbyCount,
}: {
  areaName: string;
  cityName: string;
  nearbyCount: number;
}) {
  return (
    <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
            <MapPinned className="h-5 w-5 text-[var(--pt-text-muted)]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">
              Locality context
            </h3>
            <p className="mt-1 text-sm text-[var(--pt-text)]">
              {areaName}, {cityName}
            </p>
            <p className="mt-2 text-sm text-[var(--pt-text-muted)]">
              Long-horizon macro trends & rental yield indices →{' '}
              <Link href="/areas" className="font-medium text-[var(--pt-brand)] hover:underline">
                browse areas
              </Link>
              . Nearby societies ({nearbyCount}) shown below for relative pricing.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[var(--pt-border)] bg-slate-50 px-3 py-2 text-xs text-[var(--pt-text-muted)]">
          <LineChart className="h-4 w-4" />
          5-year micro-market curves — roadmap
        </div>
      </div>
    </div>
  );
}

import { MapPinned } from 'lucide-react';
import Link from 'next/link';
import FiveYearLocalityCurve from '@/components/society/FiveYearLocalityCurve';

export default function LocalityInsightsSection({
  societyId,
  areaName,
  cityName,
  nearbyCount,
}: {
  societyId: number;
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
              Locality · 5-year registered curve
            </h3>
            <p className="mt-1 text-sm text-[var(--pt-text)]">
              {areaName}, {cityName}
            </p>
            <p className="mt-2 text-sm text-[var(--pt-text-muted)]">
              Annual average ₹/sqft from IGR-style registrations in our dataset. Rental yield & demand scores →{' '}
              <Link href="/areas" className="font-medium text-[var(--pt-brand)] hover:underline">
                areas hub
              </Link>
              . Nearby societies: {nearbyCount}.
            </p>
          </div>
        </div>
      </div>
      <div className="mt-6">
        <FiveYearLocalityCurve societyId={societyId} />
      </div>
    </div>
  );
}

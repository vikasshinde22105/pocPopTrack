'use client';

import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Lock } from 'lucide-react';
import { formatINR } from '@/lib/format';
import UpgradeToProButton from '@/components/UpgradeToProButton';

interface Pt {
  year: number;
  avgPriceSqft: number;
  dealCount: number;
}

export default function FiveYearLocalityCurve({ societyId }: { societyId: number }) {
  const [payload, setPayload] = useState<{
    plan: string;
    points: Pt[];
    lockedOlderYears?: boolean;
    totalYearsWithData?: number;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/price-curve?societyId=${societyId}`)
      .then((r) => r.json())
      .then(setPayload);
  }, [societyId]);

  if (!payload?.points?.length) {
    return (
      <p className="text-sm text-[var(--pt-text-muted)]">
        Not enough yearly registrations to plot a 5-year curve yet.
      </p>
    );
  }

  const chartData = payload.points.map((p) => ({
    label: String(p.year),
    avgPriceSqft: p.avgPriceSqft,
    deals: p.dealCount,
  }));

  return (
    <div>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#71717a" />
            <YAxis
              tick={{ fontSize: 11 }}
              stroke="#71717a"
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              content={({ payload }) => {
                const row = payload?.[0]?.payload as { avgPriceSqft?: number; deals?: number } | undefined;
                if (row?.avgPriceSqft == null) return null;
                return (
                  <div className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-3 py-2 text-xs shadow-md">
                    <span className="font-medium text-[var(--pt-text)]">
                      {formatINR(row.avgPriceSqft)}/sqft
                    </span>
                    <span className="text-[var(--pt-text-muted)]"> · {row.deals ?? 0} deals</span>
                  </div>
                );
              }}
            />
            <Line type="monotone" dataKey="avgPriceSqft" stroke="var(--pt-brand)" strokeWidth={2} dot />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {payload.plan === 'free' && payload.lockedOlderYears && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-3">
          <p className="text-xs text-amber-950">
            <Lock className="inline h-3.5 w-3.5 -mt-0.5 mr-1" />
            Free shows the latest years with data. Pro unlocks the full 5-year registered curve
            {payload.totalYearsWithData != null && payload.totalYearsWithData > 0
              ? ` (${payload.totalYearsWithData} yrs with trades).`
              : '.'}
          </p>
          <UpgradeToProButton className="shrink-0" />
        </div>
      )}
    </div>
  );
}

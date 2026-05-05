import Link from 'next/link';
import { TrendingUp, TrendingDown, Minus, ArrowRight } from 'lucide-react';
import { formatINR, formatDate } from '@/lib/format';

export interface SearchResultSociety {
  id: number;
  name: string;
  slug: string;
  areaName: string;
  cityName: string;
  avgPricePerSqft: number;
  totalSaleDeals: number;
  lastDealDate: string | null;
  priceTrend: 'up' | 'down' | 'flat';
}

export default function SearchResultsTable({ societies }: { societies: SearchResultSociety[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-[var(--pt-shadow)]">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--pt-border)] bg-[var(--pt-surface-muted)] text-xs font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">
            <th className="px-4 py-3">Property / Society</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3 text-right">Avg ₹/sqft</th>
            <th className="px-4 py-3">Last registration</th>
            <th className="px-4 py-3 text-center">Trend</th>
            <th className="px-4 py-3 w-10" />
          </tr>
        </thead>
        <tbody>
          {societies.map((s) => (
            <tr key={s.id} className="border-b border-[var(--pt-border)] last:border-0 hover:bg-slate-50/80">
              <td className="px-4 py-3">
                <Link href={`/society/${s.slug}`} className="font-semibold text-[var(--pt-text)] hover:text-[var(--pt-brand)]">
                  {s.name}
                </Link>
                <p className="text-xs text-[var(--pt-text-muted)]">{s.totalSaleDeals} sale records</p>
              </td>
              <td className="px-4 py-3 text-[var(--pt-text-muted)]">
                {s.areaName}, {s.cityName}
              </td>
              <td className="px-4 py-3 text-right font-medium tabular-nums text-[var(--pt-text)]">
                {s.avgPricePerSqft > 0 ? formatINR(s.avgPricePerSqft) : '—'}
              </td>
              <td className="px-4 py-3 text-[var(--pt-text-muted)] tabular-nums">
                {s.lastDealDate ? formatDate(s.lastDealDate) : '—'}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-center">
                  {s.priceTrend === 'up' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-[var(--pt-up)]">
                      <TrendingUp className="h-3.5 w-3.5" /> Up
                    </span>
                  )}
                  {s.priceTrend === 'down' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-[var(--pt-down)]">
                      <TrendingDown className="h-3.5 w-3.5" /> Down
                    </span>
                  )}
                  {s.priceTrend === 'flat' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-[var(--pt-text-muted)]">
                      <Minus className="h-3.5 w-3.5" /> Flat
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <Link href={`/society/${s.slug}`} className="text-[var(--pt-brand)] hover:opacity-80" aria-label={`Open ${s.name}`}>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import { AlertTriangle, FileCheck, Layers, Lock } from 'lucide-react';
import type { PlanTier } from '@/lib/plan';

import UpgradeToProButton from '@/components/UpgradeToProButton';

export default function RiskAnalysisPanel({
  totalSaleDeals,
  totalRentDeals,
  priceSpreadPct,
  plan,
  priceVolatilityPct,
}: {
  totalSaleDeals: number;
  totalRentDeals: number;
  priceSpreadPct: number;
  plan: PlanTier;
  priceVolatilityPct: number | null;
}) {
  const liquidity = totalSaleDeals + totalRentDeals;
  const liquidityLabel =
    liquidity >= 20 ? 'High (many registrations)' : liquidity >= 8 ? 'Moderate' : 'Limited sample';

  const ownershipSignal =
    totalSaleDeals >= 10
      ? 'Multiple arms-length registrations observed — typical resale liquidity.'
      : 'Fewer registrations in dataset; validate chain of title independently.';

  return (
    <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-[var(--pt-shadow)]">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--pt-text-muted)]">Risk snapshot</h3>
      <p className="mt-1 text-xs text-[var(--pt-text-muted)]">
        Heuristic flags from transaction volume — not legal advice.
      </p>
      <ul className="mt-4 space-y-4">
        <li className="flex gap-3">
          <Layers className="h-5 w-5 shrink-0 text-[var(--pt-brand)]" />
          <div>
            <p className="text-sm font-medium text-[var(--pt-text)]">Liquidity score</p>
            <p className="text-sm text-[var(--pt-text-muted)]">{liquidityLabel} · {liquidity} deals tracked</p>
          </div>
        </li>
        <li className="flex gap-3">
          <FileCheck className="h-5 w-5 shrink-0 text-[var(--pt-up)]" />
          <div>
            <p className="text-sm font-medium text-[var(--pt-text)]">Ownership / resale pattern</p>
            <p className="text-sm text-[var(--pt-text-muted)]">{ownershipSignal}</p>
          </div>
        </li>
        <li className="flex gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-medium text-[var(--pt-text)]">Price dispersion</p>
            <p className="text-sm text-[var(--pt-text-muted)]">
              Registered ₹/sqft spread ~{priceSpreadPct}% between lowest and highest deals — wide spreads warrant
              deeper unit-level comparison (floor, wing, parking).
            </p>
          </div>
        </li>
        <li className="flex gap-3 rounded-lg border border-dashed border-[var(--pt-border)] bg-slate-50/80 p-3">
          <Lock className="h-5 w-5 shrink-0 text-slate-500" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[var(--pt-text)]">Volatility index</p>
            {plan === 'pro' && priceVolatilityPct != null ? (
              <p className="text-sm text-[var(--pt-text-muted)]">
                Coefficient of variation of registered ₹/sqft ≈ {priceVolatilityPct}% — higher values mean more
                dispersion across units and time.
              </p>
            ) : plan === 'pro' ? (
              <p className="text-sm text-[var(--pt-text-muted)]">
                Need at least three registered sales with ₹/sqft to compute volatility.
              </p>
            ) : (
              <>
                <p className="text-sm text-[var(--pt-text-muted)]">
                  Full cohort volatility and floor-wing breakdown unlock on Pro.
                </p>
                <div className="mt-2">
                  <UpgradeToProButton className="text-xs px-3 py-1.5" />
                </div>
              </>
            )}
          </div>
        </li>
      </ul>
    </div>
  );
}

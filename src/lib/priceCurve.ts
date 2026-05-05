import { getSaleDeals } from './db';

export interface AnnualPricePoint {
  year: number;
  avgPriceSqft: number;
  dealCount: number;
  medianTotalPrice: number;
}

/** Last 5 calendar years of registered sales (avg ₹/sqft per year). */
export function buildFiveYearCurve(societyId: number): AnnualPricePoint[] {
  const sales = getSaleDeals(societyId).filter((d) => d.pricePerSqft > 0 && d.dealDate);
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 4;
  const byYear = new Map<number, { sumSqft: number; sumTotal: number; count: number; totals: number[] }>();

  for (const d of sales) {
    const y = parseInt(d.dealDate.slice(0, 4), 10);
    if (y < startYear || y > currentYear) continue;
    if (!byYear.has(y)) byYear.set(y, { sumSqft: 0, sumTotal: 0, count: 0, totals: [] });
    const bucket = byYear.get(y)!;
    bucket.sumSqft += d.pricePerSqft;
    bucket.sumTotal += d.priceTotal;
    bucket.count += 1;
    bucket.totals.push(d.priceTotal);
  }

  const years: AnnualPricePoint[] = [];
  for (let y = startYear; y <= currentYear; y++) {
    const b = byYear.get(y);
    if (!b || b.count === 0) {
      years.push({ year: y, avgPriceSqft: 0, dealCount: 0, medianTotalPrice: 0 });
      continue;
    }
    const sorted = [...b.totals].sort((a, c) => a - c);
    const mid = sorted[Math.floor(sorted.length / 2)] ?? 0;
    years.push({
      year: y,
      avgPriceSqft: Math.round(b.sumSqft / b.count),
      dealCount: b.count,
      medianTotalPrice: mid,
    });
  }
  return years;
}

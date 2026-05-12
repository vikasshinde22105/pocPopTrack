import { getSaleDeals } from './db';

export interface FairPriceBand {
  lowTotal: number;
  highTotal: number;
  typicalSqft: number;
  confidence: number;
  dealCount: number;
  basis: 'transaction_percentiles' | 'none';
}

/** Fair band from registered sale consideration amounts (server / RSC only). */
export function computeFairPriceBand(societyId: number): FairPriceBand | null {
  const sales = getSaleDeals(societyId).filter(
    (d) => d.priceTotal > 100000 && d.areaSqft > 0 && d.pricePerSqft > 0,
  );
  if (sales.length === 0) return null;

  const totals = sales.map((d) => d.priceTotal).sort((a, b) => a - b);
  const sqfts = sales.map((d) => d.areaSqft);
  const typicalSqft = Math.round(sqfts.reduce((a, b) => a + b, 0) / sqfts.length);

  const p = (q: number) => totals[Math.min(totals.length - 1, Math.floor(q * (totals.length - 1)))];
  const lowTotal = p(0.15);
  const highTotal = p(0.85);

  const confidence = Math.min(92, 42 + sales.length * 1.8);

  return {
    lowTotal,
    highTotal,
    typicalSqft,
    confidence: Math.round(confidence),
    dealCount: sales.length,
    basis: 'transaction_percentiles',
  };
}

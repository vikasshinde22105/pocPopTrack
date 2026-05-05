import { getSaleDeals } from './db';

export interface FairPriceBand {
  lowTotal: number;
  highTotal: number;
  typicalSqft: number;
  confidence: number;
  dealCount: number;
  basis: 'transaction_percentiles' | 'none';
}

/** Fair band from registered sale consideration amounts (not broker listings). */
export function computeFairPriceBand(societyId: number): FairPriceBand | null {
  const sales = getSaleDeals(societyId).filter(
    (d) => d.priceTotal > 100000 && d.areaSqft > 0 && d.pricePerSqft > 0,
  );
  if (sales.length === 0) return null;

  const totals = sales.map((d) => d.priceTotal).sort((a, b) => a - b);
  const sqfts = sales.map((d) => d.areaSqft);
  const typicalSqft = Math.round(
    sqfts.reduce((a, b) => a + b, 0) / sqfts.length,
  );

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

export type DealVerdict = 'good' | 'average' | 'overpriced';

export interface DealEvaluation {
  verdict: DealVerdict;
  quotedTotal: number;
  sqft: number;
  impliedPerSqft: number;
  fairMidPerSqft: number;
  pctVsFair: number;
  suggestedOfferTotal: number | null;
  summary: string;
}

/** Compare user quote to fair mid from transactions. */
export function evaluateDealQuote(params: {
  quotedTotal: number;
  sqft: number;
  avgPricePerSqft: number;
  priceMinPerSqft: number;
  priceMaxPerSqft: number;
}): DealEvaluation {
  const { quotedTotal, sqft, avgPricePerSqft, priceMinPerSqft, priceMaxPerSqft } = params;
  const impliedPerSqft = sqft > 0 ? Math.round(quotedTotal / sqft) : 0;
  const fairMidPerSqft = avgPricePerSqft;
  const pctVsFair =
    fairMidPerSqft > 0 ? ((impliedPerSqft - fairMidPerSqft) / fairMidPerSqft) * 100 : 0;

  let verdict: DealVerdict = 'average';
  if (impliedPerSqft <= fairMidPerSqft * 0.98 && fairMidPerSqft > 0) {
    verdict = 'good';
  } else if (impliedPerSqft > fairMidPerSqft * 1.05 && fairMidPerSqft > 0) {
    verdict = 'overpriced';
  }

  const suggestedOfferTotal =
    fairMidPerSqft > 0 && sqft > 0 ? Math.round(fairMidPerSqft * sqft * 0.98) : null;

  let summary = '';
  if (verdict === 'good') {
    summary = `Your implied rate (~${formatPerSqft(impliedPerSqft)}) is at or below typical registered deals for similar inventory.`;
  } else if (verdict === 'overpriced') {
    const offerHint =
      suggestedOfferTotal != null
        ? ` An indicative anchor from recent registrations is ${formatINRShort(suggestedOfferTotal)}.`
        : '';
    summary = `Your quote is roughly ${Math.abs(Math.round(pctVsFair))}% above the average registered ₹/sqft for this society.${offerHint}`;
  } else {
    summary = `Around the middle of recent registered transactions (${formatPerSqft(priceMinPerSqft)}–${formatPerSqft(priceMaxPerSqft)} / sqft band).`;
  }

  return {
    verdict,
    quotedTotal,
    sqft,
    impliedPerSqft,
    fairMidPerSqft,
    pctVsFair,
    suggestedOfferTotal,
    summary,
  };
}

function formatPerSqft(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

function formatINRShort(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${n.toLocaleString('en-IN')}`;
}

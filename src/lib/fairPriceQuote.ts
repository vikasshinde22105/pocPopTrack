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

/** Compare user quote to fair mid from transactions (no server data — safe on client). */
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

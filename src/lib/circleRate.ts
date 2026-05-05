/**
 * Synthetic ward / circle-rate style benchmarks for demo + API.
 * Replace with municipal ready-reckoner integration when licensed.
 * Values are illustrative ₹/sqft residential composite hints by locality.
 */

const LOCALITY_HINTS: { match: RegExp; city?: RegExp; minSqft: number; maxSqft: number; fy: string }[] = [
  { match: /hinjewadi|wakad|baner/i, city: /pune/i, minSqft: 5200, maxSqft: 9800, fy: '2024-25' },
  { match: /kharadi|viman|hadapsar|fursungi|phursungi|fur/i, city: /pune/i, minSqft: 4800, maxSqft: 9200, fy: '2024-25' },
  { match: /pune/i, city: /pune/i, minSqft: 4500, maxSqft: 11000, fy: '2024-25' },
  { match: /powai|andheri|bandra/i, city: /mumbai/i, minSqft: 12000, maxSqft: 28000, fy: '2024-25' },
  { match: /whitefield|electronic|koramangala/i, city: /bangalore/i, minSqft: 6800, maxSqft: 14500, fy: '2024-25' },
];

export interface CircleRateEstimate {
  financialYear: string;
  /** Illustrative residential stamp-duty benchmark band (₹/sqft). */
  circleRateBandMinPerSqft: number;
  circleRateBandMaxPerSqft: number;
  midEstimatePerSqft: number;
  source: 'synthetic_locality_model';
  disclaimer: string;
  areaLabel: string;
}

export function estimateCircleRateForLocality(areaName: string, cityName: string): CircleRateEstimate {
  const area = areaName.trim();
  const city = cityName.trim();
  let row = LOCALITY_HINTS.find((r) => r.match.test(area) && (!r.city || r.city.test(city)));
  if (!row) row = LOCALITY_HINTS.find((r) => r.match.test(city));
  if (!row) {
    return {
      financialYear: '2024-25',
      circleRateBandMinPerSqft: 3500,
      circleRateBandMaxPerSqft: 12000,
      midEstimatePerSqft: 6500,
      source: 'synthetic_locality_model',
      disclaimer:
        'Broad default band — no ward match. Connect official ready reckoner for precision.',
      areaLabel: `${area}, ${city}`,
    };
  }
  const mid = Math.round((row.minSqft + row.maxSqft) / 2);
  return {
    financialYear: row.fy,
    circleRateBandMinPerSqft: row.minSqft,
    circleRateBandMaxPerSqft: row.maxSqft,
    midEstimatePerSqft: mid,
    source: 'synthetic_locality_model',
    disclaimer:
      'Illustrative benchmark for UX — not government stamp value. Integrate sub-registrar ready reckoner for compliance.',
    areaLabel: `${area}, ${city}`,
  };
}

import type { UserAlert } from './userStore';

export interface AlertWithStatus extends UserAlert {
  triggered: boolean;
  reason: string;
}

export function evaluateAlert(
  alert: UserAlert,
  snapshot: {
    lastDealDate: string | null;
    avgPricePerSqft: number;
    totalSaleDeals: number;
  },
): { triggered: boolean; reason: string } {
  if (alert.type === 'new_deal') {
    const base = alert.baselineLastDealDate;
    const latest = snapshot.lastDealDate;
    if (latest && base && latest > base) {
      return { triggered: true, reason: 'New sale registration recorded after you subscribed.' };
    }
    if (
      alert.baselineDealCount != null &&
      snapshot.totalSaleDeals > alert.baselineDealCount
    ) {
      return { triggered: true, reason: 'Additional sale registrations vs when you subscribed.' };
    }
    return { triggered: false, reason: '' };
  }

  if (alert.type === 'price_below_sqft' && alert.thresholdSqftPrice != null) {
    if (snapshot.avgPricePerSqft > 0 && snapshot.avgPricePerSqft <= alert.thresholdSqftPrice) {
      return {
        triggered: true,
        reason: `Registered avg ₹/sqft (${snapshot.avgPricePerSqft.toLocaleString('en-IN')}) is at or below your threshold.`,
      };
    }
    return { triggered: false, reason: '' };
  }

  return { triggered: false, reason: '' };
}

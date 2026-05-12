import type { SaleDeal } from './types';
import type { SocietyRegistryFile } from './societyRegistryTypes';

function floorOrdinal(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n) || n <= 0) return 'Ground';
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
  return `${Math.trunc(n)}${suffix}`;
}

function flatTypeFromSqft(areaSqft: number): string {
  if (areaSqft >= 1500) return '4 BHK';
  if (areaSqft >= 1000) return '3 BHK';
  if (areaSqft >= 400) return '2 BHK';
  if (areaSqft > 0) return '1 BHK';
  return 'Other';
}

/** Map one registry JSON file into `SaleDeal` rows. `startDealId` keeps IDs unique across societies. */
export function registryFileToSaleDeals(
  raw: SocietyRegistryFile,
  societyId: number,
  startDealId: number,
): { deals: SaleDeal[]; nextDealId: number } {
  const out: SaleDeal[] = [];
  let id = startDealId;

  for (const r of raw.records) {
    if (r.ignored) continue;
    if ((r.transaction_type || '').toUpperCase() !== 'SALE') continue;

    const p = r.property || {};
    const areaSqft = Number(p.area_sqft) || 0;
    if (areaSqft <= 0) continue;

    const priceTotal = Number(r.agreement_value) || 0;
    if (priceTotal <= 100_000) continue;

    const pricePerSqft = Math.round(priceTotal / areaSqft);
    const floorNum = p.floor;
    const tower = (p.tower ?? '').toString().trim();
    const flatNo = (p.flat_number ?? '').toString().trim();

    out.push({
      id: id++,
      societyId,
      flatType: flatTypeFromSqft(areaSqft),
      areaSqft,
      priceTotal,
      pricePerSqft,
      floor: floorOrdinal(typeof floorNum === 'number' ? floorNum : undefined),
      dealDate: (r.registration_date || r.dateofexecution || '').slice(0, 10),
      stampDuty: Number(r.stampdutypaid) || 0,
      registrationFee: Number(r.registrationfees) || 0,
      ...(tower ? { wing: tower } : {}),
      ...(flatNo ? { flatUnit: flatNo } : {}),
      transactionType: r.transaction_type,
      saleCategory: r.sale_category,
      dateOfExecution: (r.dateofexecution || '').slice(0, 10),
    });
  }

  return { deals: out, nextDealId: id };
}

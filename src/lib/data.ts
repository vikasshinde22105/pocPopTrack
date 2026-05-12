import type { City, Area, Society, SaleDeal, RentDeal } from "./types";

/**
 * Legacy seed arrays — intentionally empty. All societies and deals load from
 * `data/societies/*.json` registry files (see `db.ts` + `societyRegistryDisk.ts`).
 */
export const cities: City[] = [];
export const areas: Area[] = [];
export const societies: Society[] = [];
export const saleDeals: SaleDeal[] = [];
export const rentDeals: RentDeal[] = [];

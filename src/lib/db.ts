import type { City, Area, Society, SaleDeal, RentDeal } from './types';
import { cities as seedCities, areas as seedAreas, societies as seedSocieties, saleDeals as seedSaleDeals, rentDeals as seedRentDeals } from './data';

type UploadedBundle = {
  cities: City[];
  areas: Area[];
  societies: Society[];
  saleDeals: SaleDeal[];
  rentDeals: RentDeal[];
};

let cachedUploaded: UploadedBundle | null = null;
let cacheTimestamp = 0;

const isServer = typeof window === 'undefined';

function getUploaded(): UploadedBundle {
  const empty: UploadedBundle = { cities: [], areas: [], societies: [], saleDeals: [], rentDeals: [] };

  if (!isServer) return empty;

  const now = Date.now();
  if (cachedUploaded && now - cacheTimestamp < 5000) return cachedUploaded;

  try {
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(process.cwd(), 'data', 'uploads.json');
    if (!fs.existsSync(filePath)) {
      cachedUploaded = empty;
      cacheTimestamp = now;
      return empty;
    }
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const entries = raw.societies || [];
    cachedUploaded = {
      cities: entries.map((u: any) => u.city),
      areas: entries.map((u: any) => u.area),
      societies: entries.map((u: any) => u.society),
      saleDeals: entries.flatMap((u: any) => u.saleDeals),
      rentDeals: entries.flatMap((u: any) => u.rentDeals),
    };
    cacheTimestamp = now;
  } catch {
    cachedUploaded = empty;
    cacheTimestamp = now;
  }
  return cachedUploaded!;
}

function norm(s: string): string {
  return s.replace(/\s+/g, ' ').trim().toLowerCase();
}

interface MergedData {
  cities: City[];
  areas: Area[];
  societies: Society[];
  saleDeals: SaleDeal[];
  rentDeals: RentDeal[];
}

let mergedCache: MergedData | null = null;
let mergedCacheTs = 0;

function getMerged(): MergedData {
  const now = Date.now();
  if (mergedCache && now - mergedCacheTs < 5000) return mergedCache;

  const up = getUploaded();

  // Build city ID remap: uploaded city ID -> seed city ID (if name matches)
  const seedCityByName = new Map(seedCities.map(c => [norm(c.name), c]));
  const cityIdMap = new Map<number, number>();
  const extraCities: City[] = [];
  const seenCityNames = new Set(seedCities.map(c => norm(c.name)));

  for (const c of up.cities) {
    const n = norm(c.name);
    const seedMatch = seedCityByName.get(n);
    if (seedMatch) {
      cityIdMap.set(c.id, seedMatch.id);
    } else if (!seenCityNames.has(n)) {
      seenCityNames.add(n);
      cityIdMap.set(c.id, c.id);
      extraCities.push(c);
    } else {
      const existing = extraCities.find(ec => norm(ec.name) === n);
      if (existing) cityIdMap.set(c.id, existing.id);
    }
  }

  // Build area ID remap
  const seedAreaByKey = new Map(seedAreas.map(a => [`${norm(a.name)}|${a.cityId}`, a]));
  const areaIdMap = new Map<number, number>();
  const extraAreas: Area[] = [];
  const seenAreaKeys = new Set(seedAreas.map(a => `${norm(a.name)}|${a.cityId}`));

  for (const a of up.areas) {
    const remappedCityId = cityIdMap.get(a.cityId) ?? a.cityId;
    const key = `${norm(a.name)}|${remappedCityId}`;
    const seedMatch = seedAreaByKey.get(key);
    if (seedMatch) {
      areaIdMap.set(a.id, seedMatch.id);
    } else if (!seenAreaKeys.has(key)) {
      seenAreaKeys.add(key);
      const remapped = { ...a, cityId: remappedCityId };
      areaIdMap.set(a.id, a.id);
      extraAreas.push(remapped);
    } else {
      const existing = extraAreas.find(ea => `${norm(ea.name)}|${ea.cityId}` === key);
      if (existing) areaIdMap.set(a.id, existing.id);
    }
  }

  // Remap societies
  const seedSlugs = new Set(seedSocieties.map(s => s.slug));
  const seenSlugs = new Set<string>();
  const extraSocieties: Society[] = [];

  for (const s of up.societies) {
    if (seedSlugs.has(s.slug) || seenSlugs.has(s.slug)) continue;
    seenSlugs.add(s.slug);
    const remappedAreaId = areaIdMap.get(s.areaId) ?? s.areaId;
    extraSocieties.push({ ...s, areaId: remappedAreaId });
  }

  // Remap deals
  const extraSales = up.saleDeals.map(d => ({
    ...d,
  }));
  const extraRents = up.rentDeals.map(d => ({
    ...d,
  }));

  mergedCache = {
    cities: [...seedCities, ...extraCities],
    areas: [...seedAreas, ...extraAreas],
    societies: [...seedSocieties, ...extraSocieties],
    saleDeals: [...seedSaleDeals, ...extraSales],
    rentDeals: [...seedRentDeals, ...extraRents],
  };
  mergedCacheTs = now;
  return mergedCache;
}

function allCities(): City[] { return getMerged().cities; }
function allAreas(): Area[] { return getMerged().areas; }
function allSocieties(): Society[] { return getMerged().societies; }
function allSaleDeals(): SaleDeal[] { return getMerged().saleDeals; }
function allRentDeals(): RentDeal[] { return getMerged().rentDeals; }

export function getCities(): City[] {
  return allCities();
}

export function getCityById(id: number): City | undefined {
  return allCities().find((c) => c.id === id);
}

export function getAreas(cityId?: number): Area[] {
  const areas = allAreas();
  if (cityId === undefined) return areas;
  return areas.filter((a) => a.cityId === cityId);
}

export function getAreaById(id: number): Area | undefined {
  return allAreas().find((a) => a.id === id);
}

export function getSocietyById(id: number): Society | undefined {
  return allSocieties().find((s) => s.id === id);
}

export function getSocieties(areaId?: number): Society[] {
  const societies = allSocieties();
  if (areaId === undefined) return societies;
  return societies.filter((s) => s.areaId === areaId);
}

export function getSocietyBySlug(slug: string): Society | undefined {
  return allSocieties().find((s) => s.slug === slug);
}

export function getSaleDeals(societyId: number): SaleDeal[] {
  return allSaleDeals()
    .filter((d) => d.societyId === societyId)
    .sort((a, b) => b.dealDate.localeCompare(a.dealDate));
}

export function getRentDeals(societyId: number): RentDeal[] {
  return allRentDeals()
    .filter((d) => d.societyId === societyId)
    .sort((a, b) => b.dealDate.localeCompare(a.dealDate));
}

export function getNearbySocieties(societyId: number, limit = 6): Society[] {
  const societies = allSocieties();
  const areas = allAreas();
  const society = societies.find((s) => s.id === societyId);
  if (!society) return [];

  const sameArea = societies.filter(
    (s) => s.areaId === society.areaId && s.id !== societyId
  );

  const area = areas.find((a) => a.id === society.areaId);
  if (!area) return sameArea.slice(0, limit);

  const sameCityAreaIds = areas
    .filter((a) => a.cityId === area.cityId && a.id !== society.areaId)
    .map((a) => a.id);

  const sameCityDifferentArea = societies.filter((s) =>
    sameCityAreaIds.includes(s.areaId)
  );

  return [...sameArea, ...sameCityDifferentArea].slice(0, limit);
}

export function searchSocieties(query: string): Society[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const areas = allAreas();
  const cities = allCities();
  const societies = allSocieties();
  const areaMap = new Map(areas.map((a) => [a.id, a]));
  const cityMap = new Map(cities.map((c) => [c.id, c]));

  return societies.filter((s) => {
    if (s.name.toLowerCase().includes(q)) return true;
    const area = areaMap.get(s.areaId);
    if (area?.name.toLowerCase().includes(q)) return true;
    if (area) {
      const city = cityMap.get(area.cityId);
      if (city?.name.toLowerCase().includes(q)) return true;
    }
    if (s.builderName.toLowerCase().includes(q)) return true;
    return false;
  });
}

export function getAreaWithCity(areaId: number): { area: Area; city: City } | undefined {
  const area = allAreas().find((a) => a.id === areaId);
  if (!area) return undefined;
  const city = allCities().find((c) => c.id === area.cityId);
  if (!city) return undefined;
  return { area, city };
}

export function inferBHK(deal: { flatType: string; areaSqft: number }): string {
  const ft = deal.flatType.toLowerCase();
  if (ft.includes('1 bhk') || ft.includes('1bhk')) return '1 BHK';
  if (ft.includes('2 bhk') || ft.includes('2bhk')) return '2 BHK';
  if (ft.includes('3 bhk') || ft.includes('3bhk')) return '3 BHK';
  if (ft.includes('4 bhk') || ft.includes('4bhk')) return '4 BHK';
  if (deal.areaSqft >= 1500) return '4 BHK';
  if (deal.areaSqft >= 1000) return '3 BHK';
  if (deal.areaSqft >= 400) return '2 BHK';
  if (deal.areaSqft > 0) return '1 BHK';
  return 'Other';
}

export function getSocietyStats(societyId: number) {
  const sales = allSaleDeals().filter((d) => d.societyId === societyId);
  const rents = allRentDeals().filter((d) => d.societyId === societyId);

  const validSales = sales.filter(d => d.pricePerSqft > 0);
  const avgPricePerSqft = validSales.length > 0
    ? Math.round(validSales.reduce((sum, d) => sum + d.pricePerSqft, 0) / validSales.length)
    : 0;

  const avgRentByBHK = (bhk: string) => {
    const f = rents.filter((r) => {
      const label = r.flatType.toLowerCase();
      if (label.includes(bhk.toLowerCase())) return true;
      return inferBHK(r) === bhk;
    });
    return f.length > 0 ? Math.round(f.reduce((s, r) => s + r.rentMonthly, 0) / f.length) : 0;
  };

  const avgSaleByBHK = (bhk: string) => {
    const f = validSales.filter((d) => inferBHK(d) === bhk);
    return f.length > 0 ? Math.round(f.reduce((s, d) => s + d.pricePerSqft, 0) / f.length) : 0;
  };

  const prices = validSales.map((d) => d.pricePerSqft);
  const rentAmounts = rents.map((r) => r.rentMonthly);

  return {
    avgPricePerSqft,
    avgRent2BHK: avgRentByBHK('2 BHK'),
    avgRent3BHK: avgRentByBHK('3 BHK'),
    avgPrice2BHK: avgSaleByBHK('2 BHK'),
    avgPrice3BHK: avgSaleByBHK('3 BHK'),
    totalSaleDeals: sales.length,
    totalRentDeals: rents.length,
    priceRange: prices.length > 0 ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: 0, max: 0 },
    rentRange: rentAmounts.length > 0 ? { min: Math.min(...rentAmounts), max: Math.max(...rentAmounts) } : { min: 0, max: 0 },
  };
}

export function getSocietyPriceTrendMeta(societyId: number): {
  lastDealDate: string | null;
  priceTrend: 'up' | 'down' | 'flat';
} {
  const sales = getSaleDeals(societyId).filter((d) => d.pricePerSqft > 0);
  if (sales.length === 0) {
    return { lastDealDate: null, priceTrend: 'flat' };
  }
  const lastDealDate = sales[0]?.dealDate ?? null;
  if (sales.length < 6) {
    return { lastDealDate, priceTrend: 'flat' };
  }
  const n = sales.length;
  const mid = Math.floor(n / 2);
  const recentAvg =
    sales.slice(0, mid).reduce((a, d) => a + d.pricePerSqft, 0) / mid;
  const olderAvg =
    sales.slice(mid).reduce((a, d) => a + d.pricePerSqft, 0) / (n - mid);
  let priceTrend: 'up' | 'down' | 'flat' = 'flat';
  if (recentAvg > olderAvg * 1.02) priceTrend = 'up';
  else if (recentAvg < olderAvg * 0.98) priceTrend = 'down';
  return { lastDealDate, priceTrend };
}

export function compareSocieties(ids: number[]) {
  return ids
    .map((id) => {
      const society = allSocieties().find((s) => s.id === id);
      if (!society) return null;
      const stats = getSocietyStats(id);
      const location = getAreaWithCity(society.areaId);
      return { society, stats, areaName: location?.area.name ?? '', cityName: location?.city.name ?? '' };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
}

export function invalidateUploadCache() {
  cachedUploaded = null;
  cacheTimestamp = 0;
  mergedCache = null;
  mergedCacheTs = 0;
}

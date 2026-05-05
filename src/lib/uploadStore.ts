import fs from 'fs';
import path from 'path';
import type { City, Area, Society, SaleDeal, RentDeal } from './types';
import type { ParsedRentDeal, ParsedSaleDeal, ParsedXlsResult } from './xlsParser';
import { resolveSocietyMapCenter } from './societyMapCenter';

function formatImportedSaleFlatType(d: ParsedSaleDeal): string {
  const parts: string[] = [];
  if (d.wing) parts.push(`Wing ${d.wing}`);
  if (d.flatUnit) parts.push(`Flat ${d.flatUnit}`);
  if (d.floorLabel) parts.push(d.floorLabel);
  if (parts.length > 0) return parts.join(' · ');
  if (d.flatNo) return `Flat ${d.flatNo}${d.building ? ` (${d.building})` : ''}`;
  return d.docTypeEn;
}

function formatImportedRentFlatType(d: ParsedRentDeal): string {
  const parts: string[] = [];
  if (d.wing) parts.push(`Wing ${d.wing}`);
  if (d.flatUnit) parts.push(`Flat ${d.flatUnit}`);
  if (d.floor) parts.push(d.floor);
  if (parts.length > 0) return parts.join(' · ');
  if (d.flatNo) return `Flat ${d.flatNo}`;
  return d.building || 'Unit';
}

function floorStringFromParsed(floorNumeric: number | null, floorLabel: string | null): string {
  if (floorNumeric !== null) return String(floorNumeric);
  const m = floorLabel?.match(/\d+/);
  return m ? m[0] : '';
}

const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOADS_FILE = path.join(DATA_DIR, 'uploads.json');

export interface UploadedSocietyData {
  society: Society;
  city: City;
  area: Area;
  saleDeals: SaleDeal[];
  rentDeals: RentDeal[];
  uploadedAt: string;
  fileName: string;
}

interface UploadsStore {
  nextId: number;
  societies: UploadedSocietyData[];
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readStore(): UploadsStore {
  ensureDataDir();
  if (!fs.existsSync(UPLOADS_FILE)) return { nextId: 10000, societies: [] };
  try {
    return JSON.parse(fs.readFileSync(UPLOADS_FILE, 'utf-8'));
  } catch {
    return { nextId: 10000, societies: [] };
  }
}

function writeStore(store: UploadsStore) {
  ensureDataDir();
  fs.writeFileSync(UPLOADS_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

function normalize(name: string): string {
  return name.replace(/\s+/g, ' ').trim().toLowerCase();
}

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getUploadedData(): UploadedSocietyData[] {
  return readStore().societies;
}

export function findUploadedSocietyByName(name: string): UploadedSocietyData | undefined {
  const store = readStore();
  const norm = normalize(name);
  return store.societies.find(
    (s) => normalize(s.society.name) === norm || s.society.slug === slugify(name)
  );
}

function findExistingCity(store: UploadsStore, cityName: string): City | undefined {
  const norm = normalize(cityName);
  for (const entry of store.societies) {
    if (normalize(entry.city.name) === norm) return entry.city;
  }
  return undefined;
}

function findExistingArea(store: UploadsStore, areaName: string, cityId: number): Area | undefined {
  const norm = normalize(areaName);
  for (const entry of store.societies) {
    if (normalize(entry.area.name) === norm && entry.area.cityId === cityId) return entry.area;
  }
  return undefined;
}

export function saveUploadedData(
  parsed: ParsedXlsResult,
  societyName: string,
  areaName: string,
  cityName: string,
  stateName: string,
  fileName: string,
): { society: Society; isNew: boolean; dealsAdded: { sale: number; rent: number } } {
  const store = readStore();

  const slug = slugify(societyName);
  const normName = normalize(societyName);

  const existingIdx = store.societies.findIndex(
    (s) => s.society.slug === slug || normalize(s.society.name) === normName
  );

  const isNew = existingIdx === -1;

  let societyId: number;
  let city: City;
  let area: Area;

  const existingCity = findExistingCity(store, cityName);
  if (existingCity) {
    city = existingCity;
  } else {
    city = { id: store.nextId++, name: cityName.trim(), state: stateName.trim() };
  }

  const existingArea = findExistingArea(store, areaName, city.id);
  if (existingArea) {
    area = existingArea;
  } else {
    area = { id: store.nextId++, name: areaName.trim(), cityId: city.id, pincode: '' };
  }

  if (isNew) {
    societyId = store.nextId++;
  } else {
    const existing = store.societies[existingIdx];
    societyId = existing.society.id;
    city = existing.city;
    area = existing.area;
  }

  const withSqft = parsed.saleDeals.filter(d => d.areaSqft && d.areaSqft > 0 && d.considerationAmt > 100000);
  const avgPricePerSqft = withSqft.length > 0
    ? Math.round(withSqft.reduce((s, d) => s + d.considerationAmt / d.areaSqft!, 0) / withSqft.length)
    : 0;

  const society: Society = {
    id: societyId,
    name: societyName.trim(),
    slug,
    areaId: area.id,
    address: `${areaName.trim()}, ${cityName.trim()}`,
    totalUnits: 0,
    yearBuilt: 0,
    builderName: 'From IGR Data',
    monthlyMaintenance: 0,
    amenities: [],
    imageUrl: '',
    latitude: 0,
    longitude: 0,
  };

  const geoPin = resolveSocietyMapCenter({
    slug,
    name: society.name,
    latitude: society.latitude,
    longitude: society.longitude,
  });
  if (geoPin.source === 'known-project') {
    society.latitude = geoPin.lat;
    society.longitude = geoPin.lng;
  }

  let baseSaleId = store.nextId;
  const newSaleDeals: SaleDeal[] = parsed.saleDeals.map((d) => {
    const id = baseSaleId++;
    const sqft = d.areaSqft || 0;
    const pricePerSqft = sqft > 0 ? Math.round(d.considerationAmt / sqft) : avgPricePerSqft;
    const flatLabel = formatImportedSaleFlatType(d);
    const wing = d.wing ?? undefined;
    const flatUnit = d.flatUnit ?? undefined;

    return {
      id,
      societyId,
      flatType: flatLabel,
      areaSqft: sqft,
      priceTotal: d.considerationAmt,
      pricePerSqft,
      floor: floorStringFromParsed(d.floorNumeric, d.floorLabel) || (d.building || ''),
      dealDate: d.registrationDate,
      stampDuty: d.stampDuty,
      registrationFee: d.registrationFee,
      ...(wing ? { wing } : {}),
      ...(flatUnit ? { flatUnit } : {}),
    };
  });

  const newRentDeals: RentDeal[] = parsed.rentDeals.map((d) => {
    const id = baseSaleId++;
    const wing = d.wing ?? undefined;
    const flatUnit = d.flatUnit ?? undefined;
    return {
      id,
      societyId,
      flatType: formatImportedRentFlatType(d),
      areaSqft: 0,
      rentMonthly: d.monthlyRent,
      deposit: 0,
      floor: floorStringFromParsed(d.floorNumeric, d.floor) || '',
      dealDate: d.registrationDate,
      furnishing: '',
      ...(wing ? { wing } : {}),
      ...(flatUnit ? { flatUnit } : {}),
    };
  });

  store.nextId = baseSaleId;

  if (isNew) {
    store.societies.push({
      society,
      city,
      area,
      saleDeals: newSaleDeals,
      rentDeals: newRentDeals,
      uploadedAt: new Date().toISOString(),
      fileName,
    });
  } else {
    const existing = store.societies[existingIdx];
    const existingDealKeys = new Set(
      existing.saleDeals.map(d => `${d.dealDate}|${d.priceTotal}|${d.areaSqft}`)
    );
    const uniqueSales = newSaleDeals.filter(
      d => !existingDealKeys.has(`${d.dealDate}|${d.priceTotal}|${d.areaSqft}`)
    );

    const existingRentKeys = new Set(
      existing.rentDeals.map(d => `${d.dealDate}|${d.rentMonthly}`)
    );
    const uniqueRents = newRentDeals.filter(
      d => !existingRentKeys.has(`${d.dealDate}|${d.rentMonthly}`)
    );

    existing.saleDeals.push(...uniqueSales);
    existing.rentDeals.push(...uniqueRents);
    existing.uploadedAt = new Date().toISOString();
    existing.society = { ...existing.society, name: societyName.trim(), slug };
    const geoExisting = resolveSocietyMapCenter({
      slug,
      name: societyName.trim(),
      latitude: existing.society.latitude,
      longitude: existing.society.longitude,
    });
    if (geoExisting.source === 'known-project') {
      existing.society.latitude = geoExisting.lat;
      existing.society.longitude = geoExisting.lng;
    }

    store.societies[existingIdx] = existing;
    writeStore(store);

    return { society: existing.society, isNew: false, dealsAdded: { sale: uniqueSales.length, rent: uniqueRents.length } };
  }

  writeStore(store);
  return { society, isNew: true, dealsAdded: { sale: newSaleDeals.length, rent: newRentDeals.length } };
}

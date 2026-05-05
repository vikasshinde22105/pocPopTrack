import type { SaleDeal } from './types';
import { formatINR, formatNumber } from './format';
import { resolveSocietyMapCenter } from './societyMapCenter';

export type SocietyMapContext = {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
};

export interface FlatMapMarker {
  id: number;
  lat: number;
  lng: number;
  wing: string;
  flat: string;
  floor: string;
  priceLabel: string;
  areaLabel: string;
  kind: 'deal' | 'demo';
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return Math.abs(h);
}

/** Stable pseudo-positions around the resolved society pin so markers don’t stack (until real layout exists). */
export function buildFlatMapMarkers(deals: SaleDeal[], ctx: SocietyMapContext): FlatMapMarker[] {
  const { lat: lat0, lng: lng0 } = resolveSocietyMapCenter(ctx);

  if (deals.length === 0) {
    return buildDemoOnlyMarkers(lat0, lng0);
  }

  const radius = 0.0022;
  const cap = 75;
  const slice = deals.slice(0, cap);

  return slice.map((d) => {
    const wing = d.wing?.trim() || '—';
    const flat = d.flatUnit?.trim() || '';
    const seed = hashString(`${wing}|${flat}|${d.id}`);
    const angle = (seed % 360) * (Math.PI / 180);
    const r = radius * (0.25 + (seed % 130) / 260);
    const floorStr = d.floor?.trim() || '—';

    return {
      id: d.id,
      lat: lat0 + r * Math.cos(angle),
      lng: lng0 + r * Math.sin(angle),
      wing,
      flat: flat || '—',
      floor: floorStr,
      priceLabel: d.priceTotal > 0 ? formatINR(d.priceTotal) : '—',
      areaLabel: d.areaSqft > 0 ? `${formatNumber(d.areaSqft)} sqft` : '—',
      kind: 'deal' as const,
    };
  });
}

const DEMO_FLATS: { wing: string; flat: string; floor: string; price: number; sqft: number }[] = [
  { wing: 'A-8', flat: '901', floor: '9', price: 9250000, sqft: 1136 },
  { wing: 'A-17', flat: '102', floor: '1', price: 7800000, sqft: 820 },
  { wing: 'K1', flat: '202', floor: '2', price: 6200000, sqft: 612 },
  { wing: 'B-3', flat: '405', floor: '4', price: 7100000, sqft: 890 },
  { wing: 'C-12', flat: '1103', floor: '11', price: 9900000, sqft: 1280 },
  { wing: 'A-8', flat: '602', floor: '6', price: 8800000, sqft: 1050 },
];

function buildDemoOnlyMarkers(lat0: number, lng0: number): FlatMapMarker[] {
  const radius = 0.002;
  return DEMO_FLATS.map((row, i) => {
    const angle = ((i * 53) % 360) * (Math.PI / 180);
    const r = radius * (0.35 + (i % 3) * 0.15);
    return {
      id: -(i + 1),
      lat: lat0 + r * Math.cos(angle),
      lng: lng0 + r * Math.sin(angle),
      wing: row.wing,
      flat: row.flat,
      floor: row.floor,
      priceLabel: formatINR(row.price),
      areaLabel: `${formatNumber(row.sqft)} sqft`,
      kind: 'demo' as const,
    };
  });
}

export function wingColor(wing: string): string {
  const PALETTE = ['#0d9488', '#0891b2', '#6366f1', '#7c3aed', '#db2777', '#ea580c', '#16a34a'];
  const k = wing === '—' ? 0 : hashString(wing);
  return PALETTE[k % PALETTE.length];
}

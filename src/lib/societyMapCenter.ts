/**
 * Map pin for societies without lat/lng — Fursungi village centroid (OSM), not a random offset.
 */
export const FALLBACK_MAP_CENTER = { lat: 18.4726271, lng: 73.9791077 };

/**
 * Kumar Park Infinia — Gurudatta Nagar, Phursungi / Fursungi, off Pune–Solapur Highway.
 * Aligns with developer / listing map pins (e.g. property portals showing project entrance).
 */
export const KUMAR_PARK_INFINIA_CENTER = { lat: 18.4869, lng: 73.9569 };

export type MapCenterSource = 'known-project' | 'society' | 'fallback';

export function resolveSocietyMapCenter(input: {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
}): { lat: number; lng: number; source: MapCenterSource } {
  if (matchesKumarParkInfinia(input.slug, input.name)) {
    return { ...KUMAR_PARK_INFINIA_CENTER, source: 'known-project' };
  }

  const hasCoords =
    Number.isFinite(input.latitude) &&
    Number.isFinite(input.longitude) &&
    Math.abs(input.latitude) > 1e-6 &&
    Math.abs(input.longitude) > 1e-6;

  if (hasCoords) {
    return { lat: input.latitude, lng: input.longitude, source: 'society' };
  }

  return { ...FALLBACK_MAP_CENTER, source: 'fallback' };
}

function matchesKumarParkInfinia(slug: string, name: string): boolean {
  const s = slug.toLowerCase();
  const n = name.toLowerCase();

  if (s.includes('park-infinia') || s.includes('park_infinia')) return true;
  if (s.includes('infinia') && (s.includes('park') || s.includes('kumar'))) return true;

  if (n.includes('park') && n.includes('infinia')) return true;
  if (n.includes('kumar') && n.includes('infinia')) return true;

  // Marathi / mixed scripts often used in IGR uploads
  if (name.includes('इन्फिनिया') || name.includes('इन्फीनीया')) {
    if (name.includes('पार्क') || name.includes('कुमार') || n.includes('park')) return true;
  }

  return false;
}

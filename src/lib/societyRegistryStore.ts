import type { SocietyRegistryFile } from './societyRegistryTypes';

export function slugifyGroupName(name: string): string {
  const s = name
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || `society-${Date.now()}`;
}

export function isSocietyRegistryFile(x: unknown): x is SocietyRegistryFile {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.group_name === 'string' &&
    o.group_name.trim().length > 0 &&
    Array.isArray(o.records)
  );
}

/** Filename is `{slug}.json` — derive slug without Node `path` (client-safe). */
export function slugFromRegistryFilename(filename: string): string {
  return filename.replace(/\.json$/i, '');
}

import fs from 'fs';
import path from 'path';
import type { SocietyRegistryFile, SocietyRegistryLocality } from './societyRegistryTypes';
import { isSocietyRegistryFile, slugifyGroupName } from './societyRegistryStore';

function societiesDir(): string {
  return path.join(process.cwd(), 'data', 'societies');
}

function ensureDir() {
  const dir = societiesDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function listSocietyRegistryFilenames(): string[] {
  const dir = societiesDir();
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
}

export function readSocietyRegistryFile(filename: string): SocietyRegistryFile {
  const fp = path.join(societiesDir(), filename);
  const raw = JSON.parse(fs.readFileSync(fp, 'utf8')) as SocietyRegistryFile;
  if (!isSocietyRegistryFile(raw)) {
    throw new Error(`Invalid society registry JSON: ${filename}`);
  }
  return raw;
}

export function writeSocietyRegistryJson(
  slug: string,
  registry: SocietyRegistryFile,
  locality?: SocietyRegistryLocality,
): { filePath: string; slug: string } {
  ensureDir();
  const safe = slugifyGroupName(slug);
  const toWrite: SocietyRegistryFile = { ...registry };
  if (locality) toWrite.locality = locality;

  const fp = path.join(societiesDir(), `${safe}.json`);
  fs.writeFileSync(fp, JSON.stringify(toWrite, null, 2), 'utf8');
  return { filePath: fp, slug: safe };
}

import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

const DATA_FILE = path.join(process.cwd(), 'data', 'user-sessions.json');

export interface UserAlert {
  id: string;
  societyId: number;
  societySlug: string;
  societyName: string;
  type: 'new_deal' | 'price_below_sqft';
  thresholdSqftPrice?: number;
  /** Snapshot when alert was created (for new_deal detection). */
  baselineLastDealDate?: string | null;
  baselineDealCount?: number;
  email?: string;
  createdAt: string;
}

export interface SessionData {
  savedSocietyIds: number[];
  alerts: UserAlert[];
}

interface StoreFile {
  sessions: Record<string, SessionData>;
}

function emptySession(): SessionData {
  return { savedSocietyIds: [], alerts: [] };
}

function readStore(): StoreFile {
  try {
    if (!fs.existsSync(DATA_FILE)) return { sessions: {} };
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as StoreFile;
  } catch {
    return { sessions: {} };
  }
}

function writeStore(store: StoreFile) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

export function getSessionData(sessionId: string): SessionData {
  const store = readStore();
  return store.sessions[sessionId] ?? emptySession();
}

export function setSessionData(sessionId: string, data: SessionData) {
  const store = readStore();
  store.sessions[sessionId] = data;
  writeStore(store);
}

export function updateSession(sessionId: string, fn: (prev: SessionData) => SessionData) {
  const prev = getSessionData(sessionId);
  setSessionData(sessionId, fn(prev));
}

export function toggleSaved(sessionId: string, societyId: number): boolean {
  let isSaved = false;
  updateSession(sessionId, (s) => {
    const set = new Set(s.savedSocietyIds);
    if (set.has(societyId)) {
      set.delete(societyId);
      isSaved = false;
    } else {
      set.add(societyId);
      isSaved = true;
    }
    return { ...s, savedSocietyIds: Array.from(set) };
  });
  return isSaved;
}

export function addAlert(sessionId: string, alert: Omit<UserAlert, 'id' | 'createdAt'>): UserAlert {
  const full: UserAlert = {
    ...alert,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  updateSession(sessionId, (s) => ({
    ...s,
    alerts: [...s.alerts, full],
  }));
  return full;
}

export function removeAlert(sessionId: string, alertId: string) {
  updateSession(sessionId, (s) => ({
    ...s,
    alerts: s.alerts.filter((a) => a.id !== alertId),
  }));
}

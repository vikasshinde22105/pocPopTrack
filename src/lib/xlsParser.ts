import * as XLSX from 'xlsx';

export interface ParsedSaleDeal {
  id: string;
  docType: string;
  docTypeEn: string;
  registrationDate: string;
  seller: string;
  buyer: string;
  flatNo: string | null;
  building: string | null;
  /** Parsed wing/tower (e.g. K1 from k1-202) */
  wing: string | null;
  /** Parsed unit number (e.g. 202) */
  flatUnit: string | null;
  /** Human-readable floor (e.g. "2nd floor") */
  floorLabel: string | null;
  /** Floor index for sorting/storage when derivable */
  floorNumeric: number | null;
  areaSqft: number | null;
  considerationAmt: number;
  marketValue: number;
  stampDuty: number;
  registrationFee: number;
  areaName: string;
  description: string;
}

export interface ParsedRentDeal {
  id: string;
  registrationDate: string;
  landlord: string;
  tenant: string;
  flatNo: string | null;
  building: string | null;
  wing: string | null;
  flatUnit: string | null;
  floor: string | null;
  floorNumeric: number | null;
  monthlyRent: number;
  stampDuty: number;
  areaName: string;
  description: string;
}

export interface ParsedXlsResult {
  societyName: string;
  areaName: string;
  totalRecords: number;
  saleDeals: ParsedSaleDeal[];
  rentDeals: ParsedRentDeal[];
  dateRange: { from: string; to: string };
  summary: {
    avgPrice: number;
    minPrice: number;
    maxPrice: number;
    avgPricePerSqft: number;
    totalStampDuty: number;
  };
}

const SALE_DOC_TYPES: Record<string, string> = {
  'सेल डीड': 'Sale Deed',
  'अँग्रीमेंट टू सेल': 'Agreement to Sell',
  'असाईनमेंट डीड': 'Assignment Deed',
  'करारनामा': 'Agreement',
  'ट्रान्सफर डीड': 'Transfer Deed',
  'बक्षीसपत्र': 'Gift Deed',
  'गिफ्ट': 'Gift',
};

const RENT_DOC_TYPES = ['Leave and Licenses'];

function excelDateToString(serial: number): string {
  if (!serial || serial < 1) return '';
  const d = new Date((serial - 25569) * 86400000);
  return d.toISOString().split('T')[0];
}

function cleanPartyName(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/[{}"]/g, '')
    .replace(/--/g, '')
    .replace(/\s+/g, ' ')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .join(', ');
}

function extractSqft(desc: string): number | null {
  if (!desc) return null;
  const sqftMatch = desc.match(/(\d+(?:\.\d+)?)\s*चौ\.?\s*(?:फूट|फुट)/);
  if (sqftMatch) return parseFloat(sqftMatch[1]);
  const sqmMatch = desc.match(/(\d+(?:\.\d+)?)\s*चौ\.?\s*मी/);
  if (sqmMatch) return Math.round(parseFloat(sqmMatch[1]) * 10.764);
  return null;
}

/** Looks for English wing-flat codes such as k1-202 in free text. */
function extractHyphenFlatFromDesc(desc: string): string | null {
  const match = desc.match(/\b([a-zA-Z]+\d*)-(\d{2,})\b/);
  return match ? match[0] : null;
}

function extractFlatNo(desc: string): string | null {
  if (!desc) return null;
  // Marathi pattern
  const flatMatch = desc.match(/फ्लॅट\s*(?:क्र\.?\s*|क्रंमाक\s*|नं\.?\s*)([\w\d/-]+)/);
  if (flatMatch) return flatMatch[1];
  // English pattern (Leave and License docs)
  const engMatch = desc.match(/(?:Flat\s*(?:No|no)\.?\s*:?\s*|Apartment\/Flat\s*No\s*:?\s*)([\w\d/\s-]+?)(?:,|\s*Floor)/i);
  if (engMatch) return engMatch[1].trim();
  const hyphen = extractHyphenFlatFromDesc(desc);
  if (hyphen) return hyphen;
  return null;
}

function extractBuilding(desc: string): string | null {
  if (!desc) return null;
  // इमारत क्र. ए - 8 / बिल्डींग नं.ए -17 (ASCII \w does not match Devanagari — handle letter-number first)
  const tower = extractTowerLetterNumberWing(desc);
  if (tower) return tower;
  const buildingMatch = desc.match(/इमारत\s*क्र\.?\s*([\w\d/-]+)/);
  if (buildingMatch) return buildingMatch[1].trim();
  const engMatch = desc.match(/Building\s*Name\s*:?\s*([^,]+)/i);
  if (engMatch) return engMatch[1].trim();
  return null;
}

function extractFloor(desc: string): string | null {
  if (!desc) return null;
  const match = desc.match(/Floor\s*No\s*:?\s*([^,]+)/i);
  if (match) return match[1].trim();
  const marathiMatch = desc.match(/(\w+)\s*(?:मजल्यावरील|मजला)/);
  if (marathiMatch) return marathiMatch[1];
  return null;
}

/** Indian convention: digits FFUU — FF = floor, UU = unit (e.g. 202 → floor 2, unit 02). */
function parseIndianFlatDigits(numStr: string): { floor: number; unitSuffix: string } | null {
  const digits = numStr.replace(/\D/g, '');
  if (digits.length < 3) return null;
  const floorPart = digits.slice(0, -2);
  const unitSuffix = digits.slice(-2);
  const floor = parseInt(floorPart, 10);
  if (Number.isNaN(floor)) return null;
  return { floor, unitSuffix };
}

function ordinalFloorLabel(n: number): string {
  if (n <= 0) return 'Ground floor';
  const j = n % 10;
  const k = n % 100;
  let suf = 'th';
  if (j === 1 && k !== 11) suf = 'st';
  else if (j === 2 && k !== 12) suf = 'nd';
  else if (j === 3 && k !== 13) suf = 'rd';
  return `${n}${suf} floor`;
}

const MARATHI_FLOOR_WORDS: Record<string, number> = {
  पहिल्या: 1,
  दुसर्या: 2,
  तिसर्या: 3,
  चौथ्या: 4,
  पाचव्या: 5,
  सहाव्या: 6,
  सातव्या: 7,
  आठव्या: 8,
  नवव्या: 9,
  दहाव्या: 10,
  अकराव्या: 11,
  बाराव्या: 12,
  तेराव्या: 13,
  चौदाव्या: 14,
  पंधराव्या: 15,
  सोळाव्या: 16,
  सतराव्या: 17,
  अठराव्या: 18,
  एकोणविसाव्या: 19,
  वीसाव्या: 20,
};

function extractMarathiFloorWord(desc: string): number | null {
  // Common IGR typo: मजल्यावरिल vs मजल्यावरील
  if (!desc.includes('मजल्यावरील') && !desc.includes('मजल्यावरिल')) return null;
  for (const [word, num] of Object.entries(MARATHI_FLOOR_WORDS)) {
    if (desc.includes(word)) return num;
  }
  return null;
}

function extractMarathiWing(desc: string): string | null {
  const wingIn = desc.match(/विंग\s*([अ-हA-Za-z0-9]+)\s*मधील/);
  if (wingIn) return wingIn[1].trim();
  return null;
}

/** इमारत क्र. ए - 8 → A-8; बिल्डींग नं.ए -17 → A-17 */
function extractTowerLetterNumberWing(desc: string): string | null {
  const imarat = desc.match(/इमारत\s*क्र\.?\s*([\u0900-\u097FA-Za-z]+)\s*[-–]\s*(\d+)/);
  if (imarat) return `${wingLetterToLatin(imarat[1].trim())}-${imarat[2]}`;
  const bldg = desc.match(/बिल्डी?ंग\s*नं\.?\s*([\u0900-\u097FA-Za-z]+)\s*[-–]\s*(\d+)/);
  if (bldg) return `${wingLetterToLatin(bldg[1].trim())}-${bldg[2]}`;
  return null;
}

/** Used by enrichUnitFields — same tower codes as extractBuilding. */
function extractBuildingNumberWing(desc: string): string | null {
  return extractTowerLetterNumberWing(desc);
}

/** Map Devanagari tower letters used in IGR text to Latin wing labels (ए → A, etc.). */
function wingLetterToLatin(chunk: string): string {
  const t = chunk.replace(/\s+/g, '').trim();
  if (!t) return chunk;
  const map: Record<string, string> = {
    अ: 'A',
    आ: 'A',
    ए: 'A',
    बी: 'B',
    बि: 'B',
    सी: 'C',
    सि: 'C',
    डी: 'D',
    डि: 'D',
    के: 'K',
    जे: 'J',
    गे: 'G',
    हे: 'H',
    पी: 'P',
    आर: 'R',
    टी: 'T',
    वी: 'V',
    डब्ल्यू: 'W',
    एक्स: 'X',
    वाय: 'Y',
    झेड: 'Z',
  };
  if (map[t]) return map[t];
  if (/^[a-z]$/i.test(t)) return t.toUpperCase();
  return t;
}

function normalizeWingDisplay(w: string): string {
  const t = w.trim();
  if (!t) return t;
  return t.replace(/^([a-z])([a-zA-Z0-9]*)$/i, (_, a: string, rest: string) => a.toUpperCase() + rest.toLowerCase());
}

function parseHyphenWingFlat(token: string): { wing: string; numeric: string } | null {
  const m = token.trim().match(/^([a-zA-Z]+\d*)-(\d+)$/);
  if (!m) return null;
  return { wing: normalizeWingDisplay(m[1]), numeric: m[2] };
}

export interface UnitBreakdown {
  wing: string | null;
  flatUnit: string | null;
  floorLabel: string | null;
  floorNumeric: number | null;
}

function enrichUnitFields(
  desc: string,
  flatNo: string | null,
  building: string | null,
  floorFromDesc: string | null,
): UnitBreakdown {
  let wing =
    extractMarathiWing(desc) ||
    extractBuildingNumberWing(desc);
  let flatUnit = flatNo?.trim() || null;
  let floorLabel: string | null = floorFromDesc?.trim() || null;
  let floorNumeric: number | null = null;

  const hyphenToken =
    (flatUnit && parseHyphenWingFlat(flatUnit) ? flatUnit : null) ||
    extractHyphenFlatFromDesc(desc) ||
    null;
  const hyphen = hyphenToken ? parseHyphenWingFlat(hyphenToken) : null;

  if (hyphen) {
    wing = hyphen.wing;
    flatUnit = hyphen.numeric;
    const indian = parseIndianFlatDigits(hyphen.numeric);
    if (indian) {
      floorNumeric = indian.floor;
      floorLabel = ordinalFloorLabel(indian.floor);
    }
  } else if (flatUnit && /^\d+$/.test(flatUnit.replace(/\s/g, ''))) {
    const digits = flatUnit.replace(/\D/g, '');
    flatUnit = digits;
    const indian = parseIndianFlatDigits(digits);
    if (indian) {
      floorNumeric = indian.floor;
      floorLabel = ordinalFloorLabel(indian.floor);
    }
  }

  if (floorNumeric === null) {
    const marathiFloor = extractMarathiFloorWord(desc);
    if (marathiFloor !== null) {
      floorNumeric = marathiFloor;
      floorLabel = ordinalFloorLabel(marathiFloor);
    }
  }

  if (!floorLabel && floorFromDesc) floorLabel = floorFromDesc.trim();

  if (!wing && building?.trim()) wing = building.trim();

  return {
    wing,
    flatUnit,
    floorLabel,
    floorNumeric,
  };
}

function guessSocietyName(data: Record<string, unknown>[]): string {
  const descriptions = data.map(r => String(r.propertydescription || ''));
  const namePatterns = [
    /KUMAR\s+PARK\s+INFINIA/i,
    /पार्क[- ]इन्फीनीया/,
    /पार्क\s*इन्फेनिया/,
  ];

  for (const desc of descriptions) {
    for (const pattern of namePatterns) {
      const match = desc.match(pattern);
      if (match) return match[0];
    }
  }

  // Try to find building/society name from English descriptions
  for (const desc of descriptions) {
    const bldgMatch = desc.match(/Building\s*Name\s*:?\s*([^,]+)/i);
    if (bldgMatch) {
      const name = bldgMatch[1].trim();
      if (name.length > 3 && !name.match(/flat|floor|block/i)) return name;
    }
  }

  return 'Unknown Society';
}

export function parseXlsFile(buffer: ArrayBuffer): ParsedXlsResult {
  const wb = XLSX.read(buffer, { type: 'array' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rawData = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];

  const saleDeals: ParsedSaleDeal[] = [];
  const rentDeals: ParsedRentDeal[] = [];

  const areaNames = rawData.map(r => String(r.areaname || '')).filter(Boolean);
  const mostCommonArea = areaNames.length > 0
    ? areaNames.sort((a, b) => areaNames.filter(v => v === b).length - areaNames.filter(v => v === a).length)[0]
    : '';

  const societyName = guessSocietyName(rawData);

  for (let i = 0; i < rawData.length; i++) {
    const row = rawData[i];
    const docName = String(row.docname || '');
    const desc = String(row.propertydescription || '');
    const regDate = excelDateToString(row.registrationdate as number);
    const amt = Number(row.consideration_amt) || 0;

    if (RENT_DOC_TYPES.includes(docName)) {
      const flatNo = extractFlatNo(desc);
      const building = extractBuilding(desc);
      const floorRaw = extractFloor(desc);
      const unit = enrichUnitFields(desc, flatNo, building, floorRaw);
      rentDeals.push({
        id: `rent-${i}`,
        registrationDate: regDate,
        landlord: cleanPartyName(row.sellerparty as string),
        tenant: cleanPartyName(row.purchaserparty as string),
        flatNo,
        building,
        wing: unit.wing,
        flatUnit: unit.flatUnit,
        floor: unit.floorLabel || floorRaw,
        floorNumeric: unit.floorNumeric,
        monthlyRent: amt,
        stampDuty: Number(row.stampdutypaid) || 0,
        areaName: String(row.areaname || mostCommonArea),
        description: desc,
      });
      continue;
    }

    if (SALE_DOC_TYPES[docName] && amt > 0) {
      const flatNo = extractFlatNo(desc);
      const building = extractBuilding(desc);
      const floorRaw = extractFloor(desc);
      const unit = enrichUnitFields(desc, flatNo, building, floorRaw);
      saleDeals.push({
        id: `sale-${i}`,
        docType: docName,
        docTypeEn: SALE_DOC_TYPES[docName] || docName,
        registrationDate: regDate,
        seller: cleanPartyName(row.sellerparty as string),
        buyer: cleanPartyName(row.purchaserparty as string),
        flatNo,
        building,
        wing: unit.wing,
        flatUnit: unit.flatUnit,
        floorLabel: unit.floorLabel,
        floorNumeric: unit.floorNumeric,
        areaSqft: extractSqft(desc),
        considerationAmt: amt,
        marketValue: Number(row.marketvalue) || 0,
        stampDuty: Number(row.stampdutypaid) || 0,
        registrationFee: Number(row.registrationfees) || 0,
        areaName: String(row.areaname || mostCommonArea),
        description: desc,
      });
    }
  }

  saleDeals.sort((a, b) => b.registrationDate.localeCompare(a.registrationDate));
  rentDeals.sort((a, b) => b.registrationDate.localeCompare(a.registrationDate));

  const prices = saleDeals.map(d => d.considerationAmt).filter(p => p > 100000);
  const withSqft = saleDeals.filter(d => d.areaSqft && d.areaSqft > 0 && d.considerationAmt > 100000);
  const pricesPerSqft = withSqft.map(d => Math.round(d.considerationAmt / d.areaSqft!));

  const dates = [...saleDeals.map(d => d.registrationDate), ...rentDeals.map(d => d.registrationDate)].filter(Boolean).sort();

  return {
    societyName,
    areaName: mostCommonArea,
    totalRecords: rawData.length,
    saleDeals,
    rentDeals,
    dateRange: {
      from: dates[0] || '',
      to: dates[dates.length - 1] || '',
    },
    summary: {
      avgPrice: prices.length > 0 ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0,
      minPrice: prices.length > 0 ? Math.min(...prices) : 0,
      maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
      avgPricePerSqft: pricesPerSqft.length > 0 ? Math.round(pricesPerSqft.reduce((a, b) => a + b, 0) / pricesPerSqft.length) : 0,
      totalStampDuty: saleDeals.reduce((sum, d) => sum + d.stampDuty, 0),
    },
  };
}

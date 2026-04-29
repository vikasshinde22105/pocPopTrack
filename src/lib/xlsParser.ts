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
  floor: string | null;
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

function extractFlatNo(desc: string): string | null {
  if (!desc) return null;
  // Marathi pattern
  const flatMatch = desc.match(/फ्लॅट\s*(?:क्र\.?\s*|क्रंमाक\s*|नं\.?\s*)([\w\d/-]+)/);
  if (flatMatch) return flatMatch[1];
  // English pattern (Leave and License docs)
  const engMatch = desc.match(/(?:Flat\s*(?:No|no)\.?\s*:?\s*|Apartment\/Flat\s*No\s*:?\s*)([\w\d/\s-]+?)(?:,|\s*Floor)/i);
  if (engMatch) return engMatch[1].trim();
  return null;
}

function extractBuilding(desc: string): string | null {
  if (!desc) return null;
  const buildingMatch = desc.match(/इमारत\s*क्र\.?\s*([\w\d-]+)/);
  if (buildingMatch) return buildingMatch[1];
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
      rentDeals.push({
        id: `rent-${i}`,
        registrationDate: regDate,
        landlord: cleanPartyName(row.sellerparty as string),
        tenant: cleanPartyName(row.purchaserparty as string),
        flatNo: extractFlatNo(desc),
        building: extractBuilding(desc),
        floor: extractFloor(desc),
        monthlyRent: amt,
        stampDuty: Number(row.stampdutypaid) || 0,
        areaName: String(row.areaname || mostCommonArea),
        description: desc,
      });
      continue;
    }

    if (SALE_DOC_TYPES[docName] && amt > 0) {
      saleDeals.push({
        id: `sale-${i}`,
        docType: docName,
        docTypeEn: SALE_DOC_TYPES[docName] || docName,
        registrationDate: regDate,
        seller: cleanPartyName(row.sellerparty as string),
        buyer: cleanPartyName(row.purchaserparty as string),
        flatNo: extractFlatNo(desc),
        building: extractBuilding(desc),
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

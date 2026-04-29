import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const DATA_DIR = path.join(process.cwd(), 'data');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

interface Enquiry {
  id: number;
  name: string;
  phone: string;
  email: string;
  message: string;
  societySlug: string;
  societyName: string;
  interestedIn: string;
  budget: string;
  createdAt: string;
}

function readEnquiries(): Enquiry[] {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ENQUIRIES_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(ENQUIRIES_FILE, 'utf-8'));
  } catch { return []; }
}

function writeEnquiries(data: Enquiry[]) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, email, message, societySlug, societyName, interestedIn, budget } = body;

    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    const enquiries = readEnquiries();
    const enquiry: Enquiry = {
      id: Date.now(),
      name, phone, email: email || '', message: message || '',
      societySlug: societySlug || '', societyName: societyName || '',
      interestedIn: interestedIn || '', budget: budget || '',
      createdAt: new Date().toISOString(),
    };
    enquiries.push(enquiry);
    writeEnquiries(enquiries);

    return NextResponse.json({ success: true, message: 'Enquiry submitted successfully!' });
  } catch {
    return NextResponse.json({ error: 'Failed to submit enquiry' }, { status: 500 });
  }
}

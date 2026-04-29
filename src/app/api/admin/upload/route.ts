import { NextResponse } from 'next/server';
import { parseXlsFile } from '@/lib/xlsParser';
import { saveUploadedData } from '@/lib/uploadStore';
import { invalidateUploadCache } from '@/lib/db';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@1234';

async function verifyAuth(request: Request): Promise<boolean> {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return false;
  const token = auth.slice(7);

  try {
    const { isValidToken } = await import('../../admin/login/route');
    return isValidToken(token);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const isAuthed = await verifyAuth(request);
  if (!isAuthed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const societyName = formData.get('societyName') as string;
    const areaName = formData.get('areaName') as string;
    const cityName = formData.get('cityName') as string;
    const stateName = formData.get('stateName') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!societyName || !areaName || !cityName || !stateName) {
      return NextResponse.json({ error: 'Society name, area, city, and state are required' }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const parsed = parseXlsFile(buffer);

    const result = saveUploadedData(
      parsed,
      societyName,
      areaName,
      cityName,
      stateName,
      file.name,
    );

    invalidateUploadCache();

    return NextResponse.json({
      success: true,
      society: {
        name: result.society.name,
        slug: result.society.slug,
        id: result.society.id,
      },
      isNew: result.isNew,
      dealsAdded: result.dealsAdded,
      parsed: {
        totalRecords: parsed.totalRecords,
        saleDeals: parsed.saleDeals.length,
        rentDeals: parsed.rentDeals.length,
        dateRange: parsed.dateRange,
        summary: parsed.summary,
      },
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { error: 'Failed to process file' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSessionData, toggleSaved, setSessionData } from '@/lib/userStore';
import { getSocietyById, getAreaById, getCityById, getSocietyStats } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function getSid() {
  return (await cookies()).get('pt_sid')?.value ?? null;
}

export async function GET() {
  const sid = await getSid();
  if (!sid) return NextResponse.json({ saved: [] });

  const data = getSessionData(sid);
  const enriched = data.savedSocietyIds.map((id) => {
    const s = getSocietyById(id);
    if (!s) return null;
    const area = getAreaById(s.areaId);
    const city = area ? getCityById(area.cityId) : undefined;
    const stats = getSocietyStats(s.id);
    return {
      id: s.id,
      name: s.name,
      slug: s.slug,
      areaName: area?.name ?? '',
      cityName: city?.name ?? '',
      avgPricePerSqft: stats.avgPricePerSqft,
    };
  }).filter(Boolean);

  return NextResponse.json({ saved: enriched });
}

export async function POST(request: Request) {
  const sid = await getSid();
  if (!sid) return NextResponse.json({ error: 'No session' }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const societyId = Number(body.societyId);
  if (!Number.isFinite(societyId)) {
    return NextResponse.json({ error: 'Invalid societyId' }, { status: 400 });
  }

  const isSaved = toggleSaved(sid, societyId);
  return NextResponse.json({ saved: isSaved });
}

export async function DELETE(request: Request) {
  const sid = await getSid();
  if (!sid) return NextResponse.json({ error: 'No session' }, { status: 400 });

  const { searchParams } = new URL(request.url);
  const societyId = Number(searchParams.get('societyId'));
  if (!Number.isFinite(societyId)) {
    return NextResponse.json({ error: 'Invalid societyId' }, { status: 400 });
  }

  const data = getSessionData(sid);
  const next = data.savedSocietyIds.filter((id) => id !== societyId);
  setSessionData(sid, { ...data, savedSocietyIds: next });
  return NextResponse.json({ ok: true });
}

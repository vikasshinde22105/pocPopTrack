import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { addAlert, getSessionData, removeAlert } from '@/lib/userStore';
import { evaluateAlert } from '@/lib/alertEngine';
import { getSaleDeals, getSocietyById, getSocietyStats } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function getSid() {
  return (await cookies()).get('pt_sid')?.value ?? null;
}

export async function GET() {
  const sid = await getSid();
  if (!sid) return NextResponse.json({ alerts: [] });

  const data = getSessionData(sid);
  const enriched = data.alerts.map((a) => {
    const stats = getSocietyStats(a.societyId);
    const deals = getSaleDeals(a.societyId);
    const lastDealDate = deals[0]?.dealDate ?? null;
    const { triggered, reason } = evaluateAlert(a, {
      lastDealDate,
      avgPricePerSqft: stats.avgPricePerSqft,
      totalSaleDeals: stats.totalSaleDeals,
    });
    return { ...a, triggered, reason };
  });

  return NextResponse.json({ alerts: enriched });
}

export async function POST(request: Request) {
  const sid = await getSid();
  if (!sid) return NextResponse.json({ error: 'No session' }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const societyId = Number(body.societyId);
  const type = body.type as 'new_deal' | 'price_below_sqft';
  const thresholdSqftPrice =
    body.thresholdSqftPrice != null ? Number(body.thresholdSqftPrice) : undefined;
  const email = typeof body.email === 'string' ? body.email.trim() : undefined;

  if (!Number.isFinite(societyId) || !type) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const society = getSocietyById(societyId);
  if (!society) return NextResponse.json({ error: 'Society not found' }, { status: 404 });

  const stats = getSocietyStats(societyId);
  const deals = getSaleDeals(societyId);
  const lastDealDate = deals[0]?.dealDate ?? null;

  const alert = addAlert(sid, {
    societyId,
    societySlug: society.slug,
    societyName: society.name,
    type,
    thresholdSqftPrice: type === 'price_below_sqft' ? thresholdSqftPrice : undefined,
    baselineLastDealDate: lastDealDate,
    baselineDealCount: stats.totalSaleDeals,
    email: email || undefined,
  });

  return NextResponse.json({ alert });
}

export async function DELETE(request: Request) {
  const sid = await getSid();
  if (!sid) return NextResponse.json({ error: 'No session' }, { status: 400 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  removeAlert(sid, id);
  return NextResponse.json({ ok: true });
}

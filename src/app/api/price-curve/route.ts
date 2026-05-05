import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { buildFiveYearCurve } from '@/lib/priceCurve';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const plan = (await cookies()).get('pt_plan')?.value === 'pro' ? 'pro' : 'free';
  const { searchParams } = new URL(request.url);
  const societyId = parseInt(searchParams.get('societyId') || '0', 10);
  if (!Number.isFinite(societyId) || societyId <= 0) {
    return NextResponse.json({ error: 'societyId required' }, { status: 400 });
  }

  const full = buildFiveYearCurve(societyId);

  if (plan === 'free') {
    const nonempty = full.filter((p) => p.dealCount > 0);
    const shown = nonempty.slice(-2);
    return NextResponse.json({
      plan: 'free',
      points: shown,
      lockedOlderYears: nonempty.length > shown.length,
      totalYearsWithData: nonempty.length,
    });
  }

  return NextResponse.json({ plan: 'pro', points: full });
}

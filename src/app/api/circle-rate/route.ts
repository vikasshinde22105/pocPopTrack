import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSocietyById, getAreaById, getCityById, getSocietyStats } from '@/lib/db';
import { estimateCircleRateForLocality } from '@/lib/circleRate';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const plan = (await cookies()).get('pt_plan')?.value === 'pro' ? 'pro' : 'free';
  const { searchParams } = new URL(request.url);
  const societyId = parseInt(searchParams.get('societyId') || '0', 10);
  if (!Number.isFinite(societyId) || societyId <= 0) {
    return NextResponse.json({ error: 'societyId required' }, { status: 400 });
  }

  const society = getSocietyById(societyId);
  if (!society) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const area = getAreaById(society.areaId);
  const city = area ? getCityById(area.cityId) : undefined;
  const areaName = area?.name ?? '';
  const cityName = city?.name ?? '';
  const stats = getSocietyStats(societyId);

  const estimate = estimateCircleRateForLocality(areaName, cityName);
  const avgDealSqft = stats.avgPricePerSqft;

  const gapPct =
    estimate.midEstimatePerSqft > 0 && avgDealSqft > 0
      ? Math.round(((avgDealSqft - estimate.midEstimatePerSqft) / estimate.midEstimatePerSqft) * 100)
      : null;

  if (plan === 'free') {
    return NextResponse.json({
      plan: 'free',
      teaser: true,
      financialYear: estimate.financialYear,
      midEstimatePerSqft: estimate.midEstimatePerSqft,
      disclaimer: estimate.disclaimer,
      areaLabel: estimate.areaLabel,
      unlockMessage: 'Upgrade to Pro for circle-rate band, gap vs deals, and ward-level notes.',
    });
  }

  return NextResponse.json({
    plan: 'pro',
    teaser: false,
    financialYear: estimate.financialYear,
    circleRateBandMinPerSqft: estimate.circleRateBandMinPerSqft,
    circleRateBandMaxPerSqft: estimate.circleRateBandMaxPerSqft,
    midEstimatePerSqft: estimate.midEstimatePerSqft,
    avgRegisteredPricePerSqft: avgDealSqft,
    gapVsCircleMidPct: gapPct,
    source: estimate.source,
    disclaimer: estimate.disclaimer,
    areaLabel: estimate.areaLabel,
  });
}

import { NextResponse } from 'next/server';
import { getCities, getAreas, getSocieties, getSocietyStats, getSaleDeals, getAreaById, getCityById, searchSocieties, inferBHK, getSocietyPriceTrendMeta } from '@/lib/db';

export const dynamic = 'force-dynamic';

function enrichSociety(s: ReturnType<typeof getSocieties>[0]) {
  const stats = getSocietyStats(s.id);
  const area = getAreaById(s.areaId);
  const city = area ? getCityById(area.cityId) : undefined;
  const trendMeta = getSocietyPriceTrendMeta(s.id);
  return {
    ...s,
    areaName: area?.name ?? '',
    cityName: city?.name ?? '',
    avgPricePerSqft: stats.avgPricePerSqft,
    avgRent2BHK: stats.avgRent2BHK,
    avgPrice2BHK: stats.avgPrice2BHK,
    avgPrice3BHK: stats.avgPrice3BHK,
    totalSaleDeals: stats.totalSaleDeals,
    totalRentDeals: stats.totalRentDeals,
    priceRange: stats.priceRange,
    lastDealDate: trendMeta.lastDealDate,
    priceTrend: trendMeta.priceTrend,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  const areaId = searchParams.get('areaId');

  let societies;
  if (query) {
    societies = searchSocieties(query);
  } else if (areaId) {
    societies = getSocieties(parseInt(areaId));
  } else {
    societies = getSocieties();
  }

  const result = societies.map(enrichSociety);

  const cities = getCities().map((c) => {
    const cityAreas = getAreas(c.id);
    const societyCount = cityAreas.reduce((sum, a) => sum + getSocieties(a.id).length, 0);
    return { ...c, areaCount: cityAreas.length, societyCount };
  });

  // Best deals: societies with lowest avg price/sqft (affordable picks)
  const withPrice = result.filter(s => s.avgPricePerSqft > 0);
  const bestDeals = [...withPrice]
    .sort((a, b) => a.avgPricePerSqft - b.avgPricePerSqft)
    .slice(0, 6);

  // Trending: societies with highest deal count
  const trending = [...result]
    .sort((a, b) => (b.totalSaleDeals + b.totalRentDeals) - (a.totalSaleDeals + a.totalRentDeals))
    .slice(0, 6);

  // Recently added: most recent deals across all societies
  const recentDeals: { societyId: number; date: string; price: number; priceSqft: number; sqft: number; bhk: string; societyName: string; areaName: string; cityName: string; slug: string }[] = [];
  for (const s of result) {
    const deals = getSaleDeals(s.id).slice(0, 3);
    for (const d of deals) {
      recentDeals.push({
        societyId: s.id,
        date: d.dealDate,
        price: d.priceTotal,
        priceSqft: d.pricePerSqft,
        sqft: d.areaSqft,
        bhk: inferBHK({ flatType: d.flatType, areaSqft: d.areaSqft }),
        societyName: s.name,
        areaName: s.areaName,
        cityName: s.cityName,
        slug: s.slug,
      });
    }
  }
  recentDeals.sort((a, b) => b.date.localeCompare(a.date));
  const latestDeals = recentDeals.slice(0, 10);

  return NextResponse.json({ societies: result, cities, bestDeals, trending, latestDeals });
}

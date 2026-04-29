import { NextResponse } from 'next/server';
import { getCities, getAreas, getSocieties, getSocietyStats } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const cities = getCities();

  const result = cities.map((city) => {
    const cityAreas = getAreas(city.id);
    return {
      city,
      areas: cityAreas.map((area) => {
        const areaSocieties = getSocieties(area.id).map((s) => {
          const stats = getSocietyStats(s.id);
          return {
            ...s,
            areaName: area.name,
            cityName: city.name,
            avgPricePerSqft: stats.avgPricePerSqft,
            avgRent2BHK: stats.avgRent2BHK,
          };
        });
        return { area, societies: areaSocieties };
      }),
    };
  });

  return NextResponse.json(result);
}

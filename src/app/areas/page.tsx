'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MapPin, Building2, Loader2 } from 'lucide-react';
import SocietyCard from '@/components/SocietyCard';

interface SocietyItem {
  id: number; name: string; slug: string; monthlyMaintenance: number;
  yearBuilt: number; builderName: string; areaName: string; cityName: string;
  avgPricePerSqft: number; avgRent2BHK: number;
}

interface AreaData {
  city: { id: number; name: string; state: string };
  areas: {
    area: { id: number; name: string; pincode: string };
    societies: SocietyItem[];
  }[];
}

function AreasContent() {
  const searchParams = useSearchParams();
  const cityParam = searchParams.get('city');
  const [selectedCity, setSelectedCity] = useState<number | null>(
    cityParam ? parseInt(cityParam) : null
  );
  const [data, setData] = useState<AreaData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/areas')
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const displayData = selectedCity ? data.filter((d) => d.city.id === selectedCity) : data;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 text-teal-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedCity(null)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            selectedCity === null ? 'bg-teal-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Cities
        </button>
        {data.map(({ city }) => (
          <button
            key={city.id}
            onClick={() => setSelectedCity(city.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCity === city.id ? 'bg-teal-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      {displayData.map(({ city, areas }) => (
        <div key={city.id} className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <MapPin className="h-5 w-5 text-teal-600" />
            <h2 className="text-2xl font-bold text-slate-900">{city.name}</h2>
            <span className="text-sm text-slate-500">({city.state})</span>
          </div>
          {areas.map(({ area, societies }) => {
            if (societies.length === 0) return null;
            return (
              <div key={area.id} className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  <h3 className="text-lg font-semibold text-slate-700">{area.name}</h3>
                  {area.pincode && <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{area.pincode}</span>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {societies.map((s) => (
                    <SocietyCard
                      key={s.id}
                      society={{
                        id: s.id, name: s.name, slug: s.slug,
                        areaName: s.areaName, cityName: s.cityName,
                        avgPrice: s.avgPricePerSqft, avgRent: s.avgRent2BHK,
                        monthlyMaintenance: s.monthlyMaintenance, yearBuilt: s.yearBuilt,
                        builderName: s.builderName,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
}

export default function AreasPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e293b] text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Explore Areas</h1>
          <p className="text-slate-400">Browse societies by city and area</p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Suspense fallback={<div className="flex items-center justify-center py-16"><Loader2 className="h-8 w-8 text-teal-500 animate-spin" /></div>}>
          <AreasContent />
        </Suspense>
      </div>
    </div>
  );
}

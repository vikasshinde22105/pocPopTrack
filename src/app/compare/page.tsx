'use client';

import { useState, useMemo, useEffect } from 'react';
import { Search, Plus, X, ArrowLeftRight, Loader2 } from 'lucide-react';
import CompareTable from '@/components/CompareTable';

interface SocietyItem {
  id: number; name: string; slug: string; areaId: number;
  monthlyMaintenance: number; yearBuilt: number; builderName: string;
  amenities: string[]; totalUnits: number;
  areaName: string; cityName: string;
  avgPricePerSqft: number; avgRent2BHK: number;
}

export default function ComparePage() {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [allSocieties, setAllSocieties] = useState<SocietyItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/societies')
      .then((r) => r.json())
      .then((data) => setAllSocieties(data.societies))
      .finally(() => setLoading(false));
  }, []);

  const filteredSocieties = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return allSocieties.filter((s) => !selectedIds.includes(s.id));
    return allSocieties.filter((s) => {
      if (selectedIds.includes(s.id)) return false;
      return s.name.toLowerCase().includes(q) || s.areaName.toLowerCase().includes(q);
    });
  }, [searchQuery, selectedIds, allSocieties]);

  const comparisonData = useMemo(() => {
    if (selectedIds.length < 2) return [];
    return selectedIds.map((id) => {
      const soc = allSocieties.find((s) => s.id === id)!;
      if (!soc) return null;
      return {
        id: soc.id,
        name: soc.name,
        slug: soc.slug,
        avgPriceSqft: soc.avgPricePerSqft,
        avgRent: soc.avgRent2BHK,
        monthlyMaintenance: soc.monthlyMaintenance,
        yearBuilt: soc.yearBuilt,
        builderName: soc.builderName,
        amenities: soc.amenities ?? [],
        totalUnits: soc.totalUnits ?? 0,
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, [selectedIds, allSocieties]);

  const addSociety = (id: number) => {
    if (selectedIds.length >= 4) return;
    setSelectedIds([...selectedIds, id]);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const removeSociety = (id: number) => {
    setSelectedIds(selectedIds.filter((sid) => sid !== id));
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-teal-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e293b] text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Compare Societies</h1>
          <p className="text-slate-400">Select 2-4 societies to compare side by side</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap gap-2 mb-4">
          {selectedIds.map((id) => {
            const soc = allSocieties.find((s) => s.id === id);
            if (!soc) return null;
            return (
              <span key={id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 text-teal-800 border border-teal-200 rounded-lg text-sm font-medium">
                {soc.name}
                <span className="text-teal-500 text-xs">({soc.areaName})</span>
                <button onClick={() => removeSociety(id)} className="ml-1 text-teal-400 hover:text-teal-700"><X className="h-3.5 w-3.5" /></button>
              </span>
            );
          })}
        </div>

        {selectedIds.length < 4 && (
          <div className="relative mb-8 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search and add a society..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto z-10">
                {filteredSocieties.length === 0 ? (
                  <div className="p-4 text-sm text-slate-500 text-center">No societies found</div>
                ) : (
                  filteredSocieties.slice(0, 10).map((s) => (
                    <button key={s.id} onClick={() => addSociety(s.id)} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors flex items-center gap-2 text-sm">
                      <Plus className="h-4 w-4 text-teal-500 flex-shrink-0" />
                      <span className="font-medium text-slate-800">{s.name}</span>
                      <span className="text-slate-400 text-xs">{s.areaName}, {s.cityName}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {comparisonData.length >= 2 ? (
          <CompareTable societies={comparisonData} />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
            <ArrowLeftRight className="h-12 w-12 mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Select at least 2 societies to compare</h3>
            <p className="text-sm text-slate-500">Use the search above to add societies. You can compare up to 4 at a time.</p>
          </div>
        )}
      </div>
    </div>
  );
}

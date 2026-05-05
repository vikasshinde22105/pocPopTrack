'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Building2, MapPin, TrendingUp, Loader2, ShieldCheck, BarChart3, Flame, Sparkles, ArrowRight, IndianRupee, Calculator, Clock } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import SocietyCard from '@/components/SocietyCard';
import SearchResultsTable from '@/components/SearchResultsTable';
import { formatINR, formatDate } from '@/lib/format';

const CITY_IMAGES: Record<string, string> = {
  pune: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&h=500&fit=crop',
  mumbai: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=800&h=500&fit=crop',
  bangalore: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800&h=500&fit=crop',
  delhi: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&h=500&fit=crop',
  hyderabad: 'https://images.unsplash.com/photo-1572638319789-2ce4e0c705de?w=800&h=500&fit=crop',
  chennai: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&h=500&fit=crop',
};
const DEFAULT_CITY_IMAGE = 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&h=500&fit=crop';

interface SocietyItem {
  id: number; name: string; slug: string; areaId: number;
  monthlyMaintenance: number; yearBuilt: number; builderName: string;
  areaName: string; cityName: string;
  avgPricePerSqft: number; avgRent2BHK: number;
  totalSaleDeals: number; totalRentDeals: number;
  lastDealDate?: string | null;
  priceTrend?: 'up' | 'down' | 'flat';
}

interface CityItem {
  id: number; name: string; state: string; areaCount: number; societyCount: number;
}

interface RecentDeal {
  societyId: number; date: string; price: number; priceSqft: number;
  sqft: number; bhk: string; societyName: string; areaName: string;
  cityName: string; slug: string;
}

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [allSocieties, setAllSocieties] = useState<SocietyItem[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [bestDeals, setBestDeals] = useState<SocietyItem[]>([]);
  const [trending, setTrending] = useState<SocietyItem[]>([]);
  const [latestDeals, setLatestDeals] = useState<RecentDeal[]>([]);
  const [searchResults, setSearchResults] = useState<SocietyItem[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/societies')
      .then((r) => r.json())
      .then((data) => {
        setAllSocieties(data.societies);
        setCities(data.cities);
        setBestDeals(data.bestDeals || []);
        setTrending(data.trending || []);
        setLatestDeals(data.latestDeals || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = useCallback((q: string) => {
    setQuery(q);
    if (!q.trim()) { setSearchResults(null); return; }
    fetch(`/api/societies?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((data) => setSearchResults(data.societies));
  }, []);

  const displaySocieties = searchResults ?? allSocieties;
  const totalDeals = allSocieties.reduce((s, x) => s + x.totalSaleDeals + x.totalRentDeals, 0);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[520px] sm:min-h-[560px] flex items-center overflow-hidden">
        <video autoPlay muted loop playsInline
          poster="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&h=900&fit=crop"
          className="absolute inset-0 w-full h-full object-cover">
          <source src="https://cdn.pixabay.com/video/2020/07/30/45894-445852734_large.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-16">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-teal-300 text-xs font-semibold tracking-wide uppercase px-4 py-1.5 rounded-full mb-6 border border-white/10">
              <ShieldCheck className="h-3.5 w-3.5" /> Govt registration data · Not broker listings
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-4 leading-[1.1]">
              Pricing clarity for <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">Indian real estate</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-6 leading-relaxed">
              Know what similar flats actually sold for — before you negotiate. Built like an execution terminal for property, not a listings portal.
            </p>
            <SearchBar onSearch={handleSearch} placeholder="Search any property / society / area…" />
            <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
              <Link
                href="/check-deal"
                className="inline-flex items-center justify-center rounded-lg bg-[var(--pt-brand)] px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[var(--pt-brand-hover)] transition-colors"
              >
                Check fair price
              </Link>
              <Link
                href="/check-deal"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/15 transition-colors"
              >
                Is this overpriced?
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mt-10">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/10">
                <Building2 className="h-4 w-4 text-teal-400" />
                <span className="text-sm font-semibold text-white">{allSocieties.length}</span>
                <span className="text-xs text-slate-400">Societies</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/10">
                <BarChart3 className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-semibold text-white">{totalDeals}+</span>
                <span className="text-xs text-slate-400">Deals Tracked</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/10">
                <MapPin className="h-4 w-4 text-sky-400" />
                <span className="text-sm font-semibold text-white">{cities.length}</span>
                <span className="text-xs text-slate-400">Cities</span>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <path d="M0 60V30C240 0 480 0 720 30C960 60 1200 60 1440 30V60H0Z" fill="rgb(248 250 252)" />
          </svg>
        </div>
      </section>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 text-teal-500 animate-spin" />
        </div>
      ) : (
        <>
          {/* Search Results or Featured */}
          <section className="py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                {searchResults ? `Search results (${searchResults.length})` : 'Featured societies'}
              </h2>
              {!searchResults && (
                <p className="text-sm text-slate-500 mb-6">
                  Actual transaction history — like MagicBricks search, but backed by registrations, not ads.
                </p>
              )}
              {displaySocieties.length === 0 ? (
                <div className="text-center py-16 text-slate-500">
                  <Building2 className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <p className="text-lg">No societies found for &quot;{query}&quot;</p>
                </div>
              ) : searchResults ? (
                <SearchResultsTable
                  societies={searchResults.map((s) => ({
                    id: s.id,
                    name: s.name,
                    slug: s.slug,
                    areaName: s.areaName,
                    cityName: s.cityName,
                    avgPricePerSqft: s.avgPricePerSqft,
                    totalSaleDeals: s.totalSaleDeals,
                    lastDealDate: s.lastDealDate ?? null,
                    priceTrend: s.priceTrend ?? 'flat',
                  }))}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {displaySocieties.slice(0, 8).map((s) => (
                    <SocietyCard key={s.id} society={{
                      id: s.id, name: s.name, slug: s.slug, areaName: s.areaName, cityName: s.cityName,
                      avgPrice: s.avgPricePerSqft, avgRent: s.avgRent2BHK,
                      monthlyMaintenance: s.monthlyMaintenance, yearBuilt: s.yearBuilt, builderName: s.builderName,
                    }} />
                  ))}
                </div>
              )}
              {!searchResults && allSocieties.length > 8 && (
                <div className="text-center mt-8">
                  <Link href="/areas" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                    View all {allSocieties.length} societies <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Best Deals */}
          {bestDeals.length > 0 && !searchResults && (
            <section className="py-12 bg-gradient-to-b from-emerald-50 to-slate-50">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Best Value Deals</h2>
                    <p className="text-sm text-slate-500">Societies with the most affordable price per sqft</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                  {bestDeals.map((s) => (
                    <SocietyCard key={s.id} society={{
                      id: s.id, name: s.name, slug: s.slug, areaName: s.areaName, cityName: s.cityName,
                      avgPrice: s.avgPricePerSqft, avgRent: s.avgRent2BHK,
                      monthlyMaintenance: s.monthlyMaintenance, yearBuilt: s.yearBuilt, builderName: s.builderName,
                    }} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Trending */}
          {trending.length > 0 && !searchResults && (
            <section className="py-12 bg-white">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Flame className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Trending Societies</h2>
                    <p className="text-sm text-slate-500">Most active societies with the highest number of deals</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                  {trending.map((s) => (
                    <SocietyCard key={s.id} society={{
                      id: s.id, name: s.name, slug: s.slug, areaName: s.areaName, cityName: s.cityName,
                      avgPrice: s.avgPricePerSqft, avgRent: s.avgRent2BHK,
                      monthlyMaintenance: s.monthlyMaintenance, yearBuilt: s.yearBuilt, builderName: s.builderName,
                    }} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Latest Deals Feed */}
          {latestDeals.length > 0 && !searchResults && (
            <section className="py-12 bg-slate-50">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Recent Deals</h2>
                    <p className="text-sm text-slate-500">Latest registered property transactions</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {latestDeals.map((deal, idx) => (
                    <Link key={idx} href={`/society/${deal.slug}`}
                      className="flex items-center gap-4 bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md hover:border-teal-200 transition-all group">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                        <IndianRupee className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 text-sm truncate group-hover:text-teal-700 transition-colors">{deal.societyName}</p>
                        <p className="text-xs text-slate-500 truncate">{deal.areaName}, {deal.cityName}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-slate-900 text-sm">{formatINR(deal.price)}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded">{deal.bhk}</span>
                          <span>{deal.sqft > 0 ? `${deal.sqft} sqft` : ''}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{formatDate(deal.date)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Quick Tools */}
          {!searchResults && (
            <section className="py-12 bg-white">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Helpful Tools</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
                  <Link href="/calculator" className="group text-center p-6 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 transition-all">
                    <div className="w-14 h-14 rounded-2xl bg-teal-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-teal-200 transition-colors">
                      <Calculator className="h-7 w-7 text-teal-700" />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">EMI Calculator</h3>
                    <p className="text-xs text-slate-500">Calculate EMI, stamp duty, registration & total cost</p>
                  </Link>
                  <Link href="/compare" className="group text-center p-6 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 transition-all">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-200 transition-colors">
                      <BarChart3 className="h-7 w-7 text-indigo-700" />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">Compare Societies</h3>
                    <p className="text-xs text-slate-500">Side-by-side comparison of prices, rent & amenities</p>
                  </Link>
                  <Link href="/areas" className="group text-center p-6 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-200 transition-all">
                    <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-amber-200 transition-colors">
                      <TrendingUp className="h-7 w-7 text-amber-700" />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">Explore Areas</h3>
                    <p className="text-xs text-slate-500">Browse by city and area to discover new localities</p>
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* Explore by City */}
          {!searchResults && (
            <section className="py-12 bg-slate-50">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-8">Explore by City</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {cities.map((city) => {
                    const cityImg = CITY_IMAGES[city.name.toLowerCase()] || DEFAULT_CITY_IMAGE;
                    return (
                      <Link key={city.id} href={`/areas?city=${city.id}`}
                        className="group relative overflow-hidden rounded-xl h-56 hover:shadow-xl transition-all duration-300">
                        <Image src={cityImg} alt={city.name} fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                          <div className="flex items-center gap-2 mb-1">
                            <MapPin className="h-4 w-4 text-teal-400" />
                            <h3 className="text-xl font-bold">{city.name}</h3>
                          </div>
                          <p className="text-slate-300 text-sm mb-2">{city.state}</p>
                          <div className="flex gap-4 text-xs text-slate-300">
                            <span className="bg-white/15 backdrop-blur-sm px-2 py-0.5 rounded">{city.areaCount} Areas</span>
                            <span className="bg-white/15 backdrop-blur-sm px-2 py-0.5 rounded">{city.societyCount} Societies</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

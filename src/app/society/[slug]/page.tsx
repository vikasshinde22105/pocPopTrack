export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Building2, MapPin, Calendar, Users, IndianRupee, Home, Wrench } from 'lucide-react';
import Image from 'next/image';
import { getSocietyBySlug, getAreaWithCity, getSocietyStats, getSaleDeals, getRentDeals, getNearbySocieties, getAreaById, getCityById, inferBHK } from '@/lib/db';
import { formatINR } from '@/lib/format';
import StatCard from '@/components/StatCard';
import DealTable from '@/components/DealTable';
import SocietyCard from '@/components/SocietyCard';
import PriceGrowthChart from '@/components/PriceGrowthChart';
import EnquiryForm from '@/components/EnquiryForm';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=1600&h=600&fit=crop',
];

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function SocietyPage({ params }: PageProps) {
  const { slug } = await params;
  const society = getSocietyBySlug(slug);
  if (!society) notFound();

  const ac = getAreaWithCity(society.areaId);
  if (!ac) notFound();

  const stats = getSocietyStats(society.id);
  const sales = getSaleDeals(society.id);
  const rents = getRentDeals(society.id);
  const nearby = getNearbySocieties(society.id, 4);

  const saleDealsMapped = sales.map((d) => {
    const bhk = inferBHK({ flatType: d.flatType, areaSqft: d.areaSqft });
    return {
      id: d.id,
      date: d.dealDate,
      flatType: d.flatType,
      areaSqft: d.areaSqft,
      price: d.priceTotal,
      priceSqft: d.pricePerSqft,
      stampDuty: d.stampDuty,
      floor: parseInt(d.floor) || 0,
      bhk,
    };
  });

  const rentDealsMapped = rents.map((d) => {
    const bhk = inferBHK({ flatType: d.flatType, areaSqft: d.areaSqft });
    return {
      id: d.id,
      date: d.dealDate,
      flatType: d.flatType,
      areaSqft: d.areaSqft,
      rent: d.rentMonthly,
      deposit: d.deposit,
      furnishing: d.furnishing,
      floor: parseInt(d.floor) || 0,
      bhk,
    };
  });

  const chartDeals = saleDealsMapped
    .filter(d => d.priceSqft > 0)
    .map(d => ({ date: d.date, areaSqft: d.areaSqft, priceSqft: d.priceSqft, bhk: d.bhk }));

  const heroImg = HERO_IMAGES[society.id % HERO_IMAGES.length];

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="relative min-h-[260px] sm:min-h-[300px] flex items-end overflow-hidden">
        <Image
          src={heroImg}
          alt={society.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full pb-8 pt-16">
          <Link href="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm mb-5 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to all societies
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 drop-shadow-lg">{society.name}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="flex items-center gap-1.5 text-white/90 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full">
              <MapPin className="h-3.5 w-3.5 text-teal-400" />{ac.area.name}, {ac.city.name}
            </span>
            {society.builderName && society.builderName !== 'From IGR Data' && (
              <span className="flex items-center gap-1.5 text-white/90 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full">
                <Building2 className="h-3.5 w-3.5 text-teal-400" />{society.builderName}
              </span>
            )}
            {society.yearBuilt > 0 && (
              <span className="flex items-center gap-1.5 text-white/90 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full">
                <Calendar className="h-3.5 w-3.5 text-teal-400" />Built {society.yearBuilt}
              </span>
            )}
            {society.totalUnits > 0 && (
              <span className="flex items-center gap-1.5 text-white/90 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full">
                <Users className="h-3.5 w-3.5 text-teal-400" />{society.totalUnits} units
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Avg Price / sqft" value={formatINR(stats.avgPricePerSqft)} subtitle={`${stats.totalSaleDeals} sale deals`} icon={IndianRupee} />
          <StatCard title="Avg 2 BHK Rent" value={stats.avgRent2BHK > 0 ? formatINR(stats.avgRent2BHK) : 'N/A'} subtitle={`${stats.totalRentDeals} rent deals`} icon={Home} />
          <StatCard title="Avg 3 BHK Rent" value={stats.avgRent3BHK > 0 ? formatINR(stats.avgRent3BHK) : 'N/A'} subtitle="per month" icon={Home} />
          <StatCard title="Maintenance" value={society.monthlyMaintenance > 0 ? formatINR(society.monthlyMaintenance) : 'N/A'} subtitle="per month" icon={Wrench} />
        </div>

        {/* Price Growth Chart */}
        {chartDeals.length >= 2 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Price Trend</h2>
            <p className="text-sm text-slate-500 mb-4">Average price per sqft over time by flat type</p>
            <PriceGrowthChart deals={chartDeals} />
          </div>
        )}

        {/* Amenities */}
        {society.amenities.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {society.amenities.map((amenity) => (
                <span key={amenity} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Sale Deals */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Sale Deals</h2>
          <p className="text-sm text-slate-500 mb-4">
            Price range: {formatINR(stats.priceRange.min)} – {formatINR(stats.priceRange.max)} per sqft
            {stats.avgPrice2BHK > 0 && ` · 2 BHK avg: ${formatINR(stats.avgPrice2BHK)}/sqft`}
            {stats.avgPrice3BHK > 0 && ` · 3 BHK avg: ${formatINR(stats.avgPrice3BHK)}/sqft`}
          </p>
          <DealTable deals={saleDealsMapped} type="sale" />
        </div>

        {/* Rent Deals */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Rent Deals</h2>
          <p className="text-sm text-slate-500 mb-4">
            Rent range: {formatINR(stats.rentRange.min)} – {formatINR(stats.rentRange.max)} per month
          </p>
          <DealTable deals={rentDealsMapped} type="rent" />
        </div>

        {/* Enquiry Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
              <IndianRupee className="h-5 w-5 text-teal-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Interested in {society.name}?</h2>
              <p className="text-sm text-slate-500">Get the best price and floor plan. Our team will contact you.</p>
            </div>
          </div>
          <EnquiryForm societySlug={society.slug} societyName={society.name} />
        </div>

        {/* Nearby */}
        {nearby.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Nearby Societies</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {nearby.map((s) => {
                const nStats = getSocietyStats(s.id);
                const nArea = getAreaById(s.areaId);
                const nCity = nArea ? getCityById(nArea.cityId) : undefined;
                return (
                  <SocietyCard
                    key={s.id}
                    society={{
                      id: s.id, name: s.name, slug: s.slug,
                      areaName: nArea?.name ?? '', cityName: nCity?.name ?? '',
                      avgPrice: nStats.avgPricePerSqft, avgRent: nStats.avgRent2BHK,
                      monthlyMaintenance: s.monthlyMaintenance, yearBuilt: s.yearBuilt,
                      builderName: s.builderName,
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

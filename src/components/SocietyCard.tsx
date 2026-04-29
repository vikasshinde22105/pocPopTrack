import Link from "next/link";
import Image from "next/image";
import { MapPin, IndianRupee, CalendarDays, Wrench } from "lucide-react";
import { formatINR } from "@/lib/format";

const PROPERTY_IMAGES = [
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=600&h=400&fit=crop",
];

interface Society {
  id: number;
  name: string;
  slug: string;
  areaName: string;
  cityName: string;
  avgPrice: number;
  avgRent: number;
  monthlyMaintenance: number;
  yearBuilt: number;
  builderName: string;
}

interface SocietyCardProps {
  society: Society;
}

export default function SocietyCard({ society }: SocietyCardProps) {
  const imageUrl = PROPERTY_IMAGES[society.id % PROPERTY_IMAGES.length];

  return (
    <Link
      href={`/society/${society.slug}`}
      className="group block bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="relative h-40 overflow-hidden">
        <Image
          src={imageUrl}
          alt={society.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 text-xs font-medium text-white/90 bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-full">
          {society.builderName}
        </span>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-slate-900 text-base leading-tight group-hover:text-teal-700 transition-colors">
            {society.name}
          </h3>
          <div className="flex items-center gap-1 mt-1 text-sm text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {society.areaName}, {society.cityName}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <IndianRupee className="h-3 w-3" />
              <span>Avg Price/sqft</span>
            </div>
            <p className="font-semibold text-sm text-slate-900">
              {formatINR(society.avgPrice)}
            </p>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <IndianRupee className="h-3 w-3" />
              <span>Avg Rent</span>
            </div>
            <p className="font-semibold text-sm text-slate-900">
              {formatINR(society.avgRent)}
            </p>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Wrench className="h-3 w-3" />
              <span>Maintenance</span>
            </div>
            <p className="font-semibold text-sm text-slate-900">
              {formatINR(society.monthlyMaintenance)}
            </p>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <CalendarDays className="h-3 w-3" />
              <span>Year Built</span>
            </div>
            <p className="font-semibold text-sm text-slate-900">
              {society.yearBuilt}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}

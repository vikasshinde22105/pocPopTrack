'use client';

import dynamic from 'next/dynamic';
import type { SaleDeal } from '@/lib/types';

const SocietyFlatMap = dynamic(() => import('./SocietyFlatMap'), {
  ssr: false,
  loading: () => (
    <div
      className="rounded-xl border border-slate-200 bg-slate-100 min-h-[320px] animate-pulse"
      aria-hidden
    />
  ),
});

export default function SocietyFlatMapSection(props: {
  societySlug: string;
  societyName: string;
  latitude: number;
  longitude: number;
  deals: SaleDeal[];
}) {
  return <SocietyFlatMap {...props} />;
}

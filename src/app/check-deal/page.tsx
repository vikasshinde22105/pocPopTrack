import { Suspense } from 'react';
import CheckDealClient from './CheckDealClient';

export const metadata = {
  title: "Check my deal — PropTrueDeal",
  description: "Compare your quoted price to registered transactions.",
};

export default function CheckDealPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] animate-pulse bg-[var(--pt-surface-muted)]" />}>
      <CheckDealClient />
    </Suspense>
  );
}

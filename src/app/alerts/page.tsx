import { Suspense } from 'react';
import AlertsManager from '@/components/alerts/AlertsManager';

export const metadata = {
  title: "Alerts — PropTrueDeal",
};

export default function AlertsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-[var(--pt-text-muted)]">
          Loading alerts…
        </div>
      }
    >
      <AlertsManager />
    </Suspense>
  );
}

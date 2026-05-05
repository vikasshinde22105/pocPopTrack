import { ShieldCheck, RefreshCw, Database } from 'lucide-react';

export default function TrustDataStrip({
  lastUpdated,
  dealCount,
}: {
  lastUpdated: string | null;
  dealCount: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 text-xs text-[var(--pt-text-muted)]">
      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--pt-text)]">
        <Database className="h-3.5 w-3.5 text-[var(--pt-brand)]" />
        Source: registered transactions (IGR-style records)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--pt-up)]" />
        Not broker listings — actual deal prices
      </span>
      <span className="inline-flex items-center gap-1.5">
        <RefreshCw className="h-3.5 w-3.5" />
        {dealCount > 0
          ? `Based on ${dealCount} sale registration${dealCount === 1 ? '' : 's'}`
          : 'No sales in dataset yet'}
        {lastUpdated && ` · Last deal ${lastUpdated}`}
      </span>
    </div>
  );
}

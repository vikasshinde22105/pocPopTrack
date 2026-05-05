import { Landmark, Lock } from 'lucide-react';

export default function CircleRatePlaceholder() {
  return (
    <div className="rounded-xl border border-dashed border-[var(--pt-border)] bg-slate-50/50 p-6">
      <div className="flex items-start gap-3">
        <Landmark className="h-5 w-5 shrink-0 text-[var(--pt-text-muted)]" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[var(--pt-text)]">Circle rate vs deal price</h3>
            <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
              <Lock className="h-3 w-3" /> Pro
            </span>
          </div>
          <p className="mt-2 text-sm text-[var(--pt-text-muted)]">
            Ward-level ready reckoner / circle rates will appear here once integrated with municipal datasets. MVP
            focuses on actual registered consideration from IGR exports.
          </p>
        </div>
      </div>
    </div>
  );
}

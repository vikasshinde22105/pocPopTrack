'use client';

import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';

export default function SaveSocietyButton({
  societyId,
  className = '',
}: {
  societyId: number;
  className?: string;
}) {
  const [saved, setSaved] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/saved')
      .then((r) => r.json())
      .then((d: { saved: { id: number }[] }) => {
        setSaved(d.saved?.some((s) => s.id === societyId) ?? false);
      })
      .catch(() => setSaved(false));
  }, [societyId]);

  const toggle = async () => {
    const res = await fetch('/api/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ societyId }),
    });
    const data = await res.json();
    if (typeof data.saved === 'boolean') setSaved(data.saved);
  };

  if (saved === null) {
    return (
      <span className={`inline-block h-10 w-24 animate-pulse rounded-lg bg-slate-200 ${className}`} />
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex items-center gap-2 rounded-lg border border-[var(--pt-border)] bg-white px-4 py-2 text-sm font-medium transition-colors ${
        saved
          ? 'border-amber-200 bg-amber-50 text-amber-900'
          : 'text-[var(--pt-text)] hover:bg-slate-50'
      } ${className}`}
    >
      <Bookmark className={`h-4 w-4 ${saved ? 'fill-amber-500 text-amber-600' : ''}`} />
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function UpgradeToProButton({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setLoading(true);
    try {
      await fetch('/api/billing/demo-pro', { method: 'POST' });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handle}
      disabled={loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--pt-brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--pt-brand-hover)] disabled:opacity-60 ${className}`}
    >
      <Sparkles className="h-4 w-4" />
      {loading ? 'Unlocking…' : 'Unlock Pro (demo)'}
    </button>
  );
}

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Upload, X, Lock, LogOut, CheckCircle2, ExternalLink, FileJson2 } from 'lucide-react';

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem('admin_token');
    if (saved) setToken(saved);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setLoginError('Invalid password');
        return;
      }
      const { token: t } = await res.json();
      setToken(t);
      sessionStorage.setItem('admin_token', t);
    } catch {
      setLoginError('Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    sessionStorage.removeItem('admin_token');
  };

  if (!token) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 w-full max-w-sm">
          <div className="flex items-center justify-center w-14 h-14 mx-auto mb-6 rounded-2xl bg-slate-900">
            <Lock className="h-7 w-7 text-teal-400" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 text-center mb-1">Admin Access</h1>
          <p className="text-sm text-slate-500 text-center mb-6">Sign in to upload society registry JSON</p>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
              autoFocus
            />
            {loginError && <p className="text-red-600 text-xs mb-3">{loginError}</p>}
            <button
              type="submit"
              disabled={loginLoading || !password}
              className="w-full py-3 bg-teal-600 text-white rounded-lg font-medium text-sm hover:bg-teal-700 transition-colors disabled:opacity-50"
            >
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <AdminJsonDashboard token={token} onLogout={handleLogout} />;
}

function AdminJsonDashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    slug: string;
    group_name: string;
    saleDealsImported: number;
  } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [slugOverride, setSlugOverride] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const postRegistry = useCallback(
    async (payload: unknown) => {
      setLoading(true);
      setError(null);
      setSuccess(null);
      try {
        const q = slugOverride.trim() ? `?slug=${encodeURIComponent(slugOverride.trim())}` : '';
        const res = await fetch(`/api/admin/society-registry${q}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'Upload failed');
        }
        setSuccess({
          slug: data.slug,
          group_name: data.group_name,
          saleDealsImported: data.saleDealsImported,
        });
        setSlugOverride('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setLoading(false);
      }
    },
    [token, slugOverride],
  );

  const handleJsonFile = useCallback(
    async (file: File) => {
      if (!file.name.toLowerCase().endsWith('.json')) {
        setError('Please upload a .json file');
        return;
      }
      setError(null);
      try {
        const text = await file.text();
        const payload = JSON.parse(text);
        await postRegistry(payload);
      } catch {
        setError('Could not read or parse JSON');
      }
    },
    [postRegistry],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) void handleJsonFile(file);
    },
    [handleJsonFile],
  );

  const onFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) void handleJsonFile(file);
    },
    [handleJsonFile],
  );

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e293b] text-white py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-1">Admin — Society registry JSON</h1>
            <p className="text-slate-400 text-sm">
              Body shape: <code className="text-teal-300">group_name</code>,{' '}
              <code className="text-teal-300">property_count</code>,{' '}
              <code className="text-teal-300">records</code>
              . Optional <code className="text-teal-300">locality</code> for map and listing fields.
            </p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 space-y-6">
        {success && (
          <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-emerald-800">Saved to data/societies/</h3>
              <p className="text-sm text-emerald-700 mt-1">
                <strong>{success.group_name}</strong> — slug <code className="bg-emerald-100 px-1 rounded">{success.slug}</code> —{' '}
                {success.saleDealsImported} sale rows indexed.
              </p>
              <Link
                href={`/society/${success.slug}`}
                className="inline-flex items-center gap-1 text-sm text-emerald-700 font-medium mt-2 hover:underline"
              >
                View society <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
            <button type="button" onClick={() => setSuccess(null)} className="text-emerald-400 hover:text-emerald-600">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
            <X className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Optional URL slug override</label>
          <input
            type="text"
            value={slugOverride}
            onChange={(e) => setSlugOverride(e.target.value)}
            placeholder="Defaults from group_name if empty"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <p className="text-xs text-slate-400 mt-1">Filename becomes <code>{'{slug}'}.json</code> under <code>data/societies/</code></p>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-2xl p-14 text-center transition-all ${
            dragOver ? 'border-teal-500 bg-teal-50' : 'border-slate-300 bg-white hover:border-teal-400 hover:bg-slate-50'
          }`}
        >
          <input ref={inputRef} type="file" accept=".json,application/json" onChange={onFileSelect} className="hidden" />
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="h-12 w-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-slate-600 font-medium">Uploading…</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-2xl bg-teal-50">
                <FileJson2 className="h-8 w-8 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-1">Drop society registry JSON here</h3>
              <p className="text-sm text-slate-500 mb-2">or click to browse</p>
              <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
                <Upload className="h-3.5 w-3.5" /> Same format as <code className="bg-slate-100 px-1 rounded">POST /api/societies/registry</code>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

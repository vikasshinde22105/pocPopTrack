'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Upload, FileSpreadsheet, X, TrendingUp, IndianRupee,
  Calendar, Building2, Users, ArrowUpDown, ArrowUp, ArrowDown,
  ChevronDown, ChevronUp, Lock, LogOut, CheckCircle2, ExternalLink,
} from 'lucide-react';
import { parseXlsFile, type ParsedXlsResult, type ParsedSaleDeal } from '@/lib/xlsParser';
import { formatINR, formatDate } from '@/lib/format';

type SortKey = 'registrationDate' | 'considerationAmt' | 'areaSqft' | 'stampDuty' | 'docTypeEn';
type SortDir = 'asc' | 'desc';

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
          <p className="text-sm text-slate-500 text-center mb-6">Enter password to upload property data</p>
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

  return <AdminDashboard token={token} onLogout={handleLogout} />;
}

function AdminDashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [preview, setPreview] = useState<ParsedXlsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ slug: string; name: string; isNew: boolean; sale: number; rent: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<'sale' | 'rent'>('sale');
  const [sortKey, setSortKey] = useState<SortKey>('registrationDate');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Form fields for society metadata
  const [societyName, setSocietyName] = useState('');
  const [areaName, setAreaName] = useState('');
  const [cityName, setCityName] = useState('');
  const [stateName, setStateName] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.xlsx?$/i)) {
      setError('Please upload an .xls or .xlsx file');
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseXlsFile(buffer);
      setPreview(parsed);
      setSelectedFile(file);
      setSocietyName(parsed.societyName !== 'Unknown Society' ? parsed.societyName : '');
      setAreaName(parsed.areaName);
      setActiveTab(parsed.saleDeals.length > 0 ? 'sale' : 'rent');
    } catch {
      setError('Failed to parse the file. Please check the format.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleUploadToServer = async () => {
    if (!selectedFile || !preview || !societyName || !areaName || !cityName || !stateName) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('societyName', societyName);
      formData.append('areaName', areaName);
      formData.append('cityName', cityName);
      formData.append('stateName', stateName);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || 'Upload failed');
      }

      const data = await res.json();
      setSuccess({
        slug: data.society.slug,
        name: data.society.name,
        isNew: data.isNew,
        sale: data.dealsAdded.sale,
        rent: data.dealsAdded.rent,
      });
      setPreview(null);
      setSelectedFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const sortedSaleDeals = preview?.saleDeals.slice().sort((a, b) => {
    const aVal = a[sortKey]; const bVal = b[sortKey];
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return 1; if (bVal == null) return -1;
    let cmp = 0;
    if (typeof aVal === 'number' && typeof bVal === 'number') cmp = aVal - bVal;
    else cmp = String(aVal).localeCompare(String(bVal));
    return sortDir === 'asc' ? cmp : -cmp;
  }) ?? [];

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 text-slate-300" />;
    return sortDir === 'asc' ? <ArrowUp className="h-3 w-3 text-teal-600" /> : <ArrowDown className="h-3 w-3 text-teal-600" />;
  };

  const canSubmit = societyName && areaName && cityName && stateName && selectedFile && !uploading;

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e293b] text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-1">Admin — Upload Property Data</h1>
            <p className="text-slate-400 text-sm">Upload IGR .xls files to add societies and deal data</p>
          </div>
          <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Success message */}
        {success && (
          <div className="mb-6 p-5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-emerald-800">
                {success.isNew ? 'Society Created!' : 'Data Merged!'}
              </h3>
              <p className="text-sm text-emerald-700 mt-1">
                <strong>{success.name}</strong> — {success.sale} sale deals and {success.rent} rent deals {success.isNew ? 'added' : 'merged'}.
              </p>
              <Link href={`/society/${success.slug}`} className="inline-flex items-center gap-1 text-sm text-emerald-700 font-medium mt-2 hover:underline">
                View Society <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
            <button onClick={() => setSuccess(null)} className="text-emerald-400 hover:text-emerald-600"><X className="h-4 w-4" /></button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
            <X className="h-4 w-4 flex-shrink-0" />{error}
          </div>
        )}

        {/* Upload area (shown when no preview) */}
        {!preview && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer border-2 border-dashed rounded-2xl p-16 text-center transition-all ${
              dragOver ? 'border-teal-500 bg-teal-50' : 'border-slate-300 bg-white hover:border-teal-400 hover:bg-slate-50'
            }`}
          >
            <input ref={inputRef} type="file" accept=".xls,.xlsx" onChange={onFileSelect} className="hidden" />
            {loading ? (
              <div className="flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-slate-600 font-medium">Parsing file...</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-2xl bg-teal-50">
                  <Upload className="h-8 w-8 text-teal-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-1">Drop your .xls file here</h3>
                <p className="text-sm text-slate-500 mb-4">or click to browse</p>
                <p className="text-xs text-slate-400">Supports Maharashtra IGR registration data (.xls / .xlsx)</p>
              </>
            )}
          </div>
        )}

        {/* Preview + metadata form */}
        {preview && (
          <div className="space-y-6">
            {/* Society Metadata Form */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-teal-600" />
                  <h2 className="text-lg font-bold text-slate-900">Review & Save</h2>
                </div>
                <button
                  onClick={() => { setPreview(null); setSelectedFile(null); }}
                  className="px-3 py-1.5 text-xs font-medium text-slate-500 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  Cancel
                </button>
              </div>

              <p className="text-sm text-slate-500 mb-4">
                Parsed <strong>{preview.saleDeals.length}</strong> sale deals and <strong>{preview.rentDeals.length}</strong> rent deals from <strong>{selectedFile?.name}</strong>.
                Fill in the details below and save to make this society searchable.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Society Name *</label>
                  <input
                    type="text" value={societyName} onChange={(e) => setSocietyName(e.target.value)}
                    placeholder="e.g. Kumar Park Infinia"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Area / Locality *</label>
                  <input
                    type="text" value={areaName} onChange={(e) => setAreaName(e.target.value)}
                    placeholder="e.g. Bhekarai Nagar, Phursungi"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">City *</label>
                  <input
                    type="text" value={cityName} onChange={(e) => setCityName(e.target.value)}
                    placeholder="e.g. Pune"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">State *</label>
                  <input
                    type="text" value={stateName} onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g. Maharashtra"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <button
                onClick={handleUploadToServer}
                disabled={!canSubmit}
                className="px-6 py-3 bg-teal-600 text-white rounded-lg font-medium text-sm hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {uploading ? (
                  <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
                ) : (
                  <><CheckCircle2 className="h-4 w-4" /> Save Society & Deals</>
                )}
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <StatBox icon={<IndianRupee className="h-4 w-4 text-teal-600" />} bg="bg-teal-50" label="Avg Deal Price" value={formatINR(preview.summary.avgPrice)} />
              <StatBox icon={<TrendingUp className="h-4 w-4 text-blue-600" />} bg="bg-blue-50" label="Avg Price/sqft" value={preview.summary.avgPricePerSqft > 0 ? formatINR(preview.summary.avgPricePerSqft) : 'N/A'} />
              <StatBox icon={<Building2 className="h-4 w-4 text-emerald-600" />} bg="bg-emerald-50" label="Sale Deals" value={String(preview.saleDeals.length)} />
              <StatBox icon={<Users className="h-4 w-4 text-violet-600" />} bg="bg-violet-50" label="Rent Deals" value={String(preview.rentDeals.length)} />
              <StatBox icon={<Calendar className="h-4 w-4 text-amber-600" />} bg="bg-amber-50" label="Date Range" value={`${preview.dateRange.from.slice(0, 4)}–${preview.dateRange.to.slice(0, 4)}`} />
            </div>

            {/* Deal Tables */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="flex border-b border-slate-200">
                <button onClick={() => setActiveTab('sale')} className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'sale' ? 'text-teal-700 border-b-2 border-teal-600 bg-teal-50/50' : 'text-slate-500 hover:text-slate-700'}`}>
                  Sale Deals ({preview.saleDeals.length})
                </button>
                <button onClick={() => setActiveTab('rent')} className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'rent' ? 'text-teal-700 border-b-2 border-teal-600 bg-teal-50/50' : 'text-slate-500 hover:text-slate-700'}`}>
                  Rent / L&L ({preview.rentDeals.length})
                </button>
              </div>

              <div className="overflow-x-auto">
                {activeTab === 'sale' ? (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-4 py-3 w-8"></th>
                        {[
                          { key: 'registrationDate' as SortKey, label: 'Date' },
                          { key: 'docTypeEn' as SortKey, label: 'Type' },
                        ].map(c => (
                          <th key={c.key} className="px-4 py-3 text-left font-semibold text-slate-600 whitespace-nowrap cursor-pointer hover:bg-slate-100" onClick={() => handleSort(c.key)}>
                            <span className="inline-flex items-center gap-1">{c.label} <SortIcon col={c.key} /></span>
                          </th>
                        ))}
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Wing</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Flat</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Floor</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-600 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('areaSqft')}>
                          <span className="inline-flex items-center gap-1">Sqft <SortIcon col="areaSqft" /></span>
                        </th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-600 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('considerationAmt')}>
                          <span className="inline-flex items-center gap-1">Price <SortIcon col="considerationAmt" /></span>
                        </th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-600">₹/sqft</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-600 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('stampDuty')}>
                          <span className="inline-flex items-center gap-1">Stamp <SortIcon col="stampDuty" /></span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedSaleDeals.map((deal, idx) => (
                        <SaleRow key={deal.id} deal={deal} idx={idx} expanded={expandedRow === deal.id} onToggle={() => setExpandedRow(expandedRow === deal.id ? null : deal.id)} />
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Date</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Wing</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Flat</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Floor</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-600">Rent</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Landlord</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-600">Tenant</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rentDeals.map((deal, idx) => (
                        <tr key={deal.id} className={`border-b border-slate-100 hover:bg-teal-50/40 ${idx % 2 === 1 ? 'bg-slate-50/50' : ''}`}>
                          <td className="px-4 py-3 whitespace-nowrap">{formatDate(deal.registrationDate)}</td>
                          <td className="px-4 py-3">{deal.wing || '—'}</td>
                          <td className="px-4 py-3 tabular-nums">{deal.flatUnit || deal.flatNo || '—'}</td>
                          <td className="px-4 py-3">{deal.floor || '—'}</td>
                          <td className="px-4 py-3 text-right font-medium tabular-nums">{formatINR(deal.monthlyRent)}</td>
                          <td className="px-4 py-3 max-w-[180px] truncate">{deal.landlord || '—'}</td>
                          <td className="px-4 py-3 max-w-[180px] truncate">{deal.tenant || '—'}</td>
                        </tr>
                      ))}
                      {preview.rentDeals.length === 0 && (
                        <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No rent records found</td></tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatBox({ icon, bg, label, value }: { icon: React.ReactNode; bg: string; label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>{icon}</div>
        <span className="text-xs text-slate-500 font-medium">{label}</span>
      </div>
      <p className="text-xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function SaleRow({ deal, idx, expanded, onToggle }: { deal: ParsedSaleDeal; idx: number; expanded: boolean; onToggle: () => void }) {
  const pricePerSqft = deal.areaSqft && deal.areaSqft > 0 ? Math.round(deal.considerationAmt / deal.areaSqft) : null;
  return (
    <>
      <tr className={`border-b border-slate-100 hover:bg-teal-50/40 cursor-pointer ${idx % 2 === 1 ? 'bg-slate-50/50' : ''}`} onClick={onToggle}>
        <td className="px-4 py-3">{expanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}</td>
        <td className="px-4 py-3 whitespace-nowrap">{formatDate(deal.registrationDate)}</td>
        <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">{deal.docTypeEn}</span></td>
        <td className="px-4 py-3">{deal.wing || '—'}</td>
        <td className="px-4 py-3 tabular-nums">{deal.flatUnit || deal.flatNo || '—'}</td>
        <td className="px-4 py-3">{deal.floorLabel || '—'}</td>
        <td className="px-4 py-3 text-right tabular-nums">{deal.areaSqft || '—'}</td>
        <td className="px-4 py-3 text-right font-medium tabular-nums">{formatINR(deal.considerationAmt)}</td>
        <td className="px-4 py-3 text-right tabular-nums">{pricePerSqft ? formatINR(pricePerSqft) : '—'}</td>
        <td className="px-4 py-3 text-right tabular-nums">{deal.stampDuty > 0 ? formatINR(deal.stampDuty) : '—'}</td>
      </tr>
      {expanded && (
        <tr className="bg-slate-50">
          <td colSpan={10} className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div><p className="text-xs font-semibold text-slate-500 mb-1">Seller</p><p className="text-slate-800">{deal.seller || '—'}</p></div>
              <div><p className="text-xs font-semibold text-slate-500 mb-1">Buyer</p><p className="text-slate-800">{deal.buyer || '—'}</p></div>
              {deal.building && (
                <div><p className="text-xs font-semibold text-slate-500 mb-1">Building (raw)</p><p className="text-slate-800">{deal.building}</p></div>
              )}
              <div><p className="text-xs font-semibold text-slate-500 mb-1">Market Value</p><p className="text-slate-800">{deal.marketValue > 0 ? formatINR(deal.marketValue) : '—'}</p></div>
              <div><p className="text-xs font-semibold text-slate-500 mb-1">Reg Fee</p><p className="text-slate-800">{deal.registrationFee > 0 ? formatINR(deal.registrationFee) : '—'}</p></div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

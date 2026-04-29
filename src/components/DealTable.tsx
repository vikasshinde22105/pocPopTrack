'use client';

import { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatINR, formatDate } from '@/lib/format';

interface SaleDeal {
  id: number;
  date: string;
  flatType: string;
  areaSqft: number;
  price: number;
  priceSqft: number;
  stampDuty: number;
  floor: number;
  bhk: string;
}

interface RentDeal {
  id: number;
  date: string;
  flatType: string;
  areaSqft: number;
  rent: number;
  deposit: number;
  furnishing: string;
  floor: number;
  bhk: string;
}

type SortDir = 'asc' | 'desc' | null;

interface DealTableProps {
  deals: SaleDeal[] | RentDeal[];
  type: 'sale' | 'rent';
}

const SALE_COLUMNS: { key: keyof SaleDeal; label: string; align?: string }[] = [
  { key: 'date', label: 'Date' },
  { key: 'bhk', label: 'Type' },
  { key: 'areaSqft', label: 'Area (sqft)', align: 'right' },
  { key: 'price', label: 'Price', align: 'right' },
  { key: 'priceSqft', label: 'Price/sqft', align: 'right' },
  { key: 'stampDuty', label: 'Stamp Duty', align: 'right' },
];

const RENT_COLUMNS: { key: keyof RentDeal; label: string; align?: string }[] = [
  { key: 'date', label: 'Date' },
  { key: 'bhk', label: 'Type' },
  { key: 'areaSqft', label: 'Area (sqft)', align: 'right' },
  { key: 'rent', label: 'Rent', align: 'right' },
  { key: 'deposit', label: 'Deposit', align: 'right' },
  { key: 'furnishing', label: 'Furnishing' },
];

const PAGE_SIZE = 20;

function formatCellValue(key: string, value: unknown): string {
  if (value == null) return '—';
  if (key === 'date') return formatDate(value as string);
  if (['price', 'priceSqft', 'stampDuty', 'rent', 'deposit'].includes(key)) {
    const num = value as number;
    return num > 0 ? formatINR(num) : '—';
  }
  if (key === 'areaSqft') {
    const num = value as number;
    return num > 0 ? num.toLocaleString('en-IN') : '—';
  }
  return String(value) || '—';
}

export default function DealTable({ deals, type }: DealTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);
  const [filterBHK, setFilterBHK] = useState<string>('All');
  const [page, setPage] = useState(0);

  const columns = type === 'sale' ? SALE_COLUMNS : RENT_COLUMNS;

  const bhkTypes = useMemo(() => {
    const types = new Set<string>();
    for (const d of deals) {
      const bhk = (d as SaleDeal | RentDeal).bhk;
      if (bhk && bhk !== 'Other') types.add(bhk);
    }
    return ['All', ...Array.from(types).sort()];
  }, [deals]);

  const filtered = useMemo(() => {
    if (filterBHK === 'All') return deals;
    return deals.filter(d => (d as SaleDeal | RentDeal).bhk === filterBHK);
  }, [deals, filterBHK]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else { setSortKey(null); setSortDir(null); }
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = (a as unknown as Record<string, unknown>)[sortKey];
      const bVal = (b as unknown as Record<string, unknown>)[sortKey];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      let cmp = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') cmp = aVal - bVal;
      else cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paged = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleFilterChange = (bhk: string) => {
    setFilterBHK(bhk);
    setPage(0);
  };

  if (!deals.length) {
    return (
      <div className="text-center py-12 text-slate-400">
        <p className="text-sm">No deals found.</p>
      </div>
    );
  }

  return (
    <div>
      {/* BHK filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {bhkTypes.map((bhk) => (
          <button
            key={bhk}
            onClick={() => handleFilterChange(bhk)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filterBHK === bhk
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {bhk}
            <span className="ml-1 opacity-70">
              ({bhk === 'All' ? deals.length : deals.filter(d => (d as SaleDeal | RentDeal).bhk === bhk).length})
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 font-semibold text-slate-600 whitespace-nowrap select-none cursor-pointer hover:bg-slate-100 transition-colors ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  onClick={() => handleSort(col.key)}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {col.label}
                    {sortKey === col.key ? (
                      sortDir === 'asc' ? <ArrowUp className="h-3.5 w-3.5 text-teal-600" /> : <ArrowDown className="h-3.5 w-3.5 text-teal-600" />
                    ) : (
                      <ArrowUpDown className="h-3.5 w-3.5 text-slate-300" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((deal, idx) => (
              <tr
                key={(deal as { id: number }).id ?? idx}
                className={`border-b border-slate-100 last:border-0 hover:bg-teal-50/40 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/50' : ''}`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 whitespace-nowrap ${col.align === 'right' ? 'text-right tabular-nums' : ''}`}
                  >
                    {formatCellValue(col.key, (deal as unknown as Record<string, unknown>)[col.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-slate-500">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, sorted.length)} of {sorted.length} deals
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) pageNum = i;
              else if (page < 3) pageNum = i;
              else if (page > totalPages - 4) pageNum = totalPages - 5 + i;
              else pageNum = page - 2 + i;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                    page === pageNum ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {pageNum + 1}
                </button>
              );
            })}
            <button
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page >= totalPages - 1}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

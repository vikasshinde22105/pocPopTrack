'use client';

import { useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

interface Deal {
  date: string;
  areaSqft: number;
  priceSqft: number;
  bhk: string;
}

interface PriceGrowthChartProps {
  deals: Deal[];
}

function toMonthKey(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(key: string): string {
  const [year, month] = key.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(month) - 1]} ${year?.slice(2)}`;
}

const BHK_COLORS: Record<string, string> = {
  '2 BHK': '#0d9488',
  '3 BHK': '#6366f1',
  '1 BHK': '#f59e0b',
  '4 BHK': '#ec4899',
  'All': '#0f172a',
};

export default function PriceGrowthChart({ deals }: PriceGrowthChartProps) {
  const [selectedBHK, setSelectedBHK] = useState<string>('All');

  const bhkTypes = useMemo(() => {
    const types = new Set(deals.map(d => d.bhk));
    return ['All', ...Array.from(types).sort()];
  }, [deals]);

  const chartData = useMemo(() => {
    const validDeals = deals.filter(d => d.priceSqft > 0 && toMonthKey(d.date));

    const monthMap = new Map<string, Map<string, number[]>>();

    for (const d of validDeals) {
      const mk = toMonthKey(d.date);
      if (!monthMap.has(mk)) monthMap.set(mk, new Map());
      const bhkMap = monthMap.get(mk)!;
      if (!bhkMap.has(d.bhk)) bhkMap.set(d.bhk, []);
      bhkMap.get(d.bhk)!.push(d.priceSqft);
      if (!bhkMap.has('All')) bhkMap.set('All', []);
      bhkMap.get('All')!.push(d.priceSqft);
    }

    const sorted = Array.from(monthMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

    return sorted.map(([month, bhkMap]) => {
      const row: Record<string, number | string> = { month: formatMonthLabel(month) };
      for (const [bhk, prices] of bhkMap) {
        row[bhk] = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
      }
      return row;
    });
  }, [deals]);

  if (chartData.length < 2) {
    return (
      <div className="text-center py-8 text-slate-400 text-sm">
        Not enough data points to show a trend.
      </div>
    );
  }

  const activeBHKs = selectedBHK === 'All' && bhkTypes.length > 2
    ? bhkTypes.filter(b => b !== 'All' && b !== 'Other')
    : [selectedBHK];

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {bhkTypes.map((bhk) => (
          <button
            key={bhk}
            onClick={() => setSelectedBHK(bhk)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedBHK === bhk
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {bhk}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={{ stroke: '#e2e8f0' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
            formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}/sqft`, '']}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          {activeBHKs.map((bhk) => (
            <Line
              key={bhk}
              type="monotone"
              dataKey={bhk}
              stroke={BHK_COLORS[bhk] || '#64748b'}
              strokeWidth={2.5}
              dot={{ r: 3, fill: BHK_COLORS[bhk] || '#64748b' }}
              activeDot={{ r: 5 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

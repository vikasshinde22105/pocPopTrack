import { formatINR, formatNumber } from "@/lib/format";
import { Check } from "lucide-react";

interface CompareSociety {
  id: number;
  name: string;
  slug: string;
  avgPriceSqft: number;
  avgRent: number;
  monthlyMaintenance: number;
  yearBuilt: number;
  builderName: string;
  amenities: string[];
  totalUnits: number;
}

interface CompareTableProps {
  societies: CompareSociety[];
}

interface RowDef {
  label: string;
  getValue: (s: CompareSociety) => string | number | string[];
  highlight?: "lowest" | "highest";
  type?: "amenities";
}

const ROWS: RowDef[] = [
  {
    label: "Avg Price/sqft",
    getValue: (s) => s.avgPriceSqft,
    highlight: "lowest",
  },
  {
    label: "Avg Rent",
    getValue: (s) => s.avgRent,
    highlight: "lowest",
  },
  {
    label: "Maintenance",
    getValue: (s) => s.monthlyMaintenance,
    highlight: "lowest",
  },
  {
    label: "Year Built",
    getValue: (s) => s.yearBuilt,
    highlight: "highest",
  },
  {
    label: "Builder",
    getValue: (s) => s.builderName,
  },
  {
    label: "Amenities",
    getValue: (s) => s.amenities,
    type: "amenities",
  },
  {
    label: "Total Units",
    getValue: (s) => s.totalUnits,
    highlight: "highest",
  },
];

function findBestIndex(
  societies: CompareSociety[],
  getValue: (s: CompareSociety) => string | number | string[],
  mode: "lowest" | "highest",
): number {
  let bestIdx = 0;
  let bestVal = Number(getValue(societies[0]));

  for (let i = 1; i < societies.length; i++) {
    const val = Number(getValue(societies[i]));
    if (
      (mode === "lowest" && val < bestVal) ||
      (mode === "highest" && val > bestVal)
    ) {
      bestVal = val;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function formatValue(
  value: string | number | string[],
  label: string,
): string {
  if (Array.isArray(value)) return "";

  if (
    ["Avg Price/sqft", "Avg Rent", "Maintenance"].includes(label)
  ) {
    return formatINR(value as number);
  }

  if (label === "Total Units") return formatNumber(value as number);
  if (label === "Year Built") return String(value);

  return String(value);
}

export default function CompareTable({ societies }: CompareTableProps) {
  if (!societies.length) {
    return (
      <div className="text-center py-12 text-slate-400">
        <p className="text-sm">Select societies to compare.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="px-5 py-4 text-left font-semibold text-slate-600 min-w-[160px] sticky left-0 bg-slate-50 z-10">
              Feature
            </th>
            {societies.map((s) => (
              <th
                key={s.id}
                className="px-5 py-4 text-center font-semibold text-slate-900 min-w-[180px]"
              >
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row, rIdx) => {
            const bestIdx =
              row.highlight && societies.length > 1
                ? findBestIndex(societies, row.getValue, row.highlight)
                : -1;

            return (
              <tr
                key={row.label}
                className={`border-b border-slate-100 last:border-0 ${rIdx % 2 === 1 ? "bg-slate-50/50" : ""}`}
              >
                <td className="px-5 py-3.5 font-medium text-slate-600 whitespace-nowrap sticky left-0 bg-inherit z-10">
                  {row.label}
                </td>
                {societies.map((s, sIdx) => {
                  const value = row.getValue(s);
                  const isBest = sIdx === bestIdx;

                  if (row.type === "amenities" && Array.isArray(value)) {
                    return (
                      <td key={s.id} className="px-5 py-3.5 text-center">
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {value.length > 0 ? (
                            value.map((a) => (
                              <span
                                key={a}
                                className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full"
                              >
                                <Check className="h-3 w-3" />
                                {a}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={s.id}
                      className={`px-5 py-3.5 text-center tabular-nums ${
                        isBest
                          ? "text-teal-700 font-semibold bg-teal-50/60"
                          : "text-slate-700"
                      }`}
                    >
                      {formatValue(value, row.label)}
                      {isBest && (
                        <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-teal-100 text-teal-600">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

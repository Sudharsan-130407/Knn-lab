import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Download } from 'lucide-react';
import { QueryPoint, RankedNeighbor, ShirtSize, toDistanceCsv } from '../data/shoppersData';

interface DistanceTableSectionProps {
  rankedNeighbors: RankedNeighbor[];
  query: QueryPoint;
  k: number;
  selectedShopperId: string | null;
  onSelectShopper: (shopperId: string) => void;
}

type SortKey = 'distance' | 'shopperId' | 'heightCm' | 'weightKg' | 'shirtSize';

export const DistanceTableSection: React.FC<DistanceTableSectionProps> = ({
  rankedNeighbors,
  query,
  k,
  selectedShopperId,
  onSelectShopper,
}) => {
  const [sizeFilter, setSizeFilter] = useState<'ALL' | ShirtSize>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('distance');
  const [sortAsc, setSortAsc] = useState(true);

  const filteredAndSorted = useMemo(() => {
    const base =
      sizeFilter === 'ALL'
        ? rankedNeighbors
        : rankedNeighbors.filter((r) => r.shirtSize === sizeFilter);

    const copy = [...base];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'distance') cmp = a.distance - b.distance;
      else if (sortKey === 'heightCm') cmp = a.heightCm - b.heightCm;
      else if (sortKey === 'weightKg') cmp = a.weightKg - b.weightKg;
      else if (sortKey === 'shirtSize') cmp = a.shirtSize.localeCompare(b.shirtSize);
      else cmp = a.shopperId.localeCompare(b.shopperId);

      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [rankedNeighbors, sizeFilter, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const handleDownloadCsv = () => {
    const csv = toDistanceCsv(rankedNeighbors);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `train_distances_${query.heightCm}cm_${query.weightKg.toFixed(1)}kg.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const topThree = rankedNeighbors.slice(0, 3);

  return (
    <section id="distance-table" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            02. Complete Euclidean Distance Table
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            All 30 rows of <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">train.csv</code>{' '}
            measured from ({query.heightCm} cm, {query.weightKg.toFixed(1)} kg). Top {k} nearest rows cast the vote.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented filter control */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['ALL', 'M', 'L'] as const).map((filterVal) => (
              <button
                key={filterVal}
                type="button"
                onClick={() => setSizeFilter(filterVal)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sizeFilter === filterVal
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filterVal === 'ALL' ? 'All (30)' : `Size ${filterVal}`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download CSV
          </button>
        </div>
      </div>

      {/* Three nearest summary strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {topThree.map((row) => (
          <button
            key={row.shopperId}
            type="button"
            onClick={() => onSelectShopper(row.shopperId)}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
              selectedShopperId === row.shopperId
                ? 'bg-emerald-50/50 border-emerald-600'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Nearest #{row.rank}</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700">
                d = {row.distance.toFixed(2)}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="text-base font-semibold text-slate-900">
                {row.shopperId} · Size {row.shirtSize}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {row.heightCm} cm, {row.weightKg.toFixed(1)} kg
              </span>
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
              Δh = {row.deltaH}, Δw = {row.deltaW.toFixed(1)}
            </div>
          </button>
        ))}
      </div>

      {/* Full 30-Row Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('distance')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Rank <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('shopperId')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    ShopperID <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('heightCm')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    HeightCm <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('weightKg')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    WeightKg <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('shirtSize')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    ShirtSize <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">ΔHeight</th>
                <th className="py-3 px-4 whitespace-nowrap">ΔWeight</th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('distance')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Distance <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">Vote Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAndSorted.map((row) => {
                const inTopK = row.rank <= k;
                const isSelected = selectedShopperId === row.shopperId;

                return (
                  <tr
                    key={row.shopperId}
                    onClick={() => onSelectShopper(row.shopperId)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50/70'
                        : inTopK
                          ? 'bg-emerald-50/40 hover:bg-emerald-50/70'
                          : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">
                      #{row.rank}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {row.shopperId}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700">
                      {row.heightCm}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700">
                      {row.weightKg.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 font-medium">
                      <span className={row.shirtSize === 'M' ? 'text-sky-700' : 'text-amber-700'}>
                        {row.shirtSize === 'M' ? 'M' : 'L'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">
                      {row.deltaH > 0 ? `+${row.deltaH}` : row.deltaH}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">
                      {row.deltaW > 0 ? `+${row.deltaW.toFixed(1)}` : row.deltaW.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900">
                      {row.distance.toFixed(4)}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                      {inTopK ? (
                        <span className="font-medium text-emerald-700">
                          Top {k} neighbour
                        </span>
                      ) : (
                        <span className="text-slate-400">Outside top {k}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

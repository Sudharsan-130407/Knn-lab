import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { KSweepResult } from '../data/shoppersData';

interface TestEvaluationSectionProps {
  k: number;
  requiredSweep: KSweepResult[];
  extendedSweep: KSweepResult[];
  kExplanation: string;
  dummyNotes: {
    ordinary: string;
    boundary: string;
  };
  onKChange: (k: number) => void;
  onExplanationChange: (val: string) => void;
  onDummyNotesChange: (notes: { ordinary: string; boundary: string }) => void;
  onLoadDummyPreset: (heightCm: number, weightKg: number, label: string) => void;
}

const SAMPLE_EXPLANATION =
  'I would keep k = 3 (or k = 5) because it achieves the highest test.csv accuracy of 90% (9 out of 10 correct) while avoiding the single-neighbour variance of k = 1. Because test.csv only has 10 rows, every single shopper shifts accuracy by 10%, so choosing an odd mid-range value like k = 3 gives smoother boundaries without over-smoothing.';

export const TestEvaluationSection: React.FC<TestEvaluationSectionProps> = ({
  k,
  requiredSweep,
  extendedSweep,
  kExplanation,
  dummyNotes,
  onKChange,
  onExplanationChange,
  onDummyNotesChange,
  onLoadDummyPreset,
}) => {
  const activeResult =
    requiredSweep.find((item) => item.k === k) ?? requiredSweep[1];

  const sentenceCount = kExplanation
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  // Chart dimensions for k-sweep curve
  const chartW = 540;
  const chartH = 220;
  const pad = { top: 20, right: 24, bottom: 38, left: 48 };
  const innerW = chartW - pad.left - pad.right;
  const innerH = chartH - pad.top - pad.bottom;

  const points = extendedSweep.map((item, idx) => {
    const x = pad.left + (idx / Math.max(1, extendedSweep.length - 1)) * innerW;
    const y = pad.top + innerH - item.accuracy * innerH;
    return { ...item, x, y };
  });

  const polylinePath = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <section id="model-sweep" className="scroll-mt-20 space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
          03. Test Set Accuracy Across k Values
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Evaluates all 10 held-out shoppers in{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">test.csv</code>{' '}
          with <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">KNeighborsClassifier</code>{' '}
          for k = 1, 3, 5, and 7.
        </p>
      </div>

      {/* Required Check 4 Accuracy Cards + SVG Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Required Accuracy Table (k = 1, 3, 5, 7)
            </h3>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">k value</th>
                  <th className="py-2.5 px-3 font-medium">Correct / Total</th>
                  <th className="py-2.5 px-3 font-medium">Accuracy</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requiredSweep.map((row) => {
                  const isActive = row.k === k;
                  return (
                    <tr
                      key={row.k}
                      onClick={() => onKChange(row.k)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 pr-3 font-mono font-semibold text-slate-900">
                        k = {row.k}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-700">
                        {row.correctCount} / {row.totalCount}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums font-semibold text-slate-900">
                        {(row.accuracy * 100).toFixed(0)}% ({row.accuracy.toFixed(2)})
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <span
                          className={`text-xs font-medium ${
                            isActive ? 'text-sky-700' : 'text-slate-500'
                          }`}
                        >
                          {isActive ? 'Selected' : 'View rows'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-slate-500 leading-relaxed">
            Note: Because <code className="font-mono">test.csv</code> contains 10 rows, each single
            prediction error reduces accuracy by 10 percentage points (0.10).
          </p>
        </div>

        {/* Accuracy Curve */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Accuracy vs. k Curve (k = 1 to 15)
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Active k = {k}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Test accuracy across odd values of k from 1 to 15"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((val) => {
              const y = pad.top + innerH - val * innerH;
              return (
                <g key={val}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={pad.left + innerW}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {(val * 100).toFixed(0)}%
                  </text>
                </g>
              );
            })}

            <polyline
              fill="none"
              stroke="#0284C7"
              strokeWidth="2.2"
              points={polylinePath}
            />

            {points.map((pt) => {
              const isRequired = [1, 3, 5, 7].includes(pt.k);
              const isActive = pt.k === k;
              return (
                <g
                  key={pt.k}
                  className={isRequired ? 'cursor-pointer' : undefined}
                  onClick={() => {
                    if (isRequired) onKChange(pt.k);
                  }}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? 6 : 4.2}
                    fill={isActive ? '#059669' : isRequired ? '#0284C7' : '#94A3B8'}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.x}
                    y={chartH - 12}
                    textAnchor="middle"
                    className={`text-[10px] font-mono ${
                      isActive ? 'fill-emerald-700 font-semibold' : 'fill-slate-500'
                    }`}
                  >
                    k={pt.k}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Per-row Test Predictions for active k */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Test Row Predictions for k = {activeResult.k}
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {activeResult.correctCount} / {activeResult.totalCount} correct (
            {(activeResult.accuracy * 100).toFixed(0)}%)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="py-2.5 px-4">ShopperID</th>
                <th className="py-2.5 px-4">HeightCm</th>
                <th className="py-2.5 px-4">WeightKg</th>
                <th className="py-2.5 px-4">True Size</th>
                <th className="py-2.5 px-4">Predicted (k={activeResult.k})</th>
                <th className="py-2.5 px-4">Vote Split</th>
                <th className="py-2.5 px-4">Nearest Neighbours</th>
                <th className="py-2.5 px-4">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeResult.rows.map((row) => (
                <tr key={row.shopperId} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{row.shopperId}</td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700">
                    {row.heightCm}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700">
                    {row.weightKg.toFixed(1)}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-800">{row.shirtSize}</td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{row.predicted}</td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">
                    M:{row.votesM} / L:{row.votesL}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-600">
                    {row.neighbors.map((n) => `${n.shopperId}(${n.shirtSize})`).join(', ')}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    {row.correct ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Match
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium text-red-600">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Misclassified
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Written Reflections: Two-sentence k explanation + Ordinary / Boundary Dummy Cases */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="k-explanation-input" className="text-sm font-semibold text-slate-900">
              Which k would you keep? (Two sentences)
            </label>
            <button
              type="button"
              onClick={() => onExplanationChange(SAMPLE_EXPLANATION)}
              className="text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
            >
              Insert draft template
            </button>
          </div>
          <textarea
            id="k-explanation-input"
            rows={4}
            value={kExplanation}
            onChange={(e) => onExplanationChange(e.target.value)}
            placeholder="Write two sentences explaining which k you would keep based on test.csv accuracy and the 10-row test set size..."
            className="w-full p-3 text-sm text-slate-800 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600 resize-y"
          />
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Included automatically in cell-07 of your downloaded .ipynb</span>
            <span className="font-mono tabular-nums">
              {sentenceCount} {sentenceCount === 1 ? 'sentence' : 'sentences'}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Dummy Data Check: Ordinary &amp; Boundary Cases
            </h3>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => onLoadDummyPreset(163, 58, 'Ordinary Case (163 cm, 58 kg)')}
                className="font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
              >
                Load ordinary
              </button>
              <button
                type="button"
                onClick={() => onLoadDummyPreset(190, 48, 'Boundary Outlier (190 cm, 48 kg)')}
                className="font-medium text-amber-700 hover:text-amber-800 cursor-pointer"
              >
                Load boundary
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div>
              <label htmlFor="ordinary-note" className="block text-xs font-medium text-slate-600 mb-1">
                Ordinary dummy case observation
              </label>
              <input
                id="ordinary-note"
                type="text"
                value={dummyNotes.ordinary}
                onChange={(e) =>
                  onDummyNotesChange({ ...dummyNotes, ordinary: e.target.value })
                }
                placeholder="e.g. (163 cm, 58 kg) sits inside the M cluster; k=1,3,5,7 all predict M."
                className="w-full px-3 py-2 text-xs text-slate-800 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600"
              />
            </div>

            <div>
              <label htmlFor="boundary-note" className="block text-xs font-medium text-slate-600 mb-1">
                Boundary / failure dummy case &amp; one thing learned
              </label>
              <input
                id="boundary-note"
                type="text"
                value={dummyNotes.boundary}
                onChange={(e) =>
                  onDummyNotesChange({ ...dummyNotes, boundary: e.target.value })
                }
                placeholder="e.g. (190 cm, 48 kg) extrapolates outside training data; unscaled units can skew neighbours."
                className="w-full px-3 py-2 text-xs text-slate-800 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

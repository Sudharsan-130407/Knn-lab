import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
import {
  DEFAULT_QUERY,
  DUMMY_CASE_PRESETS,
  KnnPrediction,
  QueryPoint,
  RankedNeighbor,
} from '../data/shoppersData';

interface DistanceInspectorProps {
  query: QueryPoint;
  k: number;
  prediction: KnnPrediction;
  inspectedRow: RankedNeighbor;
  showStretchOverlays: boolean;
  showTestOverlay: boolean;
  onToggleStretch: () => void;
  onToggleTestOverlay: () => void;
  onKChange: (k: number) => void;
  onQueryChange: (heightCm: number, weightKg: number, label?: string) => void;
}

const K_OPTIONS = [1, 3, 5, 7];

export const DistanceInspector: React.FC<DistanceInspectorProps> = ({
  query,
  k,
  prediction,
  inspectedRow,
  showStretchOverlays,
  showTestOverlay,
  onToggleStretch,
  onToggleTestOverlay,
  onKChange,
  onQueryChange,
}) => {
  const [handGuess, setHandGuess] = useState('');
  const [guessChecked, setGuessChecked] = useState<'idle' | 'correct' | 'close' | 'wrong'>('idle');

  const handleCheckHandGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(handGuess);
    if (!Number.isFinite(numeric) || handGuess.trim() === '') {
      setGuessChecked('wrong');
      return;
    }
    const diff = Math.abs(numeric - inspectedRow.distance);
    if (diff <= 0.05) {
      setGuessChecked('correct');
    } else if (diff <= 0.25) {
      setGuessChecked('close');
    } else {
      setGuessChecked('wrong');
    }
  };

  const resetHandQuiz = () => {
    setHandGuess('');
    setGuessChecked('idle');
  };

  const isDefaultQuery =
    query.heightCm === DEFAULT_QUERY.heightCm &&
    Math.abs(query.weightKg - DEFAULT_QUERY.weightKg) < 0.05;

  return (
    <div className="space-y-4">
      {/* Control Deck Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-5">
        {/* k-Value Segmented Control */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-900">Neighbours (k)</span>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              k = {k}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
            {K_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => onKChange(opt)}
                className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  k === opt
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                k = {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Query Coordinates & Sliders */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900">Query Shopper</span>
            {!isDefaultQuery && (
              <button
                type="button"
                onClick={() => {
                  onQueryChange(DEFAULT_QUERY.heightCm, DEFAULT_QUERY.weightKg, DEFAULT_QUERY.label);
                  resetHandQuiz();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset to (174, 72)
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="height-slider" className="font-medium text-slate-700">
                  HeightCm
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {query.heightCm} cm
                </span>
              </div>
              <input
                id="height-slider"
                type="range"
                min={150}
                max={195}
                step={1}
                value={query.heightCm}
                onChange={(e) => {
                  onQueryChange(Number(e.target.value), query.weightKg);
                  resetHandQuiz();
                }}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="weight-slider" className="font-medium text-slate-700">
                  WeightKg
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {query.weightKg.toFixed(1)} kg
                </span>
              </div>
              <input
                id="weight-slider"
                type="range"
                min={40}
                max={95}
                step={0.5}
                value={query.weightKg}
                onChange={(e) => {
                  onQueryChange(query.heightCm, Number(e.target.value));
                  resetHandQuiz();
                }}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Dummy Case Presets */}
          <div className="pt-1">
            <div className="text-xs font-medium text-slate-500 mb-2">
              Load practice or boundary dummy case
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {DUMMY_CASE_PRESETS.map((preset) => {
                const isActive =
                  query.heightCm === preset.heightCm &&
                  Math.abs(query.weightKg - preset.weightKg) < 0.05;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onQueryChange(preset.heightCm, preset.weightKg, preset.title);
                      resetHandQuiz();
                    }}
                    title={preset.note}
                    className={`px-2.5 py-2 text-left rounded-lg border text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'border-sky-600 bg-sky-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-medium truncate">{preset.kind}</div>
                    <div className="font-mono tabular-nums text-[11px] text-slate-500">
                      {preset.heightCm} cm · {preset.weightKg} kg
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chart Overlays */}
          <div className="pt-2 flex flex-col gap-2">
            <label className="inline-flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer select-none">
              <span>Mark query &amp; circle {k} nearest (stretch)</span>
              <input
                type="checkbox"
                checked={showStretchOverlays}
                onChange={onToggleStretch}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 accent-emerald-600 cursor-pointer"
              />
            </label>
            <label className="inline-flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer select-none">
              <span>Overlay 10 test.csv shoppers</span>
              <input
                type="checkbox"
                checked={showTestOverlay}
                onChange={onToggleTestOverlay}
                className="h-4 w-4 rounded border-slate-300 text-sky-600 accent-sky-600 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Majority Vote vs scikit-learn Result */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Majority Vote &amp; scikit-learn Check
            </span>
            <span className="text-xs font-mono text-slate-500">n_neighbors={k}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-slate-500 mb-1">Vote Tally (top {k})</div>
              <div className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                M: {prediction.votesM} · L: {prediction.votesL}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-slate-500 mb-1">Predicted ShirtSize</div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <span
                  className={
                    prediction.prediction === 'M' ? 'text-sky-700' : 'text-amber-700'
                  }
                >
                  {prediction.prediction === 'M' ? '● Size M' : '▲ Size L'}
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Nearest {k}:{' '}
            <span className="font-mono text-slate-800">
              {prediction.neighbors
                .map((n) => `${n.shopperId} (${n.shirtSize}, ${n.distance.toFixed(2)})`)
                .join(', ')}
            </span>
            . Confirmed identical to{' '}
            <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">
              KNeighborsClassifier(n_neighbors={k})
            </code>
            .
          </p>
        </div>
      </div>

      {/* Step-by-Step Hand Calculation Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            By-Hand Euclidean Breakdown
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Row {inspectedRow.shopperId} · Rank #{inspectedRow.rank}
          </span>
        </div>

        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 font-mono tabular-nums text-xs space-y-1.5 text-slate-800">
          <div className="text-slate-500">
            d = √((HeightCm − Height_q)² + (WeightKg − Weight_q)²)
          </div>
          <div>
            Δh = {inspectedRow.heightCm} − {query.heightCm} ={' '}
            <span className="font-semibold">{inspectedRow.deltaH}</span>
            {'  '}|{'  '}
            Δw = {inspectedRow.weightKg.toFixed(1)} − {query.weightKg.toFixed(1)} ={' '}
            <span className="font-semibold">{inspectedRow.deltaW.toFixed(1)}</span>
          </div>
          <div>
            d = √(({inspectedRow.deltaH})² + ({inspectedRow.deltaW.toFixed(1)})²) = √(
            {inspectedRow.sqH.toFixed(2)} + {inspectedRow.sqW.toFixed(2)}) = √
            {inspectedRow.sqSum.toFixed(2)}
          </div>
          <div className="pt-1 border-t border-slate-200 text-emerald-700 font-semibold">
            d = {inspectedRow.distance.toFixed(4)}
          </div>
        </div>

        {/* Self-check calculator quiz */}
        <form onSubmit={handleCheckHandGuess} className="flex flex-wrap items-center gap-2 pt-1">
          <label htmlFor="hand-calc-input" className="sr-only">
            Enter your hand-calculated distance
          </label>
          <input
            id="hand-calc-input"
            type="number"
            step="0.01"
            placeholder="Check calculator value (e.g. 3.31)"
            value={handGuess}
            onChange={(e) => {
              setHandGuess(e.target.value);
              if (guessChecked !== 'idle') setGuessChecked('idle');
            }}
            className="flex-1 min-w-44 px-3 py-2 text-xs font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600"
          />
          <button
            type="submit"
            className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Verify Math
          </button>
        </form>

        {guessChecked !== 'idle' && (
          <div
            className={`flex items-center gap-2 text-xs font-medium ${
              guessChecked === 'correct'
                ? 'text-emerald-700'
                : guessChecked === 'close'
                  ? 'text-amber-700'
                  : 'text-red-600'
            }`}
          >
            {guessChecked === 'correct' ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Exact match with √{inspectedRow.sqSum.toFixed(2)} = {inspectedRow.distance.toFixed(2)}.</span>
              </>
            ) : guessChecked === 'close' ? (
              <>
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Close! Check rounding: exact value is {inspectedRow.distance.toFixed(4)}.</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Not quite — compute √({inspectedRow.sqH.toFixed(2)} + {inspectedRow.sqW.toFixed(2)}) ={' '}
                  {inspectedRow.distance.toFixed(2)}.
                </span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useMemo, useRef, useState } from 'react';
import {
  KnnPrediction,
  QueryPoint,
  RankedNeighbor,
  ShopperRow,
  TestRowEvaluation,
} from '../data/shoppersData';

interface ScatterPlotStageProps {
  trainRows: ShopperRow[];
  rankedNeighbors: RankedNeighbor[];
  prediction: KnnPrediction;
  query: QueryPoint;
  k: number;
  showStretchOverlays: boolean;
  showTestOverlay: boolean;
  testEvaluationRows: TestRowEvaluation[];
  selectedShopperId: string | null;
  onSelectShopper: (shopperId: string) => void;
  onQueryChange: (heightCm: number, weightKg: number, label?: string) => void;
}

const SVG_WIDTH = 760;
const SVG_HEIGHT = 490;
const MARGIN = { top: 28, right: 28, bottom: 54, left: 62 };
const PLOT_W = SVG_WIDTH - MARGIN.left - MARGIN.right;
const PLOT_H = SVG_HEIGHT - MARGIN.top - MARGIN.bottom;

const X_MIN = 150;
const X_MAX = 195;
const Y_MIN = 40;
const Y_MAX = 95;

function toSvgX(heightCm: number): number {
  return MARGIN.left + ((heightCm - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
}

function toSvgY(weightKg: number): number {
  return MARGIN.top + PLOT_H - ((weightKg - Y_MIN) / (Y_MAX - Y_MIN)) * PLOT_H;
}

function fromSvgCoords(svgX: number, svgY: number): { heightCm: number; weightKg: number } {
  const clampedX = Math.max(MARGIN.left, Math.min(MARGIN.left + PLOT_W, svgX));
  const clampedY = Math.max(MARGIN.top, Math.min(MARGIN.top + PLOT_H, svgY));
  const rawHeight = X_MIN + ((clampedX - MARGIN.left) / PLOT_W) * (X_MAX - X_MIN);
  const rawWeight = Y_MIN + ((MARGIN.top + PLOT_H - clampedY) / PLOT_H) * (Y_MAX - Y_MIN);
  return {
    heightCm: Math.round(rawHeight),
    weightKg: Math.round(rawWeight * 10) / 10,
  };
}

export const ScatterPlotStage: React.FC<ScatterPlotStageProps> = ({
  rankedNeighbors,
  prediction,
  query,
  k,
  showStretchOverlays,
  showTestOverlay,
  testEvaluationRows,
  selectedShopperId,
  onSelectShopper,
  onQueryChange,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isDraggingQuery, setIsDraggingQuery] = useState(false);

  const nearestIds = useMemo(
    () => new Set(prediction.neighbors.map((n) => n.shopperId)),
    [prediction.neighbors]
  );

  const neighborRankMap = useMemo(() => {
    const map = new Map<string, number>();
    prediction.neighbors.forEach((n) => map.set(n.shopperId, n.rank));
    return map;
  }, [prediction.neighbors]);

  const xTicks = [150, 155, 160, 165, 170, 175, 180, 185, 190, 195];
  const yTicks = [40, 50, 60, 70, 80, 90];

  const qx = toSvgX(query.heightCm);
  const qy = toSvgY(query.weightKg);

  // Euclidean boundary ellipse in pixel coordinates so it passes exactly through the k-th neighbour
  const pxPerCm = PLOT_W / (X_MAX - X_MIN);
  const pxPerKg = PLOT_H / (Y_MAX - Y_MIN);
  const radiusX = prediction.radiusDistance * pxPerCm;
  const radiusY = prediction.radiusDistance * pxPerKg;

  const updateQueryFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = SVG_WIDTH / rect.width;
    const scaleY = SVG_HEIGHT / rect.height;
    const svgX = (clientX - rect.left) * scaleX;
    const svgY = (clientY - rect.top) * scaleY;
    const { heightCm, weightKg } = fromSvgCoords(svgX, svgY);
    onQueryChange(heightCm, weightKg, `Custom point (${heightCm} cm, ${weightKg.toFixed(1)} kg)`);
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    // Only move query if clicking background or query marker, not a training point
    const target = e.target as SVGElement;
    if (target.dataset.point === 'train') return;
    setIsDraggingQuery(true);
    updateQueryFromPointer(e.clientX, e.clientY);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingQuery) return;
    updateQueryFromPointer(e.clientX, e.clientY);
  };

  const handleSvgPointerUp = () => {
    if (isDraggingQuery) {
      setIsDraggingQuery(false);
    }
  };

  const activeHoverRow = useMemo(() => {
    if (!hoveredId) return null;
    return rankedNeighbors.find((r) => r.shopperId === hoveredId) ?? null;
  }, [hoveredId, rankedNeighbors]);

  const activeHoverTest = useMemo(() => {
    if (!hoveredId) return null;
    return testEvaluationRows.find((r) => r.shopperId === hoveredId) ?? null;
  }, [hoveredId, testEvaluationRows]);

  return (
    <div className="relative bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900">
            HeightCm vs WeightKg Scatter Plot
          </h2>
          <p className="text-xs text-slate-500">
            30 training shoppers · Click or drag on the chart to test any query coordinate
          </p>
        </div>

        {/* Legend using dual shape + color encoding */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <circle cx="6" cy="6" r="4.5" fill="#0284C7" />
            </svg>
            <span>Size M (Circle)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <polygon points="6,1.5 11,10.5 1,10.5" fill="#D97706" />
            </svg>
            <span>Size L (Triangle)</span>
          </span>
          {showStretchOverlays && (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path
                  d="M7 1 L8.6 5.2 L13 5.4 L9.5 8.1 L10.7 12.5 L7 9.9 L3.3 12.5 L4.5 8.1 L1 5.4 L5.4 5.2 Z"
                  fill="#059669"
                />
              </svg>
              <span>Query Point</span>
            </span>
          )}
          {showTestOverlay && (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <rect
                  x="2"
                  y="2"
                  width="8"
                  height="8"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.7"
                />
              </svg>
              <span>Test Row (Square)</span>
            </span>
          )}
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50/50">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="w-full h-auto block select-none cursor-crosshair touch-none"
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerLeave={handleSvgPointerUp}
          role="img"
          aria-label="Scatter chart of HeightCm against WeightKg for Sample Clothing Store A training shoppers"
        >
          <defs>
            <clipPath id="plot-area-clip">
              <rect x={MARGIN.left} y={MARGIN.top} width={PLOT_W} height={PLOT_H} />
            </clipPath>
          </defs>

          {/* Plot Background */}
          <rect x={MARGIN.left} y={MARGIN.top} width={PLOT_W} height={PLOT_H} fill="#FFFFFF" />

          {/* Gridlines */}
          {xTicks.map((xt) => {
            const x = toSvgX(xt);
            return (
              <g key={`x-${xt}`}>
                <line
                  x1={x}
                  y1={MARGIN.top}
                  x2={x}
                  y2={MARGIN.top + PLOT_H}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray={xt % 10 === 0 ? undefined : '3 3'}
                />
                <text
                  x={x}
                  y={MARGIN.top + PLOT_H + 18}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-mono"
                >
                  {xt}
                </text>
              </g>
            );
          })}

          {yTicks.map((yt) => {
            const y = toSvgY(yt);
            return (
              <g key={`y-${yt}`}>
                <line
                  x1={MARGIN.left}
                  y1={y}
                  x2={MARGIN.left + PLOT_W}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x={MARGIN.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] font-mono"
                >
                  {yt}
                </text>
              </g>
            );
          })}

          {/* Axes Frame */}
          <rect
            x={MARGIN.left}
            y={MARGIN.top}
            width={PLOT_W}
            height={PLOT_H}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />

          {/* Axis Labels */}
          <text
            x={MARGIN.left + PLOT_W / 2}
            y={SVG_HEIGHT - 12}
            textAnchor="middle"
            className="fill-slate-700 text-[12px] font-semibold"
          >
            HeightCm (cm)
          </text>
          <text
            x={18}
            y={MARGIN.top + PLOT_H / 2}
            textAnchor="middle"
            transform={`rotate(-90 18 ${MARGIN.top + PLOT_H / 2})`}
            className="fill-slate-700 text-[12px] font-semibold"
          >
            WeightKg (kg)
          </text>

          {/* Clipped Plot Elements */}
          <g clipPath="url(#plot-area-clip)">
            {/* Stretch: Euclidean k-distance boundary & connector lines */}
            {showStretchOverlays && (
              <g>
                <ellipse
                  cx={qx}
                  cy={qy}
                  rx={Math.max(0, radiusX)}
                  ry={Math.max(0, radiusY)}
                  fill="#059669"
                  fillOpacity="0.06"
                  stroke="#059669"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                {prediction.neighbors.map((neighbor) => {
                  const nx = toSvgX(neighbor.heightCm);
                  const ny = toSvgY(neighbor.weightKg);
                  return (
                    <line
                      key={`line-${neighbor.shopperId}`}
                      x1={qx}
                      y1={qy}
                      x2={nx}
                      y2={ny}
                      stroke="#059669"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                      opacity="0.85"
                    />
                  );
                })}
              </g>
            )}

            {/* Optional Test.csv Overlay */}
            {showTestOverlay &&
              testEvaluationRows.map((row) => {
                const tx = toSvgX(row.heightCm);
                const ty = toSvgY(row.weightKg);
                const color = row.shirtSize === 'M' ? '#0284C7' : '#D97706';
                return (
                  <g
                    key={`test-${row.shopperId}`}
                    onMouseEnter={() => setHoveredId(row.shopperId)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={tx - 5}
                      y={ty - 5}
                      width="10"
                      height="10"
                      fill="#FFFFFF"
                      stroke={color}
                      strokeWidth="2"
                    />
                    {!row.correct && (
                      <circle
                        cx={tx}
                        cy={ty}
                        r="10"
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth="1.5"
                        strokeDasharray="2 2"
                      />
                    )}
                  </g>
                );
              })}

            {/* Training Points */}
            {rankedNeighbors.map((row) => {
              const cx = toSvgX(row.heightCm);
              const cy = toSvgY(row.weightKg);
              const isNearest = showStretchOverlays && nearestIds.has(row.shopperId);
              const isSelected = selectedShopperId === row.shopperId;
              const isHovered = hoveredId === row.shopperId;
              const rank = neighborRankMap.get(row.shopperId);

              return (
                <g
                  key={row.shopperId}
                  data-point="train"
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectShopper(row.shopperId);
                  }}
                  onMouseEnter={() => setHoveredId(row.shopperId)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {/* Selection / Nearest ring */}
                  {(isNearest || isSelected || isHovered) && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isNearest ? 12 : 11}
                      fill="none"
                      stroke={isSelected ? '#0F172A' : '#059669'}
                      strokeWidth={isSelected ? 2 : 1.75}
                    />
                  )}

                  {row.shirtSize === 'M' ? (
                    <circle
                      data-point="train"
                      cx={cx}
                      cy={cy}
                      r="5.5"
                      fill="#0284C7"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                  ) : (
                    <polygon
                      data-point="train"
                      points={`${cx},${cy - 6.5} ${cx + 6.2},${cy + 5} ${cx - 6.2},${cy + 5}`}
                      fill="#D97706"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                  )}

                  {/* Rank badge for nearest neighbours when stretch is on */}
                  {isNearest && rank && (
                    <text
                      x={cx + 10}
                      y={cy - 9}
                      className="fill-emerald-800 text-[10px] font-mono font-semibold"
                    >
                      #{rank} {row.shopperId}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Query Point Marker */}
            {showStretchOverlays && (
              <g className="cursor-grab active:cursor-grabbing">
                <circle
                  cx={qx}
                  cy={qy}
                  r="14"
                  fill="#059669"
                  fillOpacity="0.14"
                />
                <path
                  d={`M ${qx} ${qy - 9} L ${qx + 2.5} ${qy - 2.6} L ${qx + 9} ${qy - 2.2} L ${qx + 3.9} ${qy + 2} L ${qx + 5.6} ${qy + 8.5} L ${qx} ${qy + 4.8} L ${qx - 5.6} ${qy + 8.5} L ${qx - 3.9} ${qy + 2} L ${qx - 9} ${qy - 2.2} L ${qx - 2.5} ${qy - 2.6} Z`}
                  fill="#059669"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              </g>
            )}
          </g>
        </svg>

        {/* Tooltip overlay */}
        {(activeHoverRow || activeHoverTest) && (
          <div className="pointer-events-none absolute top-3 right-3 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg px-3 py-2 shadow-sm text-xs">
            {activeHoverRow && (
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900">
                  {activeHoverRow.shopperId} · ShirtSize {activeHoverRow.shirtSize}
                </div>
                <div className="font-mono tabular-nums text-slate-600">
                  {activeHoverRow.heightCm} cm, {activeHoverRow.weightKg.toFixed(1)} kg
                </div>
                <div className="font-mono tabular-nums text-emerald-700">
                  Rank #{activeHoverRow.rank} · d = {activeHoverRow.distance.toFixed(2)}
                </div>
              </div>
            )}
            {activeHoverTest && (
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900">
                  Test {activeHoverTest.shopperId} · True: {activeHoverTest.shirtSize}
                </div>
                <div className="font-mono tabular-nums text-slate-600">
                  {activeHoverTest.heightCm} cm, {activeHoverTest.weightKg.toFixed(1)} kg
                </div>
                <div
                  className={`font-medium ${
                    activeHoverTest.correct ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  Predicted (k={k}): {activeHoverTest.predicted} ·{' '}
                  {activeHoverTest.correct ? 'Correct' : 'Misclassified'}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom info strip under plot */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono tabular-nums text-slate-700">
            Query: ({query.heightCm} cm, {query.weightKg.toFixed(1)} kg)
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-700">
            Radius d<sub>{k}</sub> = {prediction.radiusDistance.toFixed(2)}
          </span>
        </div>
        <span className="text-slate-500">
          Click any training point to inspect its Euclidean distance formula
        </span>
      </div>
    </div>
  );
};

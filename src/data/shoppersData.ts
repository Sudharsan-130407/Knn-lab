export type ShirtSize = 'M' | 'L';

export interface ShopperRow {
  shopperId: string;
  heightCm: number;
  weightKg: number;
  shirtSize: ShirtSize;
}

export interface QueryPoint {
  heightCm: number;
  weightKg: number;
  label: string;
}

export interface RankedNeighbor extends ShopperRow {
  deltaH: number;
  deltaW: number;
  sqH: number;
  sqW: number;
  sqSum: number;
  distance: number;
  rank: number;
  originalIndex: number;
}

export interface KnnPrediction {
  prediction: ShirtSize;
  votesM: number;
  votesL: number;
  neighbors: RankedNeighbor[];
  radiusDistance: number;
  isTie: boolean;
}

export interface TestRowEvaluation extends ShopperRow {
  predicted: ShirtSize;
  correct: boolean;
  votesM: number;
  votesL: number;
  neighbors: RankedNeighbor[];
}

export interface KSweepResult {
  k: number;
  correctCount: number;
  totalCount: number;
  accuracy: number;
  rows: TestRowEvaluation[];
}

export interface DummyCasePreset {
  id: string;
  title: string;
  kind: 'Assignment Target' | 'Ordinary Case' | 'Boundary Case' | 'Failure / Extrapolation';
  heightCm: number;
  weightKg: number;
  note: string;
}

export const DEFAULT_QUERY: QueryPoint = {
  heightCm: 174,
  weightKg: 72,
  label: 'New example (174 cm, 72 kg)',
};

export const DUMMY_CASE_PRESETS: DummyCasePreset[] = [
  {
    id: 'assignment',
    title: 'Assignment Target',
    kind: 'Assignment Target',
    heightCm: 174,
    weightKg: 72,
    note: 'Required check 2 & 3 target shopper from Sample Clothing Store A.',
  },
  {
    id: 'ordinary',
    title: 'Clear Medium Shopper',
    kind: 'Ordinary Case',
    heightCm: 163,
    weightKg: 58,
    note: 'Ordinary case deep inside the M cluster; all k values agree unanimously.',
  },
  {
    id: 'boundary',
    title: 'Borderline Overlap',
    kind: 'Boundary Case',
    heightCm: 175,
    weightKg: 71,
    note: 'Sits right along the M/L decision boundary where changing k flips the vote.',
  },
  {
    id: 'failure',
    title: 'Tall & Very Light Outlier',
    kind: 'Failure / Extrapolation',
    heightCm: 190,
    weightKg: 48,
    note: 'Boundary/failure case outside the training distribution; raw cm vs kg scale skews neighbours.',
  },
];

export const TRAIN_DATA_FALLBACK: ShopperRow[] = [
  { shopperId: 'S01', heightCm: 176, weightKg: 63.6, shirtSize: 'M' },
  { shopperId: 'S03', heightCm: 155, weightKg: 64.0, shirtSize: 'M' },
  { shopperId: 'S04', heightCm: 171, weightKg: 81.5, shirtSize: 'L' },
  { shopperId: 'S06', heightCm: 179, weightKg: 80.1, shirtSize: 'L' },
  { shopperId: 'S07', heightCm: 161, weightKg: 67.5, shirtSize: 'M' },
  { shopperId: 'S09', heightCm: 172, weightKg: 68.4, shirtSize: 'M' },
  { shopperId: 'S10', heightCm: 179, weightKg: 66.8, shirtSize: 'L' },
  { shopperId: 'S11', heightCm: 160, weightKg: 68.9, shirtSize: 'M' },
  { shopperId: 'S13', heightCm: 164, weightKg: 56.1, shirtSize: 'M' },
  { shopperId: 'S14', heightCm: 185, weightKg: 86.1, shirtSize: 'L' },
  { shopperId: 'S15', heightCm: 167, weightKg: 63.0, shirtSize: 'M' },
  { shopperId: 'S16', heightCm: 172, weightKg: 78.5, shirtSize: 'L' },
  { shopperId: 'S17', heightCm: 175, weightKg: 56.6, shirtSize: 'M' },
  { shopperId: 'S19', heightCm: 165, weightKg: 50.4, shirtSize: 'M' },
  { shopperId: 'S20', heightCm: 177, weightKg: 76.0, shirtSize: 'L' },
  { shopperId: 'S21', heightCm: 165, weightKg: 60.2, shirtSize: 'M' },
  { shopperId: 'S23', heightCm: 177, weightKg: 60.8, shirtSize: 'M' },
  { shopperId: 'S24', heightCm: 189, weightKg: 90.2, shirtSize: 'L' },
  { shopperId: 'S25', heightCm: 168, weightKg: 54.8, shirtSize: 'M' },
  { shopperId: 'S26', heightCm: 167, weightKg: 69.3, shirtSize: 'L' },
  { shopperId: 'S27', heightCm: 165, weightKg: 64.1, shirtSize: 'M' },
  { shopperId: 'S28', heightCm: 175, weightKg: 76.4, shirtSize: 'L' },
  { shopperId: 'S30', heightCm: 173, weightKg: 84.1, shirtSize: 'L' },
  { shopperId: 'S32', heightCm: 181, weightKg: 74.3, shirtSize: 'L' },
  { shopperId: 'S33', heightCm: 167, weightKg: 75.3, shirtSize: 'M' },
  { shopperId: 'S34', heightCm: 180, weightKg: 73.7, shirtSize: 'L' },
  { shopperId: 'S36', heightCm: 173, weightKg: 89.5, shirtSize: 'L' },
  { shopperId: 'S38', heightCm: 175, weightKg: 81.8, shirtSize: 'L' },
  { shopperId: 'S39', heightCm: 168, weightKg: 63.5, shirtSize: 'M' },
  { shopperId: 'S40', heightCm: 177, weightKg: 70.3, shirtSize: 'L' },
];

export const TEST_DATA_FALLBACK: ShopperRow[] = [
  { shopperId: 'S02', heightCm: 181, weightKg: 79.5, shirtSize: 'L' },
  { shopperId: 'S05', heightCm: 164, weightKg: 70.6, shirtSize: 'M' },
  { shopperId: 'S08', heightCm: 179, weightKg: 84.3, shirtSize: 'L' },
  { shopperId: 'S12', heightCm: 186, weightKg: 89.1, shirtSize: 'L' },
  { shopperId: 'S18', heightCm: 177, weightKg: 79.0, shirtSize: 'L' },
  { shopperId: 'S22', heightCm: 180, weightKg: 73.0, shirtSize: 'L' },
  { shopperId: 'S29', heightCm: 183, weightKg: 64.9, shirtSize: 'M' },
  { shopperId: 'S31', heightCm: 161, weightKg: 45.9, shirtSize: 'M' },
  { shopperId: 'S35', heightCm: 177, weightKg: 47.8, shirtSize: 'M' },
  { shopperId: 'S37', heightCm: 176, weightKg: 60.7, shirtSize: 'M' },
];

export function parseShoppersCsv(csvText: string): ShopperRow[] {
  const lines = csvText
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length <= 1) return [];

  return lines.slice(1).map((line) => {
    const [shopperId, heightStr, weightStr, sizeStr] = line.split(',').map((part) => part.trim());
    return {
      shopperId,
      heightCm: Number(heightStr),
      weightKg: Number(weightStr),
      shirtSize: sizeStr === 'L' ? 'L' : 'M',
    };
  });
}

export function rankNeighbors(
  trainRows: ShopperRow[],
  query: { heightCm: number; weightKg: number }
): RankedNeighbor[] {
  const computed = trainRows.map((row, idx) => {
    const deltaH = row.heightCm - query.heightCm;
    const deltaW = row.weightKg - query.weightKg;
    const sqH = deltaH * deltaH;
    const sqW = deltaW * deltaW;
    const sqSum = sqH + sqW;
    const distance = Math.sqrt(sqSum);

    return {
      ...row,
      deltaH,
      deltaW,
      sqH,
      sqW,
      sqSum,
      distance,
      rank: 0,
      originalIndex: idx,
    };
  });

  computed.sort((a, b) => {
    if (Math.abs(a.distance - b.distance) > 1e-12) {
      return a.distance - b.distance;
    }
    return a.originalIndex - b.originalIndex;
  });

  return computed.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

export function predictKnn(
  trainRows: ShopperRow[],
  query: { heightCm: number; weightKg: number },
  k: number
): KnnPrediction {
  const ranked = rankNeighbors(trainRows, query);
  const clampedK = Math.max(1, Math.min(k, ranked.length));
  const neighbors = ranked.slice(0, clampedK);

  let votesM = 0;
  let votesL = 0;
  for (const neighbor of neighbors) {
    if (neighbor.shirtSize === 'M') {
      votesM += 1;
    } else {
      votesL += 1;
    }
  }

  // Matches scikit-learn alphabetical class order ('L' < 'M') on ties
  const prediction: ShirtSize = votesL >= votesM ? 'L' : 'M';
  const radiusDistance = neighbors[neighbors.length - 1]?.distance ?? 0;

  return {
    prediction,
    votesM,
    votesL,
    neighbors,
    radiusDistance,
    isTie: votesM === votesL,
  };
}

export function evaluateTestSet(
  trainRows: ShopperRow[],
  testRows: ShopperRow[],
  k: number
): KSweepResult {
  const rows: TestRowEvaluation[] = testRows.map((testRow) => {
    const result = predictKnn(trainRows, testRow, k);
    return {
      ...testRow,
      predicted: result.prediction,
      correct: result.prediction === testRow.shirtSize,
      votesM: result.votesM,
      votesL: result.votesL,
      neighbors: result.neighbors,
    };
  });

  const correctCount = rows.filter((r) => r.correct).length;
  const totalCount = rows.length;
  const accuracy = totalCount > 0 ? correctCount / totalCount : 0;

  return {
    k,
    correctCount,
    totalCount,
    accuracy,
    rows,
  };
}

export function toDistanceCsv(rankedRows: RankedNeighbor[]): string {
  const header = 'Rank,ShopperID,HeightCm,WeightKg,ShirtSize,DeltaH,DeltaW,Distance';
  const body = rankedRows.map((r) =>
    [
      r.rank,
      r.shopperId,
      r.heightCm,
      r.weightKg.toFixed(1),
      r.shirtSize,
      r.deltaH.toFixed(1),
      r.deltaW.toFixed(1),
      r.distance.toFixed(4),
    ].join(',')
  );
  return [header, ...body].join('\n');
}

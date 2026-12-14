import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  DEFAULT_QUERY,
  evaluateTestSet,
  parseShoppersCsv,
  predictKnn,
  QueryPoint,
  rankNeighbors,
  ShopperRow,
  TEST_DATA_FALLBACK,
  TRAIN_DATA_FALLBACK,
} from './data/shoppersData';
import { ScatterPlotStage } from './components/ScatterPlotStage';
import { DistanceInspector } from './components/DistanceInspector';
import { DistanceTableSection } from './components/DistanceTableSection';
import { TestEvaluationSection } from './components/TestEvaluationSection';
import {
  ChecklistAndExportSection,
  ChecklistState,
} from './components/ChecklistAndExportSection';
import { buildIpynbJson } from './utils/notebookBuilder';

const STORAGE_KEYS = {
  kExplanation: 'knnlab_k_explanation_v1',
  dummyNotes: 'knnlab_dummy_notes_v1',
  checklist: 'knnlab_checklist_v1',
};

const REQUIRED_K_VALUES = [1, 3, 5, 7];
const EXTENDED_K_VALUES = [1, 3, 5, 7, 9, 11, 13, 15];

export default function App() {
  const [trainRows, setTrainRows] = useState<ShopperRow[]>(TRAIN_DATA_FALLBACK);
  const [testRows, setTestRows] = useState<ShopperRow[]>(TEST_DATA_FALLBACK);

  const [k, setK] = useState<number>(3);
  const [query, setQuery] = useState<QueryPoint>(DEFAULT_QUERY);
  const [showStretchOverlays, setShowStretchOverlays] = useState<boolean>(true);
  const [showTestOverlay, setShowTestOverlay] = useState<boolean>(false);
  const [selectedShopperId, setSelectedShopperId] = useState<string | null>(null);

  const [kExplanation, setKExplanation] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.kExplanation) ?? '';
    } catch {
      return '';
    }
  });

  const [dummyNotes, setDummyNotes] = useState<{ ordinary: string; boundary: string }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.dummyNotes);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return { ordinary: '', boundary: '' };
  });

  const [checklist, setChecklist] = useState<ChecklistState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.checklist);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {
      check1: false,
      check2: false,
      check3: false,
      check4: false,
      stretch: false,
    };
  });

  // Load workspace CSV files directly if available
  useEffect(() => {
    let active = true;
    async function loadWorkspaceCsvs() {
      try {
        const [trainRes, testRes] = await Promise.all([
          fetch('/assets/aistudio/train_444cca57.csv'),
          fetch('/assets/aistudio/test_3abb6134.csv'),
        ]);
        if (!active) return;
        if (trainRes.ok) {
          const parsedTrain = parseShoppersCsv(await trainRes.text());
          if (parsedTrain.length > 0) setTrainRows(parsedTrain);
        }
        if (testRes.ok) {
          const parsedTest = parseShoppersCsv(await testRes.text());
          if (parsedTest.length > 0) setTestRows(parsedTest);
        }
      } catch {
        // Fallback dataset remains active seamlessly
      }
    }
    loadWorkspaceCsvs();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.kExplanation, kExplanation);
    } catch {
      // ignore storage errors
    }
  }, [kExplanation]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dummyNotes, JSON.stringify(dummyNotes));
    } catch {
      // ignore storage errors
    }
  }, [dummyNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(checklist));
    } catch {
      // ignore storage errors
    }
  }, [checklist]);

  const rankedNeighbors = useMemo(
    () => rankNeighbors(trainRows, query),
    [trainRows, query]
  );

  const prediction = useMemo(
    () => predictKnn(trainRows, query, k),
    [trainRows, query, k]
  );

  const inspectedRow = useMemo(() => {
    if (selectedShopperId) {
      const found = rankedNeighbors.find((r) => r.shopperId === selectedShopperId);
      if (found) return found;
    }
    return rankedNeighbors[0];
  }, [rankedNeighbors, selectedShopperId]);

  const requiredSweep = useMemo(
    () => REQUIRED_K_VALUES.map((kVal) => evaluateTestSet(trainRows, testRows, kVal)),
    [trainRows, testRows]
  );

  const extendedSweep = useMemo(
    () => EXTENDED_K_VALUES.map((kVal) => evaluateTestSet(trainRows, testRows, kVal)),
    [trainRows, testRows]
  );

  const activeTestEval = useMemo(
    () => evaluateTestSet(trainRows, testRows, k),
    [trainRows, testRows, k]
  );

  const handleQueryChange = (heightCm: number, weightKg: number, label?: string) => {
    setQuery({
      heightCm,
      weightKg,
      label: label ?? `Custom (${heightCm} cm, ${weightKg.toFixed(1)} kg)`,
    });
  };

  const handleToggleCheck = (key: keyof ChecklistState) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDownloadNotebook = () => {
    const json = buildIpynbJson({
      kChoiceExplanation: kExplanation,
      includeStretch: showStretchOverlays,
      queryHeight: query.heightCm,
      queryWeight: query.weightKg,
    });
    const blob = new Blob([json], { type: 'application/x-ipynb+json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'knn-by-hand.ipynb';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#scatter-explorer"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            KNN Lab
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#scatter-explorer"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Scatter Explorer
            </a>
            <a
              href="#distance-table"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Distance Table
            </a>
            <a
              href="#model-sweep"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Model &amp; k-Sweep
            </a>
            <a
              href="#notebook-export"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Notebook Export
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadNotebook}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download .ipynb
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-14">
        {/* Hero / Intro */}
        <section id="scatter-explorer" className="scroll-mt-20 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-slate-200">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-medium text-slate-500">
                Sample Clothing Store A · 30 training rows · 10 test rows · Synthetic practice data
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                01. Nearest Neighbours by Hand and in Code
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Explore Euclidean distance on the{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                  train.csv
                </code>{' '}
                shopper scatter chart, verify majority voting against{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                  KNeighborsClassifier
                </code>
                , and export your completed Colab notebook.
              </p>
            </div>
          </div>

          {/* Two-Zone Educational Sandbox */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 xl:col-span-8">
              <ScatterPlotStage
                trainRows={trainRows}
                rankedNeighbors={rankedNeighbors}
                prediction={prediction}
                query={query}
                k={k}
                showStretchOverlays={showStretchOverlays}
                showTestOverlay={showTestOverlay}
                testEvaluationRows={activeTestEval.rows}
                selectedShopperId={inspectedRow.shopperId}
                onSelectShopper={setSelectedShopperId}
                onQueryChange={handleQueryChange}
              />
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <DistanceInspector
                query={query}
                k={k}
                prediction={prediction}
                inspectedRow={inspectedRow}
                showStretchOverlays={showStretchOverlays}
                showTestOverlay={showTestOverlay}
                onToggleStretch={() => setShowStretchOverlays((v) => !v)}
                onToggleTestOverlay={() => setShowTestOverlay((v) => !v)}
                onKChange={setK}
                onQueryChange={handleQueryChange}
              />
            </div>
          </div>
        </section>

        {/* Section 2: Full 30-row Euclidean Distance Table */}
        <DistanceTableSection
          rankedNeighbors={rankedNeighbors}
          query={query}
          k={k}
          selectedShopperId={inspectedRow.shopperId}
          onSelectShopper={setSelectedShopperId}
        />

        {/* Section 3: Test Evaluation & k Sweep */}
        <TestEvaluationSection
          k={k}
          requiredSweep={requiredSweep}
          extendedSweep={extendedSweep}
          kExplanation={kExplanation}
          dummyNotes={dummyNotes}
          onKChange={setK}
          onExplanationChange={setKExplanation}
          onDummyNotesChange={setDummyNotes}
          onLoadDummyPreset={(h, w, label) => {
            handleQueryChange(h, w, label);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {/* Section 4: Checklist & Notebook Export */}
        <ChecklistAndExportSection
          checklist={checklist}
          kExplanation={kExplanation}
          includeStretch={showStretchOverlays}
          queryHeight={query.heightCm}
          queryWeight={query.weightKg}
          onToggleCheck={handleToggleCheck}
          onDownloadNotebook={handleDownloadNotebook}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Sample Clothing Store A · Fictional practice dataset (CC0 1.0)</span>
          <span>Use only synthetic practice data when testing dummy cases</span>
        </div>
      </footer>
    </div>
  );
}

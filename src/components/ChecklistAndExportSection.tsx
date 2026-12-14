import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { getNotebookCellsCode } from '../utils/notebookBuilder';

export interface ChecklistState {
  check1: boolean;
  check2: boolean;
  check3: boolean;
  check4: boolean;
  stretch: boolean;
}

interface ChecklistAndExportSectionProps {
  checklist: ChecklistState;
  kExplanation: string;
  includeStretch: boolean;
  queryHeight: number;
  queryWeight: number;
  onToggleCheck: (key: keyof ChecklistState) => void;
  onDownloadNotebook: () => void;
}

const CHECKLIST_ITEMS: Array<{
  key: keyof ChecklistState;
  label: string;
  required: boolean;
}> = [
  {
    key: 'check1',
    label:
      'Plot the rows in train.csv as a scatter chart of HeightCm against WeightKg, coloured by ShirtSize, with labelled axes.',
    required: true,
  },
  {
    key: 'check2',
    label:
      'Compute the Euclidean distance from the new example (174 cm, 72 kg) to every training row and list the three nearest rows.',
    required: true,
  },
  {
    key: 'check3',
    label:
      "Predict the new example's size by majority vote of those three, then confirm it with KNeighborsClassifier(n_neighbors=3).",
    required: true,
  },
  {
    key: 'check4',
    label:
      'Report test.csv accuracy for k = 1, 3, 5 and 7 and explain in two sentences which k you would keep and why.',
    required: true,
  },
  {
    key: 'stretch',
    label:
      'Optional stretch: Mark the new example on your scatter chart and circle its three nearest neighbours.',
    required: false,
  },
];

type CellTabId = 'cell02' | 'cell03' | 'cell04' | 'cell05' | 'cell06' | 'cell07';

const CELL_TABS: Array<{ id: CellTabId; label: string }> = [
  { id: 'cell02', label: 'Load CSVs' },
  { id: 'cell03', label: 'Check 1: Scatter' },
  { id: 'cell04', label: 'Check 2: Distances' },
  { id: 'cell05', label: 'Check 3: Vote & sklearn' },
  { id: 'cell06', label: 'Check 4: k Sweep' },
  { id: 'cell07', label: 'Explanation' },
];

export const ChecklistAndExportSection: React.FC<ChecklistAndExportSectionProps> = ({
  checklist,
  kExplanation,
  includeStretch,
  queryHeight,
  queryWeight,
  onToggleCheck,
  onDownloadNotebook,
}) => {
  const [activeTab, setActiveTab] = useState<CellTabId>('cell03');
  const [copiedTab, setCopiedTab] = useState<CellTabId | null>(null);

  const cells = useMemo(
    () =>
      getNotebookCellsCode({
        kChoiceExplanation: kExplanation,
        includeStretch,
        queryHeight,
        queryWeight,
      }),
    [kExplanation, includeStretch, queryHeight, queryWeight]
  );

  const requiredCompleted =
    Number(checklist.check1) +
    Number(checklist.check2) +
    Number(checklist.check3) +
    Number(checklist.check4);

  const handleCopyCell = async () => {
    try {
      await navigator.clipboard.writeText(cells[activeTab]);
      setCopiedTab(activeTab);
      setTimeout(() => setCopiedTab(null), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS iframe fallback ignored gracefully
    }
  };

  return (
    <section id="notebook-export" className="scroll-mt-20 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            04. Pass Checklist &amp; Colab Notebook Export
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Verify all required checks from{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              PASS-CHECKLIST.md
            </code>{' '}
            and export a ready-to-run{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              knn-by-hand.ipynb
            </code>{' '}
            for Google Colab.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadNotebook}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download Completed .ipynb
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Pass Checklist */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Required Pass Checklist</h3>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {requiredCompleted} / 4 required
              </span>
            </div>

            <ul className="divide-y divide-slate-100">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = checklist[item.key];
                return (
                  <li key={item.key} className="py-2.5 first:pt-1 last:pb-1">
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleCheck(item.key)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 accent-emerald-600 cursor-pointer shrink-0"
                      />
                      <span
                        className={`text-xs leading-relaxed ${
                          checked ? 'text-slate-500 line-through' : 'text-slate-700'
                        }`}
                      >
                        {item.label}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <div className="font-medium text-slate-700">Before sharing your Colab or Drive link:</div>
            <p>
              Upload <code className="font-mono">train.csv</code> and{' '}
              <code className="font-mono">test.csv</code>, run Runtime → Restart and run all, and
              verify &ldquo;Anyone with the link can view&rdquo; in a private browser window.
            </p>
          </div>
        </div>

        {/* Notebook Code Preview */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {CELL_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyCell}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedTab === activeTab ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy cell
                </>
              )}
            </button>
          </div>

          <pre className="p-4 text-xs font-mono text-slate-800 bg-white overflow-x-auto leading-relaxed flex-1">
            <code>{cells[activeTab]}</code>
          </pre>
        </div>
      </div>
    </section>
  );
};

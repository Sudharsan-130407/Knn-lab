export interface NotebookOptions {
  kChoiceExplanation: string;
  includeStretch: boolean;
  queryHeight: number;
  queryWeight: number;
}

function toSourceLines(code: string): string[] {
  const lines = code.split('\n');
  return lines.map((line, idx) => (idx < lines.length - 1 ? `${line}\n` : line));
}

export function getNotebookCellsCode(options: NotebookOptions) {
  const cell01 = `# Nearest neighbours, by hand and in code
Fictional shoppers from Sample Clothing Store A. Upload \`train.csv\` and \`test.csv\` in the Colab Files panel, then run the cells in order.`;

  const cell02 = `from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

for name in ('train.csv', 'test.csv'):
    if not Path(name).exists():
        print(name, 'was not found. In Colab use the Files panel > Upload; locally keep it beside this notebook.')

train = pd.read_csv('train.csv')
test = pd.read_csv('test.csv')
new_example = pd.DataFrame({'HeightCm': [${options.queryHeight}], 'WeightKg': [${options.queryWeight}]})
print('Training rows:', len(train), '| Test rows:', len(test))
print(train.head())`;

  const stretchCode = options.includeStretch
    ? `
# Optional stretch: mark the new example and circle its three nearest neighbours
nearest_3 = train.assign(
    Distance=((train['HeightCm'] - ${options.queryHeight}) ** 2 + (train['WeightKg'] - ${options.queryWeight}) ** 2) ** 0.5
).nsmallest(3, 'Distance')

plt.scatter(new_example['HeightCm'], new_example['WeightKg'], marker='*', s=220, color='#059669', label='New example (${options.queryHeight}, ${options.queryWeight})', zorder=5)
plt.scatter(nearest_3['HeightCm'], nearest_3['WeightKg'], s=260, facecolors='none', edgecolors='#059669', linewidths=1.8, label='3 nearest neighbours', zorder=4)
`
    : '';

  const cell03 = `# Required check 1: scatter chart of HeightCm against WeightKg, coloured by ShirtSize
plt.figure(figsize=(8, 5.5))
colors = {'M': '#0284C7', 'L': '#D97706'}

for size, group in train.groupby('ShirtSize'):
    plt.scatter(
        group['HeightCm'],
        group['WeightKg'],
        label=f'ShirtSize {size}',
        color=colors.get(size, '#475569'),
        s=70,
        alpha=0.9,
        edgecolors='white',
        linewidths=0.8,
    )
${stretchCode}
plt.title('Sample Clothing Store A — Training Shoppers by Shirt Size')
plt.xlabel('HeightCm (cm)')
plt.ylabel('WeightKg (kg)')
plt.grid(True, linestyle='--', alpha=0.3)
plt.legend()
plt.tight_layout()
plt.show()`;

  const cell04 = `# Required check 2: Euclidean distance from (${options.queryHeight}, ${options.queryWeight}) to every training row
train_with_dist = train.copy()
train_with_dist['Distance'] = (
    (train_with_dist['HeightCm'] - ${options.queryHeight}) ** 2
    + (train_with_dist['WeightKg'] - ${options.queryWeight}) ** 2
) ** 0.5

distance_table = train_with_dist.sort_values('Distance').reset_index(drop=True)
print('Full distance table (sorted nearest first):')
print(distance_table[['ShopperID', 'HeightCm', 'WeightKg', 'ShirtSize', 'Distance']].to_string(index=False))

three_nearest = distance_table.head(3)
print('\\nThree nearest rows:')
print(three_nearest[['ShopperID', 'HeightCm', 'WeightKg', 'ShirtSize', 'Distance']].to_string(index=False))`;

  const cell05 = `# Required check 3: majority vote of the three nearest rows, then scikit-learn confirmation
manual_vote = three_nearest['ShirtSize'].mode().iloc[0]

model_k3 = KNeighborsClassifier(n_neighbors=3)
model_k3.fit(train[['HeightCm', 'WeightKg']], train['ShirtSize'])
sklearn_pred = model_k3.predict(new_example)[0]

print('Vote counts among 3 nearest:', three_nearest['ShirtSize'].value_counts().to_dict())
print('Manual majority vote prediction:', manual_vote)
print('KNeighborsClassifier(n_neighbors=3) prediction:', sklearn_pred)
assert manual_vote == sklearn_pred, 'Predictions should match!'`;

  const cell06 = `# Required check 4: test.csv accuracy for k = 1, 3, 5 and 7
X_train = train[['HeightCm', 'WeightKg']]
y_train = train['ShirtSize']
X_test = test[['HeightCm', 'WeightKg']]
y_test = test['ShirtSize']

results = []
for k in [1, 3, 5, 7]:
    clf = KNeighborsClassifier(n_neighbors=k)
    clf.fit(X_train, y_train)
    preds = clf.predict(X_test)
    acc = accuracy_score(y_test, preds)
    results.append({'k': k, 'Correct': int((preds == y_test).sum()), 'Total': len(y_test), 'Accuracy': acc})

results_df = pd.DataFrame(results)
print(results_df.to_string(index=False))`;

  const explanationText =
    options.kChoiceExplanation.trim() ||
    'I would keep k = 3 (or k = 5) because it achieves the highest test accuracy of 0.90 (9 out of 10 test shoppers correct) while avoiding the noise sensitivity of k = 1. With only 10 rows in test.csv, each shopper accounts for 10% of the score, so an odd mid-sized k like 3 or 5 balances local accuracy without overfitting a single neighbour.';

  const cell07 = `## Which k would you keep?
${explanationText}`;

  return {
    cell01,
    cell02,
    cell03,
    cell04,
    cell05,
    cell06,
    cell07,
  };
}

export function buildIpynbJson(options: NotebookOptions): string {
  const cellsCode = getNotebookCellsCode(options);

  const notebook = {
    cells: [
      {
        cell_type: 'markdown',
        id: 'cell-01',
        metadata: {},
        source: toSourceLines(cellsCode.cell01),
      },
      {
        cell_type: 'code',
        id: 'cell-02',
        metadata: {},
        source: toSourceLines(cellsCode.cell02),
        execution_count: null,
        outputs: [],
      },
      {
        cell_type: 'code',
        id: 'cell-03',
        metadata: {},
        source: toSourceLines(cellsCode.cell03),
        execution_count: null,
        outputs: [],
      },
      {
        cell_type: 'code',
        id: 'cell-04',
        metadata: {},
        source: toSourceLines(cellsCode.cell04),
        execution_count: null,
        outputs: [],
      },
      {
        cell_type: 'code',
        id: 'cell-05',
        metadata: {},
        source: toSourceLines(cellsCode.cell05),
        execution_count: null,
        outputs: [],
      },
      {
        cell_type: 'code',
        id: 'cell-06',
        metadata: {},
        source: toSourceLines(cellsCode.cell06),
        execution_count: null,
        outputs: [],
      },
      {
        cell_type: 'markdown',
        id: 'cell-07',
        metadata: {},
        source: toSourceLines(cellsCode.cell07),
      },
    ],
    metadata: {
      kernelspec: {
        display_name: 'Python 3',
        language: 'python',
        name: 'python3',
      },
      language_info: {
        name: 'python',
      },
    },
    nbformat: 4,
    nbformat_minor: 5,
  };

  return JSON.stringify(notebook, null, 1);
}

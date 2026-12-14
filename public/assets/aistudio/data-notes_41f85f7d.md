# train.csv and test.csv: fictional practice data

Forty invented shoppers from Sample Clothing Store A, already split into 30 training rows and 10 test rows. Nobody real is described.

| Column | Meaning |
|---|---|
| ShopperID | Practice label S01 to S40 |
| HeightCm | Height in centimetres |
| WeightKg | Weight in kilograms, to one decimal place |
| ShirtSize | M or L |

New example to classify: HeightCm 174, WeightKg 72.

Euclidean distance between two rows: take the height difference and the weight difference, square each, add them and take the square root. A neighbour with a smaller distance is more similar.

Local option without Colab: install Python 3, run `python -m pip install pandas scipy scikit-learn matplotlib notebook`, then start `jupyter notebook` in this folder.

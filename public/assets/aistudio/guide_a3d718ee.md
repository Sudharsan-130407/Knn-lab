Download the self-contained starter pack by opening https://api.edbytes.in/api/v1/public/curriculum/TASK-AIM-02/starter.zip in your browser. Extract it and read START-HERE.md. All practice records and examples in the pack are synthetic.

Preparation: Google Colab (free Google account) or local Python 3 with pandas, scikit-learn and matplotlib. No paid plan or API key; a calculator suits the hand step. Estimated hands-on time: 2–3 hours. Downloads, installations and final rendering may need additional time; take breaks and ask support if setup fails.

Open the named starting files described in START-HERE.md. Keep an untouched copy and save your own work in a separate folder. EXAMPLE-OUTPUT.md explains the target result without replacing your own work.

Required check 1: Plot the rows in train.csv as a scatter chart of HeightCm against WeightKg, coloured by ShirtSize, with labelled axes.

Required check 2: Compute the Euclidean distance from the new example (174 cm, 72 kg) to every training row and list the three nearest rows.

Required check 3: Predict the new example's size by majority vote of those three, then confirm it with KNeighborsClassifier(n_neighbors=3).

Required check 4: Report test.csv accuracy for k = 1, 3, 5 and 7 and explain in two sentences which k you would keep and why.

Use PASS-CHECKLIST.md to verify only the required checks. Optional stretch: Mark the new example on your scatter chart and circle its three nearest neighbours. Skipping stretch work does not reduce completion eligibility.

Test one ordinary case and one relevant boundary or failure case using dummy data. Explain what you changed and one thing you learned; do not upload real passwords, tokens, contact lists or patient/financial records.

Submit One view-only Google Colab link to your notebook with the distance table, chart and accuracy for each k, or a view-only Google Drive link to the .ipynb file. Put any companion link in the note. Confirm view-only access in a private browser window; public social posting and a public GitHub account are not compulsory. Video evidence must be a Google Drive view-only link; YouTube links are not accepted for this task. Pending or approved evidence stays locked until a mentor requests a revision.

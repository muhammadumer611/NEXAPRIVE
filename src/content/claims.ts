/**
 * A grounded claim cannot be written without evidence: the tuple type needs at least
 * one entry, so a missing source fails the type check. Phase 3 enforces the same rule
 * in the database.
 */
export type Evidence = {
  kind: "Notebook output" | "File" | "Commit" | "Repository" | "Live page";
  excerpt: string;
  path: string;
  commit: string;
  url: string;
  checked: string;
};

export type Claim =
  | { id: string; state: "GROUNDED"; evidence: readonly [Evidence, ...Evidence[]]; note?: string }
  | { id: string; state: "IN_PROGRESS"; missing: string };

const churn = {
  path: "Telco_Customer_Churn_Prediction.ipynb",
  commit: "953237d",
  url: "https://github.com/muhammadumer611/Telco-Customer-Churn/blob/953237d/Telco_Customer_Churn_Prediction.ipynb",
  checked: "25 December 2026",
} as const;

const notebook = (id: string, excerpt: string, note?: string): Claim => ({
  id, state: "GROUNDED", note, evidence: [{ kind: "Notebook output", excerpt, ...churn }],
});

export const claims = {
  records: notebook("records", "df.shape\n(7043, 33)\n\nprint(X_test.shape)\n(1409, 6560)"),
  best: notebook("best", "Random Forest\nAccuracy: 0.8041163946061036\n\n              support\n           0     1009\n           1      400\n    accuracy     1409",
    "1,009 of 1,409 test customers stayed, so always predicting \u201Cstays\u201D scores 71.6%."),
  recall: notebook("recall", "Random Forest\n        precision  recall  f1-score\n     0       0.83    0.92      0.87\n     1       0.71    0.52      0.60",
    "Row 1 is customers who left. Recall is the share of them the model found."),
  columns: notebook("columns", "X = pd.get_dummies(X, drop_first=True)\nX.info()\n\nColumns: 6560 entries,\nTenure Months to Total Charges_"),
  research: { id: "research", state: "IN_PROGRESS",
    missing: "There is no public repository, notebook or paper yet. I will link one here when the team can share it." },
} satisfies Record<string, Claim>;

export const models = [
  { name: "Random forest", accuracy: 80.4, recall: 52 },
  { name: "Logistic regression", accuracy: 79.6, recall: 56 },
  { name: "Decision tree", accuracy: 76.6, recall: 53 },
  { name: "KNN", accuracy: 72.3, recall: 41 },
  { name: "Naive Bayes", accuracy: 43.2, recall: 96 },
] as const;
export const baseline = 71.6;

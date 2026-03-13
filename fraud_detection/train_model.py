"""
train_model.py
--------------
Credit Card Fraud Detection — Model Training Script

Steps:
  1. Load the dataset (creditcard.csv)
  2. Scale 'Amount' and 'Time' features
  3. Split into train / test sets
  4. Train a RandomForestClassifier with class_weight='balanced'
  5. Evaluate with classification_report and confusion_matrix
  6. Save model.pkl and scaler.pkl for use by the Flask API
"""

import pickle
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

# ── 1. Load Dataset ────────────────────────────────────────────────────────────
print("=" * 60)
print("  Credit Card Fraud Detection — Model Training")
print("=" * 60)

print("\n[1/5] Loading dataset from creditcard.csv ...")
try:
    df = pd.read_csv("creditcard.csv")
except FileNotFoundError:
    raise FileNotFoundError(
        "creditcard.csv not found. Please place the Kaggle Credit Card "
        "Fraud dataset in the same directory as this script."
    )

print(f"      Rows: {len(df):,}  |  Columns: {df.shape[1]}")
print(f"      Fraud cases  : {df['Class'].sum():,}")
print(f"      Normal cases : {(df['Class'] == 0).sum():,}")

# ── 2. Feature Engineering & Scaling ──────────────────────────────────────────
print("\n[2/5] Scaling 'Amount' and 'Time' features ...")

# Initialise a StandardScaler — will be saved alongside the model so the
# Flask API can apply identical scaling to incoming requests at prediction time.
scaler = StandardScaler()

# Scale only 'Amount' and 'Time'; the PCA features V1–V28 are already scaled.
df["scaled_Amount"] = scaler.fit_transform(df[["Amount"]])
df["scaled_Time"]   = scaler.fit_transform(df[["Time"]])

# Drop raw 'Amount' and 'Time' columns (replaced by their scaled versions)
df.drop(columns=["Amount", "Time"], inplace=True)

print("      'Amount' and 'Time' scaled successfully.")

# ── 3. Train / Test Split ──────────────────────────────────────────────────────
print("\n[3/5] Splitting data into train (80%) and test (20%) sets ...")

# Separate features (X) and target label (y)
X = df.drop(columns=["Class"])
y = df["Class"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42,
    stratify=y          # preserve fraud / normal ratio in both splits
)

print(f"      Training samples : {len(X_train):,}")
print(f"      Testing  samples : {len(X_test):,}")

# ── 4. Train Model ─────────────────────────────────────────────────────────────
print("\n[4/5] Training RandomForestClassifier ...")
print("      (n_estimators=100, class_weight='balanced', random_state=42)")

# class_weight='balanced' automatically adjusts weights inversely proportional
# to class frequencies, compensating for the severe class imbalance in fraud
# detection datasets without needing SMOTE or manual oversampling.
model = RandomForestClassifier(
    n_estimators=100,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1           # use all available CPU cores for faster training
)

model.fit(X_train, y_train)
print("      Training complete.")

# ── 5. Evaluate Model ──────────────────────────────────────────────────────────
print("\n[5/5] Evaluating model on test set ...")

y_pred = model.predict(X_test)

print("\n── Classification Report ──────────────────────────────────")
print(classification_report(y_test, y_pred, target_names=["Normal", "Fraud"]))

print("── Confusion Matrix ───────────────────────────────────────")
cm = confusion_matrix(y_test, y_pred)

# Pretty-print the confusion matrix with labels
cm_df = pd.DataFrame(
    cm,
    index=["Actual Normal", "Actual Fraud"],
    columns=["Predicted Normal", "Predicted Fraud"]
)
print(cm_df)

tn, fp, fn, tp = cm.ravel()
print(f"\n  True  Negatives  (Normal→Normal) : {tn:,}")
print(f"  False Positives  (Normal→Fraud)  : {fp:,}")
print(f"  False Negatives  (Fraud→Normal)  : {fn:,}")
print(f"  True  Positives  (Fraud→Fraud)   : {tp:,}")
print(f"\n  Fraud Detection Rate (Recall)     : {tp / (tp + fn):.4f}")
print(f"  False Alarm Rate                 : {fp / (fp + tn):.4f}")

# ── 6. Save Artefacts ──────────────────────────────────────────────────────────
print("\n── Saving model artefacts ─────────────────────────────────")

with open("model.pkl", "wb") as f:
    pickle.dump(model, f)
print("  ✔  model.pkl  saved")

with open("scaler.pkl", "wb") as f:
    pickle.dump(scaler, f)
print("  ✔  scaler.pkl saved")

print("\n" + "=" * 60)
print("  Training complete! Ready to run app.py.")
print("=" * 60)

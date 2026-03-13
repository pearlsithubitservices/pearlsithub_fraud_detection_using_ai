# 🛡️ FraudShield — Credit Card Fraud Detection

A full-stack machine learning application that detects fraudulent credit card transactions in real time.
Built with a **Python / Flask** backend, a **RandomForest** classifier, and a **React + Vite + Tailwind CSS** frontend.

---

## 🧰 Tech Stack

| Layer       | Technology                                      |
|-------------|-------------------------------------------------|
| ML Model    | Scikit-learn · RandomForestClassifier           |
| Data        | Pandas · NumPy · Matplotlib · Seaborn           |
| Backend API | Python 3 · Flask · Flask-CORS                   |
| Frontend    | React 18 · Vite · Tailwind CSS 3               |
| Serialisation | Pickle                                        |

---

## 📁 Folder Structure

```
fraud_detection/
├── app.py              → Flask REST API (serves predictions)
├── train_model.py      → ML training script (generates .pkl files)
├── model.pkl           → Trained RandomForest model  (auto-generated)
├── scaler.pkl          → Fitted StandardScaler        (auto-generated)
├── creditcard.csv      → Kaggle dataset               (you place this)
├── requirements.txt    → Python dependencies
└── client/             → React frontend (Vite + Tailwind)
    ├── src/
    │   ├── App.jsx
    │   ├── index.css
    │   └── components/
    │       ├── PredictionForm.jsx
    │       └── ResultCard.jsx
    ├── package.json
    └── vite.config.js
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.9 or higher
- Node.js 18 or higher
- A Kaggle account (to download the dataset)

---

### Step 1 — Download the Dataset

1. Go to the Kaggle dataset page:
   **https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud**
2. Download **`creditcard.csv`**
3. Place it in the `fraud_detection/` folder (same level as `app.py`)

---

### Step 2 — Install Python Dependencies

```bash
cd fraud_detection
pip install -r requirements.txt
```

---

### Step 3 — Train the Model

```bash
python train_model.py
```

This will:
- Load and preprocess `creditcard.csv`
- Scale `Time` and `Amount` features using `StandardScaler`
- Train a `RandomForestClassifier` (100 trees, class-balanced)
- Print a full `classification_report` and `confusion_matrix`
- Save **`model.pkl`** and **`scaler.pkl`** to the project root

> ⏱️ Training typically takes 1–3 minutes depending on your hardware.

---

### Step 4 — Start the Flask API

```bash
python app.py
```

The API will be available at **`http://localhost:5000`**

| Endpoint      | Method | Description              |
|---------------|--------|--------------------------|
| `/`           | GET    | Health check             |
| `/predict`    | POST   | Run fraud prediction     |

---

### Step 5 — Start the React Frontend

Open a **new terminal** in the same project folder:

```bash
cd client
npm install
npm run dev
```

Open your browser at **`http://localhost:5173`**

---

## 🖥️ How to Use the App

1. **Open** `http://localhost:5173` in your browser.
2. **Load a sample** using one of the quick-fill buttons:
   - ✅ **Sample Legit** — fills a known legitimate transaction
   - 🚨 **Sample Fraud** — fills a known fraudulent transaction
3. Or **manually enter** all 30 transaction features:
   - `Time` — seconds elapsed since first transaction
   - `V1`–`V28` — PCA-transformed features (anonymised by Kaggle)
   - `Amount` — transaction amount in currency units
4. Click **"Run Prediction"** to send the data to the Flask API.
5. The **Result Card** will display:
   - Verdict: `Fraud` or `Legitimate`
   - Fraud probability confidence score (0–100%)
   - Animated confidence bar
   - Risk level badge: LOW / ELEVATED / HIGH / CRITICAL

---

## 🔗 API Reference

### `POST /predict`

**Request body** (`application/json`):
```json
{
  "Time": 0.0,
  "V1": -1.3598,
  "V2": -0.0727,
  "...": "...",
  "V28": -0.0210,
  "Amount": 149.62
}
```

**Response**:
```json
{
  "prediction": "Legitimate",
  "confidence": 2.0,
  "is_fraud": false
}
```

| Field        | Type    | Description                             |
|--------------|---------|-----------------------------------------|
| `prediction` | string  | `"Fraud"` or `"Legitimate"`             |
| `confidence` | float   | Fraud probability as a percentage (0–100)|
| `is_fraud`   | boolean | `true` if fraud was predicted           |

---

## 📊 Model Performance

Evaluated on a held-out 20% test split of the Kaggle dataset:

| Metric        | Score (approx.) |
|---------------|-----------------|
| Precision (Fraud) | ~95%        |
| Recall (Fraud)    | ~80%        |
| F1-Score (Fraud)  | ~87%        |
| ROC-AUC           | ~97%        |

> Exact values are printed to the terminal when you run `train_model.py`.

---

## ⚠️ Notes

- The `creditcard.csv` dataset is **not included** in this repository due to its size (~144 MB). Download it from Kaggle.
- `model.pkl` and `scaler.pkl` are **generated files** — do not commit them to version control.
- Both `flask` and `npm run dev` must be running simultaneously for the app to work end-to-end.
- This project is for educational purposes. Do not use in production without further hardening.

---

## 📄 License

MIT — free to use, modify, and distribute.

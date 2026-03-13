import { useState } from "react";
import PredictionForm from "./components/PredictionForm";
import ResultCard from "./components/ResultCard";

// ── Sample Presets ─────────────────────────────────────────────────────────────
// Real rows from the Kaggle Credit Card Fraud dataset for quick demo testing.

const SAMPLE_LEGITIMATE = {
  Time: 0, Amount: 149.62,
  V1: -1.3598071, V2: -0.0727811, V3: 2.5363467, V4: 1.3781552,
  V5: -0.3383208, V6: 0.4623878, V7: 0.2395986, V8: 0.0986979,
  V9: 0.3637870, V10: 0.0907941, V11: -0.5515995, V12: -0.6178009,
  V13: -0.9913898, V14: -0.3111694, V15: 1.4681770, V16: -0.4704005,
  V17: 0.2079708, V18: 0.0257905, V19: 0.4039930, V20: 0.2514120,
  V21: -0.0183068, V22: 0.2778375, V23: -0.1104740, V24: 0.0669281,
  V25: 0.1285393, V26: -0.1891148, V27: 0.1335584, V28: -0.0210530,
};

const SAMPLE_FRAUD = {
  Time: 406, Amount: 122.21,
  V1: -2.3122265, V2: 1.9519925, V3: -1.6098186, V4: 3.9979180,
  V5: -0.5220579, V6: -1.4266754, V7: -2.5374425, V8: 1.3914374,
  V9: -2.7700138, V10: -2.7722979, V11: 3.2020269, V12: -2.8990683,
  V13: -0.5952596, V14: -4.2894730, V15: 0.3899563, V16: -1.1408570,
  V17: -2.8300273, V18: -0.0167527, V19: 0.4165859, V20: 0.1266062,
  V21: 0.5171364, V22: -0.0350493, V23: -0.4659188, V24: 0.3200395,
  V25: 0.0442619, V26: 0.1772919, V27: 0.2612100, V28: 0.1434406,
};

// ── Empty default (all zeros) ──────────────────────────────────────────────────
const EMPTY_FORM = Object.fromEntries(
  ["Time", "Amount", ...Array.from({ length: 28 }, (_, i) => `V${i + 1}`)].map(
    (k) => [k, ""]
  )
);

export default function App() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activePreset, setActivePreset] = useState(null); // "legit" | "fraud" | null

  // ── Preset fill ──────────────────────────────────────────────────────────────
  const applyPreset = (type) => {
    setFormData(
      Object.fromEntries(
        Object.entries(type === "legit" ? SAMPLE_LEGITIMATE : SAMPLE_FRAUD).map(
          ([k, v]) => [k, String(v)]
        )
      )
    );
    setActivePreset(type);
    setResult(null);
    setError(null);
  };

  // ── Prediction request ────────────────────────────────────────────────────────
  const handleSubmit = async (payload) => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || `Server responded with status ${res.status}`);
      }

      setResult(json);
    } catch (err) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        setError("Cannot reach the Flask API. Make sure app.py is running on http://localhost:5000");
      } else {
        setError(err.message || "An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans">

      {/* ── Top Header Bar ──────────────────────────────────────────────────── */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Shield icon */}
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600 shadow-lg shadow-indigo-900/50">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight tracking-tight">
                FraudShield
              </h1>
              <p className="text-xs text-slate-500 leading-none">Credit Card Fraud Detection</p>
            </div>
          </div>

          {/* Status pill */}
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-full px-3 py-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" />
            <span className="text-xs text-slate-400 font-medium">ML Model Active</span>
          </div>
        </div>
      </header>

      {/* ── Page Body ───────────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* Hero intro */}
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">
            Transaction Risk Analyser
          </h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto leading-relaxed">
            Enter transaction features below or load a sample to instantly detect
            whether a credit card transaction is fraudulent.
          </p>
        </div>

        {/* Quick-fill preset buttons */}
        <div className="flex gap-3 max-w-sm mx-auto mb-10">
          <button
            className={`btn-preset ${activePreset === "legit"
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                : "bg-slate-800/60 border-slate-700 text-slate-400 hover:border-emerald-600 hover:text-emerald-400"
              }`}
            onClick={() => applyPreset("legit")}
          >
            ✅ Sample Legit
          </button>
          <button
            className={`btn-preset ${activePreset === "fraud"
                ? "bg-red-500/20 border-red-500 text-red-300"
                : "bg-slate-800/60 border-slate-700 text-slate-400 hover:border-red-600 hover:text-red-400"
              }`}
            onClick={() => applyPreset("fraud")}
          >
            🚨 Sample Fraud
          </button>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8 items-start">

          {/* Form — wider column */}
          <div className="xl:col-span-3">
            <PredictionForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleSubmit}
              loading={loading}
              onPresetChange={() => setActivePreset(null)}
            />
          </div>

          {/* Result panel — narrower column */}
          <div className="xl:col-span-2 flex flex-col gap-6">

            {/* Error banner */}
            {error && (
              <div className="animate-fade-in-up glass-card border-red-800/60 bg-red-950/30 px-5 py-4 flex gap-3 items-start">
                <span className="text-xl mt-0.5">⚠️</span>
                <div>
                  <p className="text-sm font-semibold text-red-300 mb-1">Request Failed</p>
                  <p className="text-xs text-red-400 leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            {/* Result card */}
            {result && !error && <ResultCard result={result} />}

            {/* Placeholder when no result */}
            {!result && !error && !loading && (
              <div className="glass-card px-6 py-14 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-700/50 flex items-center justify-center text-2xl">
                  🔍
                </div>
                <p className="text-slate-400 text-sm font-medium">
                  Your prediction result will<br />appear here.
                </p>
              </div>
            )}

            {/* Loading placeholder */}
            {loading && (
              <div className="glass-card px-6 py-14 flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                <p className="text-slate-400 text-sm font-medium animate-pulse-slow">
                  Analysing transaction…
                </p>
              </div>
            )}

            {/* Info panel */}
            <div className="glass-card p-5 space-y-3 text-xs text-slate-500">
              <p className="text-slate-400 font-semibold text-xs uppercase tracking-widest">How it works</p>
              <div className="flex gap-2.5 items-start">
                <span className="text-indigo-400 mt-0.5">①</span>
                <span>Fill in the 30 transaction features (Time, V1–V28, Amount).</span>
              </div>
              <div className="flex gap-2.5 items-start">
                <span className="text-indigo-400 mt-0.5">②</span>
                <span>The Flask API scales and feeds features to a trained RandomForest model.</span>
              </div>
              <div className="flex gap-2.5 items-start">
                <span className="text-indigo-400 mt-0.5">③</span>
                <span>The model returns a fraud probability and verdict in milliseconds.</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-800 py-6 text-center text-slate-600 text-xs mt-10">
        FraudShield · Powered by RandomForest · Kaggle Credit Card Fraud Dataset
      </footer>
    </div>
  );
}

import { useEffect, useRef } from "react";

// Animated confidence progress bar
const ConfidenceBar = ({ confidence, isFraud }) => {
    const barRef = useRef(null);

    useEffect(() => {
        if (barRef.current) {
            // Small delay so the CSS transition triggers after mount
            const t = setTimeout(() => {
                barRef.current.style.width = `${confidence}%`;
            }, 80);
            return () => clearTimeout(t);
        }
    }, [confidence]);

    const barColor = isFraud
        ? "bg-gradient-to-r from-red-600 to-rose-500"
        : "bg-gradient-to-r from-emerald-600 to-teal-400";

    return (
        <div className="w-full bg-slate-900/80 rounded-full h-2.5 overflow-hidden border border-slate-700/50">
            <div
                ref={barRef}
                className={`h-full rounded-full transition-[width] duration-[900ms] ease-out ${barColor}`}
                style={{ width: "0%" }}
            />
        </div>
    );
};

// Risk level badge
const RiskBadge = ({ confidence, isFraud }) => {
    if (!isFraud) {
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                LOW RISK
            </span>
        );
    }
    const level = confidence >= 80 ? "CRITICAL" : confidence >= 60 ? "HIGH" : "ELEVATED";
    const style = {
        CRITICAL: "bg-red-500/15 border-red-500/40 text-red-400",
        HIGH: "bg-orange-500/15 border-orange-500/40 text-orange-400",
        ELEVATED: "bg-yellow-500/15 border-yellow-500/40 text-yellow-400",
    }[level];

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${style}`}>
            {level} RISK
        </span>
    );
};

export default function ResultCard({ result }) {
    const { prediction, confidence, is_fraud } = result;

    // Colour theme per verdict
    const theme = is_fraud
        ? {
            outer: "border-red-800/50 bg-red-950/40",
            icon: "bg-red-500/15 border-red-600/40 text-4xl",
            glow: "shadow-red-900/40",
            title: "text-red-300",
            subtext: "text-red-400/70",
            accent: "text-red-400",
            divider: "border-red-800/30",
        }
        : {
            outer: "border-emerald-800/50 bg-emerald-950/30",
            icon: "bg-emerald-500/15 border-emerald-600/40 text-4xl",
            glow: "shadow-emerald-900/40",
            title: "text-emerald-300",
            subtext: "text-emerald-400/70",
            accent: "text-emerald-400",
            divider: "border-emerald-800/30",
        };

    return (
        <div
            className={`animate-fade-in-up glass-card border ${theme.outer} shadow-xl ${theme.glow} p-6 space-y-5`}
        >
            {/* ── Header row ─────────────────────────────────────────────── */}
            <div className="flex items-center gap-4">
                {/* Icon bubble */}
                <div
                    className={`w-14 h-14 rounded-2xl border ${theme.icon} flex items-center justify-center flex-shrink-0`}
                >
                    {is_fraud ? "❌" : "✅"}
                </div>

                {/* Verdict text */}
                <div className="flex-1 min-w-0">
                    <p className={`text-xl font-extrabold tracking-tight ${theme.title}`}>
                        {prediction}
                    </p>
                    <p className={`text-xs mt-0.5 ${theme.subtext}`}>
                        {is_fraud
                            ? "This transaction shows patterns consistent with fraud."
                            : "This transaction appears to be legitimate."}
                    </p>
                </div>

                {/* Risk badge */}
                <RiskBadge confidence={confidence} isFraud={is_fraud} />
            </div>

            {/* ── Divider ────────────────────────────────────────────────── */}
            <div className={`border-t ${theme.divider}`} />

            {/* ── Confidence section ─────────────────────────────────────── */}
            <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                        Fraud Probability
                    </span>
                    <span className={`text-2xl font-black tabular-nums ${theme.accent}`}>
                        {confidence.toFixed(2)}
                        <span className="text-base font-bold ml-0.5">%</span>
                    </span>
                </div>

                <ConfidenceBar confidence={confidence} isFraud={is_fraud} />

                {/* Scale labels */}
                <div className="flex justify-between text-[10px] text-slate-600 font-medium">
                    <span>0% · Safe</span>
                    <span>50% · Uncertain</span>
                    <span>100% · Definite Fraud</span>
                </div>
            </div>

            {/* ── Summary stats ──────────────────────────────────────────── */}
            <div className={`border-t ${theme.divider} pt-4`}>
                <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-slate-900/60 rounded-xl py-3 px-2">
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Verdict</p>
                        <p className={`text-xs font-bold ${theme.title}`}>{prediction}</p>
                    </div>
                    <div className="bg-slate-900/60 rounded-xl py-3 px-2">
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Confidence</p>
                        <p className={`text-xs font-bold ${theme.accent}`}>{confidence.toFixed(1)}%</p>
                    </div>
                    <div className="bg-slate-900/60 rounded-xl py-3 px-2">
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Model</p>
                        <p className="text-xs font-bold text-slate-300">Random Forest</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

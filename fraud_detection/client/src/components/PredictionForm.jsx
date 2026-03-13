import { useState } from "react";

// All 30 feature keys expected by the backend (in order)
const ALL_FIELDS = [
    "Time",
    ...Array.from({ length: 28 }, (_, i) => `V${i + 1}`),
    "Amount",
];

// Grouped V-features for collapsible sections
const V_GROUPS = [
    { label: "V1 – V10", fields: Array.from({ length: 10 }, (_, i) => `V${i + 1}`) },
    { label: "V11 – V20", fields: Array.from({ length: 10 }, (_, i) => `V${i + 11}`) },
    { label: "V21 – V28", fields: Array.from({ length: 8 }, (_, i) => `V${i + 21}`) },
];

// Chevron icon for collapse toggles
const ChevronIcon = ({ open }) => (
    <svg
        className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
    >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
);

// Single labelled input field
const FieldInput = ({ name, value, onChange }) => (
    <div>
        <label htmlFor={name} className="field-label">{name}</label>
        <input
            id={name}
            type="number"
            step="any"
            placeholder="0.0"
            value={value}
            onChange={(e) => onChange(name, e.target.value)}
            className="field-input"
        />
    </div>
);

// Collapsible section wrapper
const CollapsibleSection = ({ label, fields, formData, onChange, defaultOpen = false }) => {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className="rounded-xl overflow-hidden border border-slate-700/50">
            <button
                type="button"
                className="section-toggle"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
            >
                <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    PCA Features · {label}
                </span>
                <ChevronIcon open={open} />
            </button>

            {open && (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 p-4 bg-slate-900/40 border-t border-slate-700/40">
                    {fields.map((f) => (
                        <FieldInput key={f} name={f} value={formData[f] ?? ""} onChange={onChange} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default function PredictionForm({ formData, setFormData, onSubmit, loading, onPresetChange }) {

    const handleChange = (name, value) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (onPresetChange) onPresetChange();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate — all fields must be filled
        const missing = ALL_FIELDS.filter(
            (f) => formData[f] === "" || formData[f] === undefined
        );
        if (missing.length > 0) {
            alert(`Please fill in all fields. Missing: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ` … and ${missing.length - 5} more` : ""}`);
            return;
        }

        // Build numeric payload
        const payload = Object.fromEntries(
            ALL_FIELDS.map((f) => [f, parseFloat(formData[f])])
        );
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-6" noValidate>

            {/* ── Section header ──────────────────────────────────────────────────── */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/50">
                <div>
                    <h3 className="text-base font-bold text-white">Transaction Features</h3>
                    <p className="text-xs text-slate-500 mt-0.5">30 numeric features required</p>
                </div>
                <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full font-medium">
                    RandomForest · 100 trees
                </span>
            </div>

            {/* ── Time & Amount ────────────────────────────────────────────────────── */}
            <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                    Transaction Details
                </p>
                <div className="grid grid-cols-2 gap-4">
                    <FieldInput name="Time" value={formData["Time"] ?? ""} onChange={handleChange} />
                    <FieldInput name="Amount" value={formData["Amount"] ?? ""} onChange={handleChange} />
                </div>
            </div>

            {/* ── Collapsible V-feature groups ─────────────────────────────────────── */}
            <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                    PCA Features (V1 – V28)
                </p>
                <div className="space-y-3">
                    {V_GROUPS.map((group, idx) => (
                        <CollapsibleSection
                            key={group.label}
                            label={group.label}
                            fields={group.fields}
                            formData={formData}
                            onChange={handleChange}
                            defaultOpen={idx === 0}
                        />
                    ))}
                </div>
            </div>

            {/* ── Submit ──────────────────────────────────────────────────────────── */}
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                {loading ? (
                    <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Analysing…
                    </>
                ) : (
                    <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round"
                                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                        </svg>
                        Run Prediction
                    </>
                )}
            </button>
        </form>
    );
}

"""
app.py
------
Credit Card Fraud Detection — Flask REST API Backend

Endpoints:
  GET  /          → Health check  { "status": "running" }
  POST /predict   → Fraud prediction given transaction features

Expected JSON body for /predict:
  {
    "Time": <float>,
    "V1" .. "V28": <float>,
    "Amount": <float>
  }

Response:
  {
    "prediction":  "Fraud" | "Legitimate",
    "confidence":  <float 0–100>,
    "is_fraud":    true | false
  }
"""

import pickle
import traceback

import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS

# ── App Initialisation ─────────────────────────────────────────────────────────
app = Flask(__name__)

# Allow all origins so the Vite dev server (localhost:5173) can freely call
# this API during development.  Tighten origins before deploying to production.
CORS(app, resources={r"/*": {"origins": "*"}})

# ── Feature Configuration ──────────────────────────────────────────────────────
# The model was trained on these 30 features (in this exact order).
# 'Amount' and 'Time' are scaled; V1–V28 are PCA features (already normalised).
FEATURE_ORDER = ["scaled_Time", "scaled_Amount"] + [f"V{i}" for i in range(1, 29)]

# ── Load Artefacts at Startup ──────────────────────────────────────────────────
print("[startup] Loading model.pkl and scaler.pkl ...")

try:
    with open("model.pkl", "rb") as f:
        model = pickle.load(f)
    print("[startup] ✔  model.pkl  loaded")
except FileNotFoundError:
    raise RuntimeError(
        "model.pkl not found. Run train_model.py first to generate the model."
    )

try:
    with open("scaler.pkl", "rb") as f:
        scaler = pickle.load(f)
    print("[startup] ✔  scaler.pkl loaded")
except FileNotFoundError:
    raise RuntimeError(
        "scaler.pkl not found. Run train_model.py first to generate the scaler."
    )

print("[startup] API ready.\n")


# ── Helper ─────────────────────────────────────────────────────────────────────
def build_feature_vector(data: dict) -> np.ndarray:
    """
    Validate and assemble the feature vector from the incoming JSON payload.

    - Scales 'Time' and 'Amount' using the pre-fitted StandardScaler.
    - Returns a (1, 30) numpy array ordered to match training columns.

    Raises:
        KeyError   – if a required field is missing from the payload.
        ValueError – if a field value cannot be cast to float.
    """
    # Scale 'Time' and 'Amount' independently (same approach as train_model.py)
    scaled_time   = scaler.transform([[float(data["Time"])]])[0][0]
    scaled_amount = scaler.transform([[float(data["Amount"])]])[0][0]

    # Build the feature dictionary
    features = {
        "scaled_Time":   scaled_time,
        "scaled_Amount": scaled_amount,
    }

    # Add PCA features V1 – V28 directly (no scaling needed)
    for i in range(1, 29):
        key = f"V{i}"
        features[key] = float(data[key])

    # Assemble in the exact column order the model was trained on
    vector = np.array([[features[col] for col in FEATURE_ORDER]])
    return vector


# ── Routes ─────────────────────────────────────────────────────────────────────

@app.route("/", methods=["GET"])
def health_check():
    """
    GET /
    Simple health-check so clients can confirm the API is running.
    """
    return jsonify({"status": "running"}), 200


@app.route("/predict", methods=["POST"])
def predict():
    """
    POST /predict
    Accepts a JSON transaction object, returns a fraud prediction.

    Required fields: Time, V1–V28, Amount
    """
    # ── Parse Request Body ─────────────────────────────────────────────────────
    if not request.is_json:
        return jsonify({
            "error": "Request must have Content-Type: application/json"
        }), 415

    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"error": "Invalid or empty JSON body"}), 400

    # ── Build Feature Vector ───────────────────────────────────────────────────
    try:
        feature_vector = build_feature_vector(data)

    except KeyError as e:
        return jsonify({
            "error": f"Missing required field: {e.args[0]}",
            "required_fields": ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount"]
        }), 422

    except (ValueError, TypeError) as e:
        return jsonify({
            "error": f"Invalid field value — all fields must be numeric. Detail: {str(e)}"
        }), 422

    # ── Run Inference ──────────────────────────────────────────────────────────
    try:
        prediction_label = model.predict(feature_vector)[0]          # 0 or 1
        probabilities    = model.predict_proba(feature_vector)[0]     # [p_normal, p_fraud]

        is_fraud   = bool(prediction_label == 1)
        confidence = float(probabilities[1] * 100)  # probability of FRAUD class, as %

        return jsonify({
            "prediction": "Fraud" if is_fraud else "Legitimate",
            "confidence": round(confidence, 4),
            "is_fraud":   is_fraud,
        }), 200

    except Exception:
        # Log the full traceback server-side; return a safe message to the client
        traceback.print_exc()
        return jsonify({"error": "An internal error occurred during prediction."}), 500


# ── Entry Point ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

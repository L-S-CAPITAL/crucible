"""
Crucible LME Data API
Flask server serving westmetall LME copper data with caching.
"""

import json
import os
import time
import threading
from datetime import datetime, date, timedelta
from flask import Flask, jsonify, request
from flask_cors import CORS

from westmetall_lme_cu import fetch_daily, fetch_monthly_averages, get_latest_daily, get_latest_monthly

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:4173", "https://crucible.dev", "https://l-s-capital.github.io"])

# In-memory cache with TTL (seconds)
CACHE = {}
CACHE_TTL = 900  # 15 minutes
CACHE_LOCK = threading.Lock()

def cached(key, fetcher, ttl=None):
    """Simple TTL cache wrapper."""
    ttl = ttl or CACHE_TTL
    now = time.time()
    with CACHE_LOCK:
        entry = CACHE.get(key)
        if entry and (now - entry["ts"]) < ttl:
            return entry["data"]
    data = fetcher()
    with CACHE_LOCK:
        CACHE[key] = {"ts": now, "data": data}
    return data


# ─── API Routes ──────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "server_time": datetime.utcnow().isoformat() + "Z",
        "version": "1.0.0",
    })


@app.route("/api/lme/latest", methods=["GET"])
def lme_latest():
    """Latest daily LME copper data."""
    try:
        data = cached("lme_latest", get_latest_daily)
        if not data:
            return jsonify({"error": "No data available"}), 502
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/lme/daily", methods=["GET"])
def lme_daily():
    """Daily LME copper timeseries."""
    try:
        days = request.args.get("days", 30, type=int)
        df = cached("lme_daily", fetch_daily)
        rows = df.head(days).to_dict(orient="records")
        return jsonify(rows)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/lme/monthly", methods=["GET"])
def lme_monthly():
    """Monthly LME copper averages."""
    try:
        months = request.args.get("months", 12, type=int)
        df = cached("lme_monthly", fetch_monthly_averages)
        rows = df.head(months).to_dict(orient="records")
        return jsonify(rows)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ─── Portfolio persistence (JSON file) ──────────────────────

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DATA_DIR, exist_ok=True)

def _portfolio_path(user_id):
    return os.path.join(DATA_DIR, f"portfolio_{user_id}.json")

@app.route("/api/portfolio/<user_id>", methods=["GET"])
def get_portfolio(user_id):
    path = _portfolio_path(user_id)
    if not os.path.exists(path):
        return jsonify({"projects": []})
    with open(path, "r") as f:
        return jsonify(json.load(f))

@app.route("/api/portfolio/<user_id>", methods=["PUT"])
def save_portfolio(user_id):
    path = _portfolio_path(user_id)
    data = request.get_json(force=True)
    with open(path, "w") as f:
        json.dump(data, f, indent=2)
    return jsonify({"ok": True})


# ─── Run ─────────────────────────────────────────────────────

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    debug = os.environ.get("FLASK_ENV") == "development"
    print(f"[Crucible API] Starting on port {port} (debug={debug})")
    app.run(host="0.0.0.0", port=port, debug=debug)

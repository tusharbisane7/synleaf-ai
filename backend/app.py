import os
from flask import Flask, jsonify
from flask_cors import CORS
from routes.prediction import api

# =====================================================
# FLASK APPLICATION
# =====================================================

app = Flask(__name__)

# Maximum image upload size: 10 MB
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

# =====================================================
# CORS CONFIGURATION
# =====================================================

DEFAULT_ORIGINS = (
    "https://synleaf.netlify.app,"
    "http://localhost:5173,"
    "http://127.0.0.1:5173"
)

FRONTEND_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "FRONTEND_ORIGINS", DEFAULT_ORIGINS
    ).split(",")
    if origin.strip()
]

CORS(
    app,
    resources={
        r"/*": {
            "origins": FRONTEND_ORIGINS
        }
    },
    methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    supports_credentials=False,
    max_age=3600
)

# =====================================================
# REGISTER API BLUEPRINT
# =====================================================

app.register_blueprint(api)

# =====================================================
# ROOT ENDPOINT
# =====================================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "success": True,
        "name": "SynLeaf AI",
        "message": "SynLeaf AI Backend is running",
        "version": "1.0.0",
        "endpoints": {
            "health": "/api/health",
            "prediction": "/api/predict"
        }
    }), 200

# =====================================================
# ERROR HANDLERS
# =====================================================

@app.errorhandler(413)
def too_large(error):
    return jsonify({
        "success": False,
        "error": "Image exceeds 10 MB"
    }), 413


@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "success": False,
        "error": "API endpoint not found"
    }), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "success": False,
        "error": "Internal server error"
    }), 500

# =====================================================
# START SERVER
# =====================================================

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
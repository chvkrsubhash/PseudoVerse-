"""AlgoLab — Python Flask + MongoDB Atlas Backend API."""
import os
from datetime import datetime, timedelta, timezone
from functools import wraps
import jwt
from dotenv import load_dotenv
from flask import Flask, Response, g, jsonify, request, send_from_directory
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.security import check_password_hash, generate_password_hash
from db import get_db

load_dotenv()

FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")

# Restricted CORS configuration
allowed_origins = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if o.strip()
]
CORS(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["120 per minute"],
    storage_uri="memory://",
)

JWT_SECRET = os.getenv("JWT_SECRET", "dev-only-change-in-production")
JWT_ALGORITHM = "HS256"


def sanitize_str(value, max_len=500):
    """Strip whitespace, prevent NoSQL operator dicts, and enforce length."""
    if not isinstance(value, str):
        return None
    cleaned = value.strip()
    if len(cleaned) > max_len:
        cleaned = cleaned[:max_len]
    return cleaned


def create_access_token(uid: str, email: str, role: str = "student") -> str:
    """Issue a signed HS256 JWT stored only for MongoDB-backed auth."""
    now = datetime.now(timezone.utc)
    payload = {
        "uid": uid,
        "email": email,
        "role": role,
        "iat": now,
        "exp": now + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_access_token(token: str):
    """Decode and verify a MongoDB-issued JWT."""
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])


@app.after_request
def add_security_headers(response):
    """Attach Content Security Policy and standard hardening headers."""
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' https://www.googletagmanager.com https://*.googletagmanager.com; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: blob: https://www.google-analytics.com https://*.google-analytics.com https://*.googletagmanager.com; "
        "media-src 'self' blob:; "
        "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.googletagmanager.com; "
        "frame-ancestors 'none';"
    )
    return response


def require_auth(required_role=None):
    """Decorator to enforce JWT authentication and optional RBAC role."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            auth_header = request.headers.get("Authorization", "")
            if not auth_header.startswith("Bearer "):
                return jsonify({"error": "Missing or invalid Authorization header"}), 401

            token = auth_header.split(" ", 1)[1].strip()
            try:
                decoded = verify_access_token(token)
            except Exception:
                return jsonify({"error": "Invalid or expired authentication token"}), 401

            g.user = {
                "uid": decoded.get("uid"),
                "email": decoded.get("email"),
                "role": decoded.get("role", "student"),
            }

            if required_role and g.user["role"] != required_role:
                return jsonify({"error": "Forbidden: insufficient permissions"}), 403

            return fn(*args, **kwargs)

        return wrapper
    return decorator


@app.get("/api/health")
def health_check():
    """Health endpoint for deployment monitors."""
    db = get_db()
    return jsonify({
        "status": "ok",
        "service": "algolab-api",
        "database_connected": db is not None,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }), 200


@app.post("/api/auth/register")
@limiter.limit("20 per minute")
def register_user():
    """Register a user in MongoDB Atlas and return a signed JWT."""
    payload = request.get_json(silent=True) or {}
    name = sanitize_str(payload.get("name"), max_len=100)
    email = sanitize_str(payload.get("email"), max_len=160)
    password = sanitize_str(payload.get("password"), max_len=128)

    if not email or not password or len(password) < 6:
        return jsonify({"error": "Valid email and password (min 6 chars) are required"}), 400

    email = email.lower()
    db = get_db()
    if db is None:
        return jsonify({"error": "Database not configured"}), 503

    if db.users.find_one({"email": email}):
        return jsonify({"error": "An account with this email already exists"}), 409

    uid = f"usr_{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    user_doc = {
        "uid": uid,
        "name": name or email.split("@")[0],
        "email": email,
        "password_hash": generate_password_hash(password),
        "role": "student",
        "created_at": datetime.now(timezone.utc),
    }
    db.users.insert_one(user_doc)
    token = create_access_token(uid, email, "student")
    return jsonify({
        "token": token,
        "user": {"uid": uid, "name": user_doc["name"], "email": email, "role": "student"},
    }), 201


@app.post("/api/auth/login")
@limiter.limit("20 per minute")
def login_user():
    """Authenticate user against MongoDB Atlas and issue a signed JWT."""
    payload = request.get_json(silent=True) or {}
    email = sanitize_str(payload.get("email"), max_len=160)
    password = sanitize_str(payload.get("password"), max_len=128)
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    db = get_db()
    if db is None:
        return jsonify({"error": "Database not configured"}), 503

    user = db.users.find_one({"email": email.lower()})
    if not user or not check_password_hash(user.get("password_hash", ""), password):
        return jsonify({"error": "Invalid email or password"}), 401

    token = create_access_token(user["uid"], user["email"], user.get("role", "student"))
    return jsonify({
        "token": token,
        "user": {
            "uid": user["uid"],
            "name": user.get("name", ""),
            "email": user["email"],
            "role": user.get("role", "student"),
        },
    }), 200


@app.get("/api/user/bookmarks")
@require_auth()
def get_bookmarks():
    db = get_db()
    if db is None:
        return jsonify({"bookmarks": []}), 200
    docs = list(db.bookmarks.find({"uid": g.user["uid"]}, {"_id": 0, "algorithm_id": 1}))
    return jsonify({"bookmarks": [d["algorithm_id"] for d in docs]}), 200


@app.post("/api/user/bookmarks")
@require_auth()
def toggle_bookmark():
    payload = request.get_json(silent=True) or {}
    alg_id = sanitize_str(payload.get("algorithm_id"), max_len=64)
    if not alg_id:
        return jsonify({"error": "Valid algorithm_id string is required"}), 400

    db = get_db()
    if db is None:
        return jsonify({"error": "Database not configured"}), 503

    existing = db.bookmarks.find_one({"uid": g.user["uid"], "algorithm_id": alg_id})
    if existing:
        db.bookmarks.delete_one({"_id": existing["_id"]})
        return jsonify({"bookmarked": False, "algorithm_id": alg_id}), 200

    db.bookmarks.insert_one({
        "uid": g.user["uid"],
        "algorithm_id": alg_id,
        "created_at": datetime.now(timezone.utc),
    })
    return jsonify({"bookmarked": True, "algorithm_id": alg_id}), 201


@app.post("/api/user/notes")
@require_auth()
def save_note():
    payload = request.get_json(silent=True) or {}
    alg_id = sanitize_str(payload.get("algorithm_id"), max_len=64)
    note = sanitize_str(payload.get("note"), max_len=4000)
    if not alg_id or note is None:
        return jsonify({"error": "algorithm_id and note strings are required"}), 400

    db = get_db()
    if db is None:
        return jsonify({"error": "Database not configured"}), 503

    db.user_notes.update_one(
        {"uid": g.user["uid"], "algorithm_id": alg_id},
        {"$set": {"note": note, "updated_at": datetime.now(timezone.utc)}},
        upsert=True,
    )
    return jsonify({"saved": True, "algorithm_id": alg_id}), 200


@app.post("/api/reports")
@limiter.limit("15 per minute")
def submit_report():
    """Store an algorithm visualization or content issue report in MongoDB Atlas."""
    payload = request.get_json(silent=True) or {}
    alg_id = sanitize_str(payload.get("algorithm_id"), max_len=64)
    alg_name = sanitize_str(payload.get("algorithm_name"), max_len=120) or alg_id
    reason = sanitize_str(payload.get("reason"), max_len=64) or "bug"
    details = sanitize_str(payload.get("details"), max_len=2000)
    step_index = payload.get("step_index")

    if not alg_id or not details:
        return jsonify({"error": "algorithm_id and details are required"}), 400

    if step_index is not None and not isinstance(step_index, int):
        return jsonify({"error": "step_index must be an integer"}), 400

    db = get_db()
    if db is not None:
        db.reports.insert_one({
            "algorithm_id": alg_id,
            "algorithm_name": alg_name,
            "reason": reason,
            "details": details,
            "step_index": step_index,
            "status": "open",
            "created_at": datetime.now(timezone.utc),
        })
    return jsonify({"status": "reported", "algorithm_id": alg_id}), 201


@app.get("/api/admin/reports")
@require_auth(required_role="admin")
def list_reports():
    db = get_db()
    if db is None:
        return jsonify({"reports": []}), 200
    docs = list(db.reports.find({}, {"_id": 0}).sort("created_at", -1).limit(50))
    return jsonify({"reports": docs}), 200


@app.post("/api/feedback")
@limiter.limit("10 per minute")
def submit_feedback():
    payload = request.get_json(silent=True) or {}
    category = sanitize_str(payload.get("category"), max_len=32) or "general"
    message = sanitize_str(payload.get("message"), max_len=2000)
    if not message:
        return jsonify({"error": "Feedback message is required"}), 400

    db = get_db()
    if db is not None:
        db.feedback.insert_one({
            "category": category,
            "message": message,
            "created_at": datetime.now(timezone.utc),
        })
    return jsonify({"status": "received"}), 201


@app.get("/api/admin/audit-logs")
@require_auth(required_role="admin")
def list_audit_logs():
    db = get_db()
    if db is None:
        return jsonify({"logs": []}), 200
    logs = list(db.audit_logs.find({}, {"_id": 0}).sort("created_at", -1).limit(50))
    return jsonify({"logs": logs}), 200


@app.delete("/api/user/account")
@require_auth()
def delete_user_account():
    db = get_db()
    uid = g.user["uid"]
    if db is not None:
        db.bookmarks.delete_many({"uid": uid})
        db.learning_progress.delete_many({"uid": uid})
        db.user_notes.delete_many({"uid": uid})
        db.quiz_attempts.delete_many({"uid": uid})
        db.users.delete_one({"uid": uid})
    return jsonify({"deleted": True}), 200


@app.get("/sitemap.xml")
def dynamic_sitemap():
    """Serve dynamic XML sitemap for Google Search Console using the live request host."""
    base = request.url_root.rstrip("/")
    static_paths = [
        "/",
        "/explore",
        "/compare",
        "/roadmaps",
        "/quizzes",
        "/teacher",
        "/docs",
        "/about",
        "/contact",
        "/feedback",
        "/privacy",
        "/terms",
        "/disclaimer",
        "/cookies",
        "/acceptable-use",
        "/accessibility",
        "/licenses",
        "/visualize/bubble-sort",
        "/visualize/quick-sort",
        "/visualize/merge-sort",
        "/visualize/binary-search",
        "/visualize/stacks",
        "/visualize/queues",
        "/visualize/singly-linked-list",
        "/visualize/doubly-linked-list",
        "/visualize/hash-tables",
        "/visualize/binary-search-trees",
        "/visualize/shortest-paths-dijkstra",
        "/visualize/dp-knapsack",
        "/visualize/big-o-notation",
    ]
    urls = "\n".join(
        f"  <url><loc>{base}{p}</loc><changefreq>weekly</changefreq><priority>{'1.0' if p == '/' else '0.8'}</priority></url>"
        for p in static_paths
    )
    xml = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n'
    return Response(xml, mimetype="application/xml")


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_standalone_spa(path: str):
    """Serve built Vite React SPA files and fallback to index.html for client-side routes."""
    if path.startswith("api/"):
        return jsonify({"error": "API endpoint not found"}), 404
    target = os.path.join(FRONTEND_DIST, path)
    if path and os.path.isfile(target):
        return send_from_directory(FRONTEND_DIST, path)
    index_file = os.path.join(FRONTEND_DIST, "index.html")
    if os.path.isfile(index_file):
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({
        "message": "Frontend build not found. Run `cd frontend && npm run build` first."
    }), 200


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)), debug=False)

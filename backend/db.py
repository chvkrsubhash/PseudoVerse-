"""MongoDB Atlas connection and index initialization for SUTRA."""
import os
from pymongo import ASCENDING, DESCENDING, MongoClient

_client = None
_db = None


def get_db():
    """Return the MongoDB database instance, initializing indexes once."""
    global _client, _db
    if _db is not None:
        return _db

    uri = os.getenv("MONGODB_URI")
    if not uri:
        return None

    db_name = os.getenv("MONGODB_DB_NAME", "sutra_platform")
    _client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    _db = _client[db_name]
    ensure_indexes(_db)
    return _db


def ensure_indexes(db):
    """Create indexes for core SUTRA collections."""
    db.users.create_index([("uid", ASCENDING)], unique=True)
    db.users.create_index([("email", ASCENDING)], unique=True)
    db.algorithms.create_index([("id", ASCENDING)], unique=True)
    db.algorithms.create_index([("category", ASCENDING), ("available", ASCENDING)])
    db.algorithm_explanations.create_index([("algorithm_id", ASCENDING)], unique=True)
    db.code_examples.create_index([("algorithm_id", ASCENDING), ("language", ASCENDING)], unique=True)
    db.translations.create_index([("algorithm_id", ASCENDING), ("lang", ASCENDING)], unique=True)
    db.bookmarks.create_index([("uid", ASCENDING), ("algorithm_id", ASCENDING)], unique=True)
    db.learning_progress.create_index([("uid", ASCENDING), ("algorithm_id", ASCENDING)], unique=True)
    db.quiz_attempts.create_index([("uid", ASCENDING), ("created_at", DESCENDING)])
    db.user_notes.create_index([("uid", ASCENDING), ("algorithm_id", ASCENDING)], unique=True)
    db.saved_visualizations.create_index([("share_id", ASCENDING)], unique=True)
    db.reports.create_index([("created_at", DESCENDING)])
    db.reports.create_index([("algorithm_id", ASCENDING)])
    db.audit_logs.create_index([("created_at", DESCENDING)])


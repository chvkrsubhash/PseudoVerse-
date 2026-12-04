"""Automated API tests for AlgoLab Flask + MongoDB backend."""
from app import app, create_access_token


def test_health_endpoint():
    client = app.test_client()
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"
    assert data["service"] == "algolab-api"


def test_bookmarks_requires_auth():
    client = app.test_client()
    res = client.get("/api/user/bookmarks")
    assert res.status_code == 401


def test_admin_audit_logs_enforces_rbac():
    client = app.test_client()
    student_token = create_access_token("u1", "s@test.com", "student")
    res = client.get("/api/admin/audit-logs", headers={"Authorization": f"Bearer {student_token}"})
    assert res.status_code == 403

    admin_token = create_access_token("a1", "a@test.com", "admin")
    res = client.get("/api/admin/audit-logs", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200


def test_feedback_validation():
    client = app.test_client()
    res = client.post("/api/feedback", json={"category": "bug", "message": ""})
    assert res.status_code == 400


def test_report_validation():
    client = app.test_client()
    res = client.post("/api/reports", json={"algorithm_id": "bubble-sort", "details": ""})
    assert res.status_code == 400
    ok = client.post(
        "/api/reports",
        json={"algorithm_id": "bubble-sort", "reason": "bug", "details": "Step 3 label typo", "step_index": 2},
    )
    assert ok.status_code == 201

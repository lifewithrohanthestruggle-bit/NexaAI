from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from app.main import app


def test_status_reports_only_verified_services():
    with (
        patch("app.routes.status.check_database", return_value=({"status": "not_configured"}, None)),
        patch("app.routes.status.check_ollama", new=AsyncMock(return_value={"status": "unavailable", "models": []})),
        TestClient(app) as client,
    ):
        response = client.get("/api/v1/status")

    assert response.status_code == 200
    result = response.json()
    assert result["api"]["status"] == "connected"
    assert result["postgres"]["status"] == "not_configured"
    assert result["ollama"]["status"] == "unavailable"
    assert result["metrics"] is None


def test_health_endpoint():
    with TestClient(app) as client:
        response = client.get("/health")
    assert response.json() == {"status": "ok"}

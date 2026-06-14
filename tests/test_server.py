import pytest
from fastapi.testclient import TestClient

from study_09.server import create_app


@pytest.fixture()
def client() -> TestClient:
    return TestClient(create_app())


def test_healthz(client: TestClient) -> None:
    res = client.get("/healthz")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_index_serves_html(client: TestClient) -> None:
    res = client.get("/")
    assert res.status_code == 200
    assert "Study-09 AI Search" in res.text


def test_assets_mounted(client: TestClient) -> None:
    res = client.get("/assets/style.css")
    assert res.status_code == 200
    assert "--accent" in res.text


def test_chat_rejects_empty_messages(client: TestClient) -> None:
    res = client.post("/api/chat", json={"messages": [], "mode": "chat"})
    assert res.status_code == 400


def test_chat_rejects_invalid_mode(client: TestClient) -> None:
    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "user", "content": "hi"}], "mode": "bogus"},
    )
    assert res.status_code == 422


def test_chat_requires_user_last(client: TestClient) -> None:
    res = client.post(
        "/api/chat",
        json={
            "messages": [{"role": "assistant", "content": "hi"}],
            "mode": "chat",
        },
    )
    assert res.status_code == 400


def test_chat_requires_api_key(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    res = client.post(
        "/api/chat",
        json={"messages": [{"role": "user", "content": "hi"}], "mode": "chat"},
    )
    assert res.status_code == 500
    assert "ANTHROPIC_API_KEY" in res.json()["detail"]

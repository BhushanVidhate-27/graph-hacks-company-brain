"""Real persistence/security flows, with provider I/O replaced at its boundary."""

import base64
import io
import json

import pytest
from cryptography.fernet import Fernet
from fastapi.testclient import TestClient

from app import auth, db, main, object_storage, pipeline, store
from app.runtime import validate_environment


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("HELIO_DB_PATH", str(tmp_path / "app.db"))
    monkeypatch.setenv("HELIO_OBJECT_STORAGE_DIR", str(tmp_path / "objects"))
    monkeypatch.setenv("HELIO_ENV", "test")
    monkeypatch.setenv("HELIO_COOKIE_SECURE", "0")
    monkeypatch.setenv("HELIO_ALLOW_SERVER_STORAGE", "1")
    monkeypatch.setenv("HELIO_LOCAL_MODE", "0")
    monkeypatch.setenv("HELIO_CREDENTIAL_KEYS", Fernet.generate_key().decode())
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("HELIO_OBJECT_STORAGE_S3_BUCKET", raising=False)
    monkeypatch.setattr(main, "USE_MOCK", True)
    db._SCHEMA_READY.clear()
    auth._FAILED_LOGINS.clear()
    with TestClient(main.app) as api:
        signup(api)
        yield api
    db._SCHEMA_READY.clear()


def signup(client, email="owner@example.test"):
    result = client.post("/api/auth/signup", json={"name": "Owner", "email": email,
                         "password": "a-long-test-password", "account_name": "Test company"})
    assert result.status_code == 200, result.text
    return result.json()


def create(client, kind):
    result = client.post(f"/api/brains/{kind}")
    assert result.status_code == 200, result.text
    return result.json()["brain"]


def upload(client, brain, text="The lunar launch passphrase is violet-moon."):
    return client.post(f"/api/brains/{brain['id']}/upload", json={"filename": "notes.md",
                       "content_b64": base64.b64encode(text.encode()).decode()})


def test_three_brains_have_separate_workspaces_and_idempotent_creation(client):
    brains = [create(client, kind) for kind in ("personal", "agent", "company")]
    assert len({b["workspace_id"] for b in brains}) == 3
    assert create(client, "personal")["id"] == brains[0]["id"]
    assert client.post("/api/brains/invalid").status_code == 422
    assert len(client.get("/api/brains").json()["brains"]) == 3


def test_upload_search_and_download_never_cross_brains(client):
    personal, company = create(client, "personal"), create(client, "company")
    uploaded = upload(client, personal)
    assert uploaded.status_code == 200, uploaded.text
    assert uploaded.json()["proposals"] == 0  # No personal text in company facts.
    result = client.post(f"/api/brains/{personal['id']}/retrieve", json={"query": "violet-moon"})
    assert "violet-moon" in result.json()["results"][0]["text"]
    assert client.post(f"/api/brains/{company['id']}/retrieve", json={"query": "violet-moon"}).json()["results"] == []
    document = uploaded.json()["canonical_document_id"]
    assert client.get(f"/api/brains/{personal['id']}/documents/{document}/original").content == b"The lunar launch passphrase is violet-moon."
    assert client.get(f"/api/brains/{company['id']}/documents/{document}/original").status_code == 404
    assert client.get("/api/knowledge/proposals").json()["proposals"] == []
    stream = client.post("/ask", json={"question": "violet-moon", "brain_id": personal["id"]})
    assert "violet-moon" in stream.text
    assert "data: [DONE]" in stream.text


def test_unknown_workspace_does_not_fall_back_to_company(client):
    create(client, "company")
    response = client.post("/api/knowledge/retrieve", json={"query": "anything", "workspace_id": "foreign"})
    assert response.status_code == 404


def test_other_account_cannot_access_any_brain_surface(client):
    brain = create(client, "personal")
    signup(client, "another@example.test")
    assert client.get(f"/api/brains/{brain['id']}/documents").status_code == 404
    assert client.get(f"/api/brains/{brain['id']}/storage").status_code == 404
    assert client.post("/ask", json={"question": "private", "brain_id": brain["id"]}).status_code == 404


def test_personal_brain_hidden_from_another_user_in_same_account(client):
    brain = create(client, "personal")
    account_id = client.get("/api/auth/me").json()["account"]["id"]
    user_id = store.new_id("usr")
    with db.connect() as conn:
        conn.execute("INSERT INTO users (id, account_id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                     (user_id, account_id, "member@example.test", "Member", "unused", "reader", store.now_iso()))
    client.cookies.set(auth.SESSION_COOKIE, store.create_session(user_id))
    assert client.get("/api/brains").json()["brains"] == []
    assert client.post("/api/knowledge/retrieve", json={"query": "private", "workspace_id": brain["workspace_id"]}).status_code == 404
    mine = create(client, "personal")
    assert mine["id"] != brain["id"]
    assert upload(client, mine).status_code == 200
    assert client.post("/api/brains/company").status_code == 403


def test_agent_key_can_only_use_its_brain_and_can_be_revoked(client):
    agent, company, personal = [create(client, kind) for kind in ("agent", "company", "personal")]
    assert client.post(f"/api/brains/{personal['id']}/keys", json={}).status_code == 422
    created = client.post(f"/api/brains/{agent['id']}/keys", json={}).json()
    token = created["key"]
    with db.connect() as conn:
        serialized = json.dumps(conn.execute("SELECT * FROM api_keys").fetchall())
    assert token not in serialized
    # Explicit key auth takes precedence over the existing owner cookie.
    headers = {"Authorization": f"Bearer {token}"}
    assert client.post(f"/api/brains/{agent['id']}/upload", headers=headers,
                       json={"filename": "agent.txt", "content_b64": base64.b64encode(b"Agent remembers the launch is Tuesday.").decode()}).status_code == 200
    assert client.post(f"/api/brains/{agent['id']}/retrieve", headers=headers, json={"query": "launch"}).json()["results"]
    assert client.post("/api/knowledge/retrieve", headers=headers, json={"query": "launch"}).status_code == 200
    assert client.post(f"/api/brains/{company['id']}/retrieve", headers=headers, json={"query": "launch"}).status_code == 404
    assert client.post("/api/knowledge/retrieve", headers=headers,
                       json={"query": "launch", "workspace_id": company["workspace_id"]}).status_code == 403
    for path in ("/api/usage", "/api/integrations", "/api/knowledge/facts", "/api/keys"):
        assert client.get(path, headers=headers).status_code == 403
    assert client.get(f"/api/brains/{agent['id']}/storage", headers=headers).status_code == 403
    assert client.post("/ask", headers=headers, json={"question": "launch", "brain_id": personal["id"]}).status_code == 404
    assert client.delete(f"/api/keys/{created['record']['id']}").status_code == 200
    assert client.post("/ask", headers=headers, json={"question": "launch"}).status_code == 401


class MemoryBucket:
    def __init__(self):
        self.objects = {}

    def put_object(self, *, Bucket, Key, Body):
        self.objects[Key] = Body

    def get_object(self, *, Bucket, Key):
        return {"Body": io.BytesIO(self.objects[Key])}

    def delete_object(self, *, Bucket, Key):
        self.objects.pop(Key, None)


def storage_config():
    return {"provider": "b2", "bucket": "my-private-brain", "endpoint_url": "https://s3.us-west-004.backblazeb2.com",
            "region": "us-west-004", "access_key_id": "bucket-key-id", "secret_access_key": "super-secret-bucket-key"}


def test_cloud_credentials_are_encrypted_and_originals_roundtrip(client, monkeypatch):
    brain = create(client, "agent")
    bucket = MemoryBucket()
    monkeypatch.setattr(object_storage, "_client", lambda *args: bucket)
    result = client.put(f"/api/brains/{brain['id']}/storage", json=storage_config())
    assert result.status_code == 200, result.text
    assert not bucket.objects  # Probe was removed.
    assert "super-secret" not in result.text
    with db.connect() as conn:
        stored = conn.execute("SELECT credentials_encrypted FROM brain_storage").fetchone()["credentials_encrypted"]
    assert "super-secret" not in stored and "bucket-key-id" not in stored
    uploaded = upload(client, brain)
    assert uploaded.status_code == 200
    doc = uploaded.json()["canonical_document_id"]
    assert client.get(f"/api/brains/{brain['id']}/documents/{doc}/original").status_code == 200
    assert all(key.startswith(f"{brain['account_id']}/{brain['workspace_id']}/") for key in bucket.objects)


def test_cloud_failure_never_writes_fallback_or_indexes_proposals(client, monkeypatch, tmp_path):
    brain = create(client, "company")
    bucket = MemoryBucket()
    monkeypatch.setattr(object_storage, "_client", lambda *args: bucket)
    assert client.put(f"/api/brains/{brain['id']}/storage", json=storage_config()).status_code == 200
    def unavailable(*args, **kwargs):
        raise OSError("provider unavailable")
    monkeypatch.setattr(bucket, "put_object", unavailable)
    result = upload(client, brain)
    assert result.status_code == 503
    assert client.get(f"/api/brains/{brain['id']}/documents").json()["documents"] == []
    assert client.get("/api/knowledge/proposals").json()["proposals"] == []
    assert not list((tmp_path / "objects").rglob("*.md"))


@pytest.mark.parametrize("endpoint", ["http://127.0.0.1:8000", "https://169.254.169.254", "https://s3.us-west-004.backblazeb2.com.evil.test", "https://evil@my-bucket.example", "https://s3.us-west-004.backblazeb2.com/path"])
def test_storage_rejects_untrusted_endpoints_before_network(client, monkeypatch, endpoint):
    brain = create(client, "agent")
    def forbidden(*args):
        pytest.fail("Untrusted endpoint reached provider client")
    monkeypatch.setattr(object_storage, "_client", forbidden)
    config = {**storage_config(), "endpoint_url": endpoint}
    assert client.put(f"/api/brains/{brain['id']}/storage", json=config).status_code == 422


def test_missing_master_key_and_failed_verification_do_not_save_credentials(client, monkeypatch):
    brain = create(client, "agent")
    monkeypatch.delenv("HELIO_CREDENTIAL_KEYS")
    assert client.put(f"/api/brains/{brain['id']}/storage", json=storage_config()).status_code == 503
    assert client.get(f"/api/brains/{brain['id']}/storage").json()["storage"]["mode"] == "server"


def test_legacy_company_brain_keeps_original_workspace(client):
    account = client.get("/api/auth/me").json()["account"]["id"]
    old = store.create_brain(account, "company", "Original company")
    pipeline.persist_document(account, chunks=["Original records must survive the brain migration."], title="original")
    listed = client.get("/api/brains").json()["brains"]
    assert listed[0]["id"] == old["id"] and listed[0]["workspace_id"] == account
    assert client.get(f"/api/brains/{old['id']}/documents").json()["documents"][0]["title"] == "original"


def test_device_queries_work_without_graph_or_cloud(client, monkeypatch):
    monkeypatch.setenv("HELIO_LOCAL_MODE", "1")
    monkeypatch.setattr(main, "USE_MOCK", False)
    brain = create(client, "personal")
    assert upload(client, brain).status_code == 200
    assert client.get("/ready").status_code == 200
    assert client.get("/health").status_code == 200
    assert "violet-moon" in client.post("/ask", json={"question": "violet-moon", "brain_id": brain["id"]}).text
    assert client.put(f"/api/brains/{brain['id']}/storage", json=storage_config()).status_code == 409


def test_production_refuses_demo_configuration(client, monkeypatch):
    monkeypatch.setenv("HELIO_ENV", "production")
    with pytest.raises(RuntimeError, match="Production requires"):
        validate_environment()
    monkeypatch.setenv("HELIO_ALLOW_SERVER_STORAGE", "0")
    brain = create(client, "agent")
    assert upload(client, brain).status_code == 503


def test_browser_origin_and_cache_protection(client):
    assert client.post("/api/brains/agent", headers={"Origin": "https://hostile.onrender.com"}).status_code == 403
    assert client.get("/api/brains").headers["cache-control"] == "no-store"


def test_long_document_chunks_are_bounded_without_losing_tail(client):
    brain = create(client, "personal")
    text = "word " * 3000 + "the-final-unique-marker"
    assert upload(client, brain, text).status_code == 200
    with db.tenant_context(brain["account_id"], brain["workspace_id"]), db.connect() as conn:
        chunks = conn.execute("SELECT text FROM document_chunks WHERE workspace_id = ?", (brain["workspace_id"],)).fetchall()
    assert all(len(row["text"]) <= 500 for row in chunks)
    assert any("the-final-unique-marker" in row["text"] for row in chunks)


def test_graph_agent_content_tool_respects_selected_brain(client):
    from app import graph
    personal, company = create(client, "personal"), create(client, "company")
    assert upload(client, personal).status_code == 200
    account_token = graph.set_current_account(personal["account_id"])
    workspace_token = graph.set_current_workspace(company["workspace_id"])
    try:
        assert graph.search_content("violet-moon")["rows"] == []
    finally:
        graph.reset_current_workspace(workspace_token)
        graph.reset_current_account(account_token)


def test_integration_credentials_are_encrypted_and_merge_without_loss(client):
    account_id = client.get("/api/auth/me").json()["account"]["id"]
    saved = store.upsert_integration(account_id, provider="slack", name="Private Slack", config={"bot_token": "private-slack-secret", "channel": "engineering"})
    with db.connect() as conn:
        raw = conn.execute("SELECT config FROM integrations WHERE id = ?", (saved["id"],)).fetchone()["config"]
    assert raw.startswith("fernet:") and "private-slack-secret" not in raw
    changed = store.upsert_integration(account_id, integration_id=saved["id"], provider="slack", name="Private Slack", config={"channel": "product"})
    assert changed["config"]["bot_token"] == "private-slack-secret"
    assert changed["config"]["channel"] == "product"
    response = client.get("/api/integrations")
    assert "private-slack-secret" not in response.text


def test_legacy_process_repository_is_not_exposed_in_production(client, monkeypatch):
    monkeypatch.setenv("HELIO_ENV", "production")
    for path in ("settings", "items", "issues", "pulls"):
        assert client.get(f"/api/repo/{path}").status_code == 404

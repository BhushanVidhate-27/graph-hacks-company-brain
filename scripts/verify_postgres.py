"""Exercise real PostgreSQL/pgvector persistence in a disposable database.

Start deploy/docker-compose.test.yml, then set HELIO_TEST_POSTGRES_URL to the
local test service URL. This script never reuses an existing application DB.
"""

import base64
import os
import json
import time
import sys
import tempfile
import uuid
from pathlib import Path
from urllib.parse import urlparse, urlunparse

import psycopg
from psycopg import sql


def main():
    admin_url = os.environ.get("HELIO_TEST_POSTGRES_URL", "")
    parsed = urlparse(admin_url)
    if parsed.scheme not in {"postgresql", "postgres"} or parsed.hostname not in {"127.0.0.1", "localhost"}:
        raise SystemExit("Supply a loopback HELIO_TEST_POSTGRES_URL for the disposable integration service.")
    database = "helio_verify_" + uuid.uuid4().hex
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    with psycopg.connect(admin_url, autocommit=True) as admin:
        admin.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(database)))
        try:
            with tempfile.TemporaryDirectory(prefix="helio-pg-test-") as directory:
                os.environ.update({
                    "DATABASE_URL": urlunparse(parsed._replace(path="/" + database)),
                    "HELIO_ENV": "test", "HELIO_LOCAL_MODE": "0", "HELIO_COOKIE_SECURE": "0",
                    "HELIO_ALLOW_SERVER_STORAGE": "1", "HELIO_OBJECT_STORAGE_DIR": directory,
                    "USE_MOCK": "1", "HELIO_REQUIRE_AUTH": "1",
                })
                from fastapi.testclient import TestClient
                from app import db, main as api, graph_sync, founder
                db._SCHEMA_READY.clear()
                with TestClient(api.app) as client:
                    signed = client.post("/api/auth/signup", json={"name": "PG verification", "email": "pg@example.test",
                        "password": "local-verification-only", "account_name": "Postgres verification"})
                    assert signed.status_code == 200, signed.text
                    brains = []
                    for kind in ("personal", "agent", "company"):
                        response = client.post(f"/api/brains/{kind}")
                        assert response.status_code == 200, response.text
                        brains.append(response.json()["brain"])
                    personal, agent, company = brains
                    document = client.post(f"/api/brains/{personal['id']}/upload", json={"filename": "pg.md",
                        "content_b64": base64.b64encode(b"The PostgreSQL verification passphrase is amber-orbit.").decode()})
                    assert document.status_code == 200, document.text
                    found = client.post(f"/api/brains/{personal['id']}/retrieve", json={"query": "amber-orbit"})
                    assert found.status_code == 200 and found.json()["results"], found.text
                    assert found.json()["vector_backend"] == "pgvector"
                    assert client.post(f"/api/brains/{company['id']}/retrieve", json={"query": "amber-orbit"}).json()["results"] == []
                    key = client.post(f"/api/brains/{agent['id']}/keys", json={}).json()["key"]
                    assert client.post(f"/api/brains/{personal['id']}/retrieve", headers={"Authorization": f"Bearer {key}"},
                        json={"query": "amber-orbit"}).status_code == 404
                    # Reapplying migrations must preserve uploaded records.
                    db._SCHEMA_READY.clear()
                    assert client.get(f"/api/brains/{personal['id']}/documents").json()["documents"]
                    # Exercise the new portable operations schema, step-up and aggregates.
                    user_id = signed.json()["user"]["id"]
                    mfa_secret = b"disposable-postgres-totp-verification"
                    os.environ["HELIO_FOUNDER_USER_IDS"] = user_id
                    os.environ["HELIO_FOUNDER_TOTP_SECRETS"] = json.dumps({user_id: base64.b32encode(mfa_secret).decode()})
                    code = founder.totp(mfa_secret, int(time.time()//30))
                    assert client.post("/api/founder/unlock", json={"code": code}).status_code == 200
                    overview = client.get("/api/founder/overview?days=7")
                    assert overview.status_code == 200, overview.text
                    assert overview.json()["summary"]["active_users"] == 1
                    assert client.get("/api/founder/accounts?search=pg%40").json()["total"] == 1
                    assert client.post("/api/founder/expenses", json={"category": "hosting", "amount_minor": 100, "currency": "INR", "month": "2026-12"}).status_code == 200
                    login = {"email": "pg@example.test", "password": "local-verification-only"}
                    assert client.post("/api/auth/logout").status_code == 200
                    assert client.post("/api/auth/login", json=login).status_code == 200
                    assert client.get("/api/founder/access").json()["unlocked"] is True
                    wrong_login = {**login, "password": "incorrect-verification-only"}
                    for _ in range(founder.LOGIN_RISK_THRESHOLD):
                        assert client.post("/api/auth/login", json=wrong_login).status_code == 401
                    assert client.get("/api/founder/overview").status_code == 403
                    projection = graph_sync.process_pending(100)
                    assert projection["processed"] > 0 and projection["failed"] == 0, projection
                    print("PostgreSQL/pgvector migrations, isolation, retrieval, keys, founder MFA/analytics and graph projection passed.")
        finally:
            admin.execute(sql.SQL("DROP DATABASE {} WITH (FORCE)").format(sql.Identifier(database)))


if __name__ == "__main__":
    main()

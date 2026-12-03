"""Authenticated brain, storage, document and agent-memory API."""

import base64
import os
from typing import Literal
from urllib.parse import quote

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import Response
from pydantic import BaseModel, Field, SecretStr

from app import analytics, auth, brains, db, knowledge, object_storage, retrieval, store

router = APIRouter(prefix="/api")


class Upload(BaseModel):
    filename: str = Field(min_length=1, max_length=200)
    content_b64: str = Field(min_length=1, max_length=28_000_000)


class Query(BaseModel):
    query: str = Field(min_length=1, max_length=500)
    limit: int = Field(default=8, ge=1, le=50)


class StorageConnection(BaseModel):
    provider: Literal["b2", "r2"]
    bucket: str = Field(min_length=3, max_length=63)
    endpoint_url: str = Field(min_length=8, max_length=200)
    region: str = Field(min_length=1, max_length=40)
    access_key_id: SecretStr
    secret_access_key: SecretStr


class AgentKey(BaseModel):
    name: str = Field(default="Agent memory", min_length=1, max_length=80)


@router.get("/storage/providers")
def storage_providers(request: Request):
    auth.require_identity(request)
    return {"providers": object_storage.PROVIDERS, "local_mode": object_storage.local_mode(),
            "cloud_connections_enabled": bool(os.getenv("HELIO_CREDENTIAL_KEYS"))}


@router.get("/brains")
def list_brains(request: Request):
    identity = auth.require_identity(request)
    return {"brains": [{**brain, "storage": object_storage.status(identity.account["id"], brain["workspace_id"])}
                       for brain in brains.list_for(identity)]}


@router.post("/brains")
def create_company(request: Request):
    return {"ok": True, "brain": brains.create(auth.require_identity(request), "company")}


@router.post("/brains/{kind}")
def create_brain(kind: str, request: Request):
    identity = auth.require_identity(request)
    brain = brains.create(identity, kind)
    store.audit(identity.account["id"], "brain.create", brain["id"], {"kind": kind}, actor=identity.user["id"])
    return {"ok": True, "brain": brain}


@router.get("/brains/{brain_id}/documents")
def documents(brain_id: str, request: Request, limit: int = 50):
    identity = auth.require_identity(request)
    brain = brains.require(identity, brain_id)
    with db.tenant_context(identity.account["id"], brain["workspace_id"]), db.connect() as conn:
        rows = conn.execute(
            "SELECT id, title, status, created_at FROM knowledge_documents WHERE tenant_id = ? AND workspace_id = ? "
            "ORDER BY created_at DESC LIMIT ?", (identity.account["id"], brain["workspace_id"], max(1, min(100, limit))),
        ).fetchall()
    return {"documents": rows}


@router.get("/brains/{brain_id}/documents/{document_id}/original")
def original_document(brain_id: str, document_id: str, request: Request):
    identity = auth.require_identity(request)
    brain = brains.require(identity, brain_id)
    with db.tenant_context(identity.account["id"], brain["workspace_id"]), db.connect() as conn:
        document = conn.execute(
            "SELECT title, object_uri FROM knowledge_documents WHERE tenant_id = ? AND workspace_id = ? AND id = ?",
            (identity.account["id"], brain["workspace_id"], document_id),
        ).fetchone()
    if not document or not document["object_uri"]:
        raise HTTPException(404, "Original document not found.")
    try:
        raw = object_storage.read_bytes(identity.account["id"], brain["workspace_id"], document["object_uri"])
    except object_storage.StorageUnavailable as exc:
        raise HTTPException(503, str(exc)) from exc
    analytics.original_opened(identity, request)
    return Response(raw, media_type="application/octet-stream", headers={
        "Content-Disposition": f"attachment; filename*=UTF-8''{quote(document['title'], safe='')}"})


@router.post("/brains/{brain_id}/upload")
def upload(brain_id: str, req: Upload, request: Request):
    identity = auth.require_identity(request)
    brain = brains.require(identity, brain_id, write=True)
    try:
        raw = base64.b64decode(req.content_b64, validate=True)
        result = knowledge.ingest(identity.account["id"], req.filename, raw, workspace_id=brain["workspace_id"],
                                  create_proposals=brain["kind"] == "company")
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    except object_storage.StorageUnavailable as exc:
        raise HTTPException(503, str(exc)) from exc
    store.audit(identity.account["id"], "knowledge.upload", result["canonical_document_id"],
                {"brain_id": brain_id}, actor=identity.user["id"])
    analytics.action(identity, "upload", request)
    return {"ok": True, **result}


@router.post("/brains/{brain_id}/retrieve")
def retrieve(brain_id: str, req: Query, request: Request):
    identity = auth.require_identity(request)
    brain = brains.require(identity, brain_id)
    result = retrieval.hybrid_search(identity.account["id"], req.query, workspace_id=brain["workspace_id"], limit=req.limit)
    analytics.action(identity, "retrieve", request, activated=bool(result.get("results")))
    return result


@router.get("/brains/{brain_id}/storage")
def storage(brain_id: str, request: Request):
    identity = auth.require_identity(request)
    auth.require_session(identity)
    brain = brains.require(identity, brain_id)
    return {"storage": object_storage.status(identity.account["id"], brain["workspace_id"])}


@router.put("/brains/{brain_id}/storage")
def connect_storage(brain_id: str, req: StorageConnection, request: Request):
    identity = auth.require_identity(request)
    auth.require_session(identity)
    brain = brains.require(identity, brain_id, write=True)
    if brain["kind"] != "personal" and identity.user.get("role") not in {"owner", "admin"}:
        raise HTTPException(403, "Only an owner or admin can change storage.")
    if object_storage.local_mode():
        raise HTTPException(409, "Device mode keeps data local. Connect cloud storage from your hosted account.")
    current = object_storage.status(identity.account["id"], brain["workspace_id"])
    if current.get("mode") == "user_cloud" and any(current.get(k) != getattr(req, k).rstrip("/") for k in ("provider", "bucket", "endpoint_url")):
        raise HTTPException(409, "Storage destination is fixed to preserve original files. Rotate credentials for the same bucket or contact the administrator to migrate it.")
    credentials = (req.access_key_id.get_secret_value().strip(), req.secret_access_key.get_secret_value().strip())
    if not all(credentials) or any(len(value) > 512 for value in credentials):
        raise HTTPException(422, "Enter a valid application key ID and secret.")
    try:
        result = object_storage.connect_storage(identity.account["id"], brain["workspace_id"], provider=req.provider,
                    bucket=req.bucket, endpoint_url=req.endpoint_url, region=req.region,
                    access_key_id=credentials[0], secret_access_key=credentials[1])
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(503, str(exc)) from exc
    store.audit(identity.account["id"], "storage.connect", brain_id, {"provider": req.provider}, actor=identity.user["id"])
    analytics.record("feature_used", identity=identity, feature="storage", request=request)
    return {"ok": True, "storage": result}


@router.post("/brains/{brain_id}/keys")
def agent_key(brain_id: str, req: AgentKey, request: Request):
    identity = auth.require_identity(request)
    auth.require_session(identity)
    brain = brains.require(identity, brain_id, write=True)
    if brain["kind"] != "agent":
        raise HTTPException(422, "Agent keys can only access agent brains.")
    key, record = store.create_api_key(identity.account["id"], identity.user["id"], req.name, workspace_id=brain["workspace_id"])
    store.audit(identity.account["id"], "agent.key.create", record["id"], {"brain_id": brain_id}, actor=identity.user["id"])
    analytics.record("feature_used", identity=identity, feature="agent_key", request=request)
    return {"ok": True, "key": key, "record": record, "brain_id": brain_id, "workspace_id": brain["workspace_id"]}

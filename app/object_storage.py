"""Original files in user-owned B2/R2 buckets or explicitly configured local storage."""

from __future__ import annotations

import hashlib
import os
import re
import secrets
from pathlib import Path
from urllib.parse import urlparse

from app import db, store, vault


class StorageUnavailable(RuntimeError):
    pass


PROVIDERS = [
    {"id": "b2", "name": "Backblaze B2", "url": "https://www.backblaze.com/cloud-storage/pricing"},
    {"id": "r2", "name": "Cloudflare R2", "url": "https://developers.cloudflare.com/r2/pricing/"},
]


def local_mode() -> bool:
    return os.getenv("HELIO_LOCAL_MODE", "0") == "1"


def _local_dir() -> Path:
    return Path(os.getenv("HELIO_OBJECT_STORAGE_DIR", "data/object-storage"))


def _settings(account_id: str, workspace_id: str) -> dict | None:
    with db.connect() as conn:
        return conn.execute("SELECT * FROM brain_storage WHERE account_id = ? AND workspace_id = ?",
                            (account_id, workspace_id)).fetchone()


def status(account_id: str, workspace_id: str) -> dict:
    settings = _settings(account_id, workspace_id)
    if settings:
        return {"mode": "user_cloud", "configured": True, **{k: settings[k] for k in
                ("provider", "bucket", "endpoint_url", "region", "verified_at")}}
    if local_mode():
        return {"mode": "device", "configured": True, "provider": "local"}
    if os.getenv("HELIO_OBJECT_STORAGE_S3_BUCKET", "").strip():
        return {"mode": "managed", "configured": True, "provider": "s3"}
    allowed = os.getenv("HELIO_ALLOW_SERVER_STORAGE", "1" if os.getenv("HELIO_ENV") != "production" else "0") == "1"
    return {"mode": "server" if allowed else "unconfigured", "configured": allowed, "provider": "local" if allowed else None}


def validate_config(provider: str, bucket: str, endpoint_url: str, region: str) -> None:
    parsed = urlparse(endpoint_url)
    host = parsed.hostname or ""
    patterns = {"b2": r"s3\.[a-z0-9-]+\.backblazeb2\.com", "r2": r"[a-f0-9]{32}\.r2\.cloudflarestorage\.com"}
    if (provider not in patterns or parsed.scheme != "https" or parsed.username or parsed.password
            or parsed.port not in (None, 443) or parsed.path not in ("", "/") or parsed.query or parsed.fragment
            or not re.fullmatch(patterns[provider], host)):
        raise ValueError("Use the provider's HTTPS S3 endpoint (B2 region or R2 account endpoint).")
    if not re.fullmatch(r"[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]", bucket) or ".." in bucket:
        raise ValueError("Enter a valid bucket name (3–63 lowercase letters, numbers, dots or hyphens).")
    if not re.fullmatch(r"[a-z0-9-]{1,40}", region):
        raise ValueError("Enter a valid region; use auto for R2.")


def _client(settings: dict, credentials: dict):
    import boto3
    from botocore.config import Config

    return boto3.client("s3", endpoint_url=settings["endpoint_url"], region_name=settings["region"],
                        aws_access_key_id=credentials["access_key_id"], aws_secret_access_key=credentials["secret_access_key"],
                        config=Config(signature_version="s3v4", connect_timeout=5, read_timeout=15,
                                      retries={"max_attempts": 2}, s3={"addressing_style": "path"},
                                      request_checksum_calculation="when_required", response_checksum_validation="when_required"))


def connect_storage(account_id: str, workspace_id: str, *, provider: str, bucket: str,
                    endpoint_url: str, region: str, access_key_id: str, secret_access_key: str) -> dict:
    validate_config(provider, bucket, endpoint_url, region)
    credentials = {"access_key_id": access_key_id, "secret_access_key": secret_access_key}
    encrypted = vault.seal(credentials)
    settings = {"provider": provider, "bucket": bucket, "endpoint_url": endpoint_url.rstrip("/"), "region": region}
    key = f"{account_id}/{workspace_id}/.helio-check/{secrets.token_hex(12)}"
    probe = secrets.token_bytes(32)
    try:
        client = _client(settings, credentials)
        client.put_object(Bucket=bucket, Key=key, Body=probe)
        result = client.get_object(Bucket=bucket, Key=key)
        body = result["Body"]
        try:
            if body.read(33) != probe:
                raise StorageUnavailable("Storage verification failed.")
        finally:
            body.close()
        client.delete_object(Bucket=bucket, Key=key)
    except Exception as exc:
        raise StorageUnavailable("Could not verify storage. Check the endpoint, private bucket, and read/write/delete permissions.") from exc
    now = store.now_iso()
    with db.connect() as conn:
        conn.execute(
            "INSERT INTO brain_storage (workspace_id, account_id, provider, bucket, endpoint_url, region, "
            "credentials_encrypted, verified_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) "
            "ON CONFLICT(workspace_id) DO UPDATE SET provider = excluded.provider, bucket = excluded.bucket, "
            "endpoint_url = excluded.endpoint_url, region = excluded.region, credentials_encrypted = excluded.credentials_encrypted, "
            "verified_at = excluded.verified_at, updated_at = excluded.updated_at",
            (workspace_id, account_id, provider, bucket, settings["endpoint_url"], region, encrypted, now, now),
        )
    return status(account_id, workspace_id)


def save_bytes(tenant_id: str, workspace_id: str, filename: str, raw: bytes) -> str:
    store.resolve_workspace_id(tenant_id, workspace_id)
    safe_name = re.sub(r"[^\w.()-]", "_", (filename or "upload").replace("\\", "/").split("/")[-1])[:200] or "upload"
    digest = hashlib.sha256(raw).hexdigest()
    key = f"{tenant_id}/{workspace_id}/{digest}/{safe_name}"
    settings = _settings(tenant_id, workspace_id)
    mode = status(tenant_id, workspace_id)
    if settings:
        try:
            client = _client(settings, vault.unseal(settings["credentials_encrypted"]))
            client.put_object(Bucket=settings["bucket"], Key=key, Body=raw)
            return f"s3://{settings['bucket']}/{key}"
        except Exception as exc:
            raise StorageUnavailable("Cloud upload failed. Your document was not indexed; retry after checking storage.") from exc
    if mode["provider"] == "s3":
        try:
            import boto3
            bucket = os.environ["HELIO_OBJECT_STORAGE_S3_BUCKET"]
            boto3.client("s3").put_object(Bucket=bucket, Key=key, Body=raw)
            return f"s3://{bucket}/{key}"
        except Exception as exc:
            raise StorageUnavailable("Managed storage is unavailable.") from exc
    if not mode["configured"]:
        raise StorageUnavailable("Connect your own cloud storage before uploading documents.")
    path = _local_dir() / key
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(f".{path.name}.{secrets.token_hex(8)}.tmp")
    try:
        temporary.write_bytes(raw)
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)
    return path.resolve().as_uri()


def read_bytes(account_id: str, workspace_id: str, uri: str) -> bytes:
    """Read a canonical document URI only within its authenticated namespace."""
    store.resolve_workspace_id(account_id, workspace_id)
    parsed = urlparse(uri)
    namespace = f"{account_id}/{workspace_id}/"
    try:
        if parsed.scheme == "file":
            from urllib.parse import unquote
            path = Path(unquote(parsed.path)).resolve()
            root = (_local_dir() / account_id / workspace_id).resolve()
            if not path.is_relative_to(root):
                raise StorageUnavailable("Original document is outside its workspace.")
            return path.read_bytes()
        if parsed.scheme != "s3" or not parsed.path.lstrip("/").startswith(namespace):
            raise StorageUnavailable("Invalid original document location.")
        settings = _settings(account_id, workspace_id)
        if settings:
            if settings["bucket"] != parsed.netloc:
                raise StorageUnavailable("Reconnect the original document's bucket.")
            client = _client(settings, vault.unseal(settings["credentials_encrypted"]))
        else:
            if os.getenv("HELIO_OBJECT_STORAGE_S3_BUCKET") != parsed.netloc:
                raise StorageUnavailable("Original storage is unavailable.")
            import boto3
            client = boto3.client("s3")
        result = client.get_object(Bucket=parsed.netloc, Key=parsed.path.lstrip("/"))
        body = result["Body"]
        try:
            raw = body.read(20 * 1024 * 1024 + 1)
            if len(raw) > 20 * 1024 * 1024:
                raise StorageUnavailable("Original document exceeds the download limit.")
            return raw
        finally:
            body.close()
    except Exception as exc:
        raise StorageUnavailable("Original document could not be read. Check its storage connection.") from exc

"""Fail closed on production misconfiguration before accepting requests."""

import os
from urllib.parse import urlparse

from app import db, vault


def validate_environment() -> None:
    if os.getenv("HELIO_ENV") != "production":
        return
    errors = []
    if os.getenv("USE_MOCK", "1") != "0":
        errors.append("USE_MOCK=0")
    if db.backend() != "postgres":
        errors.append("a PostgreSQL DATABASE_URL")
    if os.getenv("HELIO_REQUIRE_AUTH") != "1":
        errors.append("HELIO_REQUIRE_AUTH=1")
    if os.getenv("HELIO_LOCAL_MODE", "0") == "1":
        errors.append("HELIO_LOCAL_MODE=0")
    if os.getenv("HELIO_ALLOW_LOCAL_BILLING", "0") == "1":
        errors.append("HELIO_ALLOW_LOCAL_BILLING=0")
    if os.getenv("HELIO_COOKIE_SECURE") != "1":
        errors.append("HELIO_COOKIE_SECURE=1")
    url = urlparse(os.getenv("HELIO_APP_URL", ""))
    if url.scheme != "https" or not url.hostname or url.username or url.query or url.fragment:
        errors.append("an HTTPS HELIO_APP_URL")
    try:
        vault.cipher()
    except RuntimeError:
        errors.append("a valid HELIO_CREDENTIAL_KEYS master key")
    if errors:
        raise RuntimeError("Production requires: " + ", ".join(errors))

"""Authenticated credential encryption. The deployment owns the master key."""

import json
import os

from cryptography.fernet import Fernet, InvalidToken, MultiFernet


def cipher() -> MultiFernet:
    keys = [k.strip() for k in os.getenv("HELIO_CREDENTIAL_KEYS", "").split(",") if k.strip()]
    if not keys:
        raise RuntimeError("Set HELIO_CREDENTIAL_KEYS before connecting cloud storage.")
    try:
        return MultiFernet([Fernet(key.encode("ascii")) for key in keys])
    except (ValueError, UnicodeError) as exc:
        raise RuntimeError("HELIO_CREDENTIAL_KEYS must contain Fernet keys.") from exc


def seal(value: dict) -> str:
    return cipher().encrypt(json.dumps(value).encode()).decode("ascii")


def unseal(value: str) -> dict:
    try:
        return json.loads(cipher().decrypt(value.encode("ascii")))
    except (InvalidToken, ValueError) as exc:
        raise RuntimeError("Cloud credentials cannot be decrypted; restore the credential key.") from exc

"""Preview/apply service-level founder settings without printing secrets.

Uses the authenticated Render CLI's workspace/credential (or RENDER_API_KEY).
Updates only two individual keys, never the full environment collection.
Does not deploy or restart a service. Do not use for group-managed founder keys.
"""
import argparse
import base64
import json
import os
from pathlib import Path
import re
import subprocess

import certifi
import httpx
import yaml


def enrollment(path: Path):
    path = path.expanduser().resolve()
    if path.is_relative_to(Path(__file__).resolve().parents[1]):
        raise ValueError("Keep the enrollment file outside the repository.")
    if os.name != "nt" and path.stat().st_mode & 0o077:
        raise ValueError("Enrollment file must be private: run chmod 600 on it.")
    data = json.loads(path.read_text())
    user_id, secret = data.get("user_id", ""), data.get("authenticator_secret", "")
    if not isinstance(user_id, str) or not re.fullmatch(r"usr_[A-Za-z0-9_-]{8,100}", user_id):
        raise ValueError("Enrollment has an invalid user ID.")
    if not isinstance(secret, str) or not re.fullmatch(r"[A-Z2-7]+", secret) or len(base64.b32decode(secret+"="*(-len(secret)%8))) < 20:
        raise ValueError("Enrollment has an invalid authenticator secret.")
    return user_id, secret


def merged(user_id, secret, ids_value, secrets_value):
    ids = {v.strip() for v in ids_value.split(",") if v.strip()}
    existing = json.loads(secrets_value or "{}")
    if not isinstance(existing, dict) or any(not isinstance(v, str) for v in existing.values()):
        raise ValueError("Existing founder secret configuration is invalid; nothing was changed.")
    if user_id in existing and existing[user_id] != secret:
        raise ValueError("This user already has a different authenticator secret. Rotation requires a separate recovery procedure.")
    existing[user_id] = secret
    ids.add(user_id)
    return {"HELIO_FOUNDER_TOTP_SECRETS": json.dumps(existing, separators=(",", ":")), "HELIO_FOUNDER_USER_IDS": ",".join(sorted(ids))}


def configure(client, service_id, workspace_id, user_id, secret, *, apply=False):
    def get(path, *, optional=False):
        response = client.get(path)
        if optional and response.status_code == 404:
            return {"value": ""}
        if response.status_code != 200:
            raise ValueError(f"Render read failed (HTTP {response.status_code}); secret responses were not printed.")
        return response.json()
    service = get("/services/"+service_id)
    if service.get("ownerId") != workspace_id:
        raise ValueError("The service is outside the active Render CLI workspace. Nothing was changed.")
    root = "/services/"+service_id+"/env-vars/"
    keys = ["HELIO_FOUNDER_USER_IDS", "HELIO_FOUNDER_TOTP_SECRETS"]
    current = {key: get(root+key, optional=True).get("value", "") for key in keys}
    values = merged(user_id, secret, current[keys[0]], current[keys[1]])
    if apply:
        # Store the MFA key first; grant the new ID only after that succeeds.
        for key, value in values.items():
            response = client.put(root+key, json={"value": value})
            if response.status_code != 200:
                raise ValueError(f"Could not save {key} (HTTP {response.status_code}). Earlier keys may be saved; no deployment was started.")
        for key, value in values.items():
            if get(root+key).get("value") != value:
                raise ValueError("Saved settings could not be verified. No deployment was started.")
    return service.get("name", service_id)


def main():
    parser = argparse.ArgumentParser(description="Preview or save Mapple founder settings to Render")
    parser.add_argument("--enrollment", type=Path, default=Path.home()/"mapple-founder-enrollment.json")
    parser.add_argument("--service", required=True)
    parser.add_argument("--apply", action="store_true", help="Save only the two founder variables; no deploy")
    args = parser.parse_args()
    try:
        if not re.fullmatch(r"srv-[a-z0-9]+", args.service):
            raise ValueError("Use a Render service ID starting with srv-.")
        user_id, secret = enrollment(args.enrollment)
        result = subprocess.run(["render", "workspace", "current", "--output", "json"], capture_output=True, text=True, timeout=30)
        if result.returncode:
            raise ValueError("Authenticate with render login and select the intended workspace first.")
        workspace_id = json.loads(result.stdout)["id"]
        token = os.getenv("RENDER_API_KEY", "")
        if not token:
            config_dir = Path(os.getenv("RENDER_CLI_CONFIG_DIR", str(Path.home()/".render")))
            config = yaml.safe_load((config_dir/"cli.yaml").read_text())
            token = (config.get("api") or {}).get("key", "")
        if not token:
            raise ValueError("No Render credential found. Run render login.")
        with httpx.Client(base_url="https://api.render.com/v1", headers={"Authorization": "Bearer "+token}, verify=certifi.where(), timeout=30) as client:
            name = configure(client, args.service, workspace_id, user_id, secret, apply=args.apply)
        print(("Saved and verified" if args.apply else "Preview only; ready to save")+f": the two founder variables for {name} ({args.service}).")
        print("Existing service-level founders and unrelated variables are preserved. No secret values were printed.")
        print("No deployment was started. Configure durable DATABASE_URL before deploying: ephemeral SQLite can lose accounts and invalidate this enrollment.")
    except (ValueError, OSError, KeyError, TypeError, subprocess.SubprocessError, httpx.HTTPError):
        # Keep response/config/credential contents out of tracebacks and logs.
        raise SystemExit("Founder setup did not complete. Check the enrollment file, Render login/workspace, service ID and existing founder configuration. No secret contents were printed.")


if __name__ == "__main__":
    main()

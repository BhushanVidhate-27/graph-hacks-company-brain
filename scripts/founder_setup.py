"""Generate one founder's MFA enrollment privately; never grants access itself.

Run with the existing user ID shown on /founder. The output must be outside the
repository. Import its secret into an authenticator and its env values into the
deployment's secret manager, merging any existing founder entries.
"""
import argparse
import base64
import json
import os
from pathlib import Path
import re
import secrets
from urllib.parse import urlencode, quote


def main():
    parser = argparse.ArgumentParser(description="Create private Mapple founder MFA enrollment")
    parser.add_argument("--user-id", required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if not re.fullmatch(r"usr_[A-Za-z0-9_-]{8,100}", args.user_id):
        parser.error("Use the existing user ID from your account's /founder page.")
    output = args.output.expanduser().resolve()
    if output.is_relative_to(Path(__file__).resolve().parents[1]):
        parser.error("Keep founder secrets outside the repository.")
    secret = base64.b32encode(secrets.token_bytes(32)).decode().rstrip("=")
    uri = "otpauth://totp/" + quote("Mapple:"+args.user_id, safe="") + "?" + urlencode({"secret": secret, "issuer": "Mapple", "algorithm": "SHA1", "digits": 6, "period": 30})
    enrollment = {"user_id": args.user_id, "authenticator_secret": secret, "authenticator_uri": uri,
        "environment": {"HELIO_FOUNDER_USER_IDS": args.user_id, "HELIO_FOUNDER_TOTP_SECRETS": json.dumps({args.user_id: secret})}}
    # Exclusive create prevents clobbering a prior key; mode 0600 from the start.
    fd = os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w") as stream:
        json.dump(enrollment, stream, indent=2)
        stream.write("\n")
    print(f"Private enrollment saved to {output}. No deployment settings were changed.")


if __name__ == "__main__":
    main()

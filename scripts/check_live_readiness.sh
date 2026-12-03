#!/usr/bin/env bash
set -euo pipefail

curl --fail --silent --show-error \
  --connect-timeout 10 --max-time 75 \
  --retry 2 --retry-delay 5 --retry-max-time 105 \
  --header 'Cache-Control: no-cache' \
  --user-agent 'Mapple readiness monitor' \
  'https://helio-brain.onrender.com/ready' |
  python3 -c '
import json
import sys

try:
    payload = json.load(sys.stdin)
except ValueError:
    sys.exit("Mapple did not return a JSON readiness response.")

if not isinstance(payload, dict) or payload.get("status") != "ready":
    sys.exit("Mapple reported an unhealthy readiness status.")
print("Mapple is ready.")
'

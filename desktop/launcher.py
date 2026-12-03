"""Local Mapple: native webview + loopback FastAPI + a device-owned SQLite DB.

Run from the repository with: python desktop/launcher.py
Use --browser to run without the optional native webview dependency.
"""

from __future__ import annotations

import argparse
import os
import socket
import sys
import threading
import time
from pathlib import Path


def data_directory() -> Path:
    # Retain legacy paths so renaming the app does not hide existing local data.
    if override := os.getenv("HELIO_DESKTOP_DATA_DIR"):
        return Path(override).expanduser().resolve()
    if sys.platform == "darwin":
        return Path.home() / "Library" / "Application Support" / "Helio"
    if sys.platform == "win32":
        return Path(os.getenv("LOCALAPPDATA", str(Path.home() / "AppData" / "Local"))) / "Helio"
    return Path(os.getenv("XDG_DATA_HOME", str(Path.home() / ".local" / "share"))) / "helio"


def configure(data_dir: Path, site_dir: Path, port: int) -> None:
    data_dir.mkdir(parents=True, exist_ok=True, mode=0o700)
    values = {
        "HELIO_ENV": "desktop", "DATABASE_URL": "", "USE_MOCK": "0", "HELIO_LOCAL_MODE": "1",
        "HELIO_DB_PATH": str(data_dir / "helio.db"), "HELIO_OBJECT_STORAGE_DIR": str(data_dir / "objects"),
        "HELIO_SITE_DIR": str(site_dir), "HELIO_REQUIRE_AUTH": "1", "HELIO_COOKIE_SECURE": "0",
        "HELIO_APP_URL": f"http://127.0.0.1:{port}", "HELIO_ALLOW_LOCAL_BILLING": "0",
        "HELIO_OBJECT_STORAGE_S3_BUCKET": "", "CORS_ALLOW_ORIGINS": "",
        "GROQ_API_KEY": "", "GROQ_API_KEY_2": "", "ANTHROPIC_API_KEY": "",
        "STRIPE_SECRET_KEY": "", "STRIPE_WEBHOOK_SECRET": "", "RAZORPAY_KEY_ID": "",
        "RAZORPAY_KEY_SECRET": "", "RAZORPAY_WEBHOOK_SECRET": "", "RAZORPAY_PAYMENT_PAGE": "",
        "RAZORPAY_PAYMENT_LINK_STARTER": "", "RAZORPAY_PAYMENT_LINK_PROFESSIONAL": "",
    }
    os.environ.update(values)


def main() -> None:
    parser = argparse.ArgumentParser(description="Mapple personal brain for this device")
    parser.add_argument("--browser", action="store_true", help="Open in the default browser instead of a native window")
    parser.add_argument("--no-open", action="store_true", help="Run the local API without opening a window")
    parser.add_argument("--port", type=int, default=0, help="Optional loopback port; the default chooses an unused port")
    args = parser.parse_args()
    root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parents[1]))
    site = root / "site" if getattr(sys, "frozen", False) else root / "helio-front" / ".output" / "public"
    if not any((site / filename).exists() for filename in ("_shell.html", "index.html")):
        raise SystemExit("Build the frontend first: cd helio-front && npm ci && npm run build")
    sys.path.insert(0, str(root))
    # Bind the socket before starting the API, avoiding a port-selection race.
    listener = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    listener.bind(("127.0.0.1", args.port))
    listener.listen(128)
    port = listener.getsockname()[1]
    configure(data_directory(), site, port)
    # app.serve also mounts mock/; the bundle contains the public demo fixture.
    os.chdir(root)
    from app.serve import app
    from starlette.middleware.trustedhost import TrustedHostMiddleware
    import uvicorn
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])
    server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning", proxy_headers=False))
    thread = threading.Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True)
    thread.start()
    try:
        deadline = time.monotonic() + 20
        while not server.started:
            if not thread.is_alive() or time.monotonic() > deadline:
                raise RuntimeError("The local backend did not start. Check the Mapple data folder permissions.")
            time.sleep(0.05)
        url = f"http://127.0.0.1:{port}/account"
        print(f"Mapple local brain: {url}", flush=True)
        if args.no_open:
            thread.join()
        elif args.browser:
            import webbrowser
            webbrowser.open(url)
            thread.join()
        else:
            import webview
            webview.create_window("Mapple · Personal brain", url, width=1180, height=820, min_size=(760, 600))
            webview.start(private_mode=False, storage_path=str(data_directory() / "webview"))
    except KeyboardInterrupt:
        pass
    finally:
        server.should_exit = True
        thread.join(timeout=10)
        listener.close()


if __name__ == "__main__":
    main()

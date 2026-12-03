# Mapple for macOS and Windows

This launcher runs the same React app and FastAPI backend on a randomly assigned
loopback port. Personal documents and searchable SQLite records stay on the
device. No hosted database, FalkorDB server, cloud bucket or model API is required
for source search. Device mode disables cloud-storage connection and model keys.
Create a local account on first use; it is separate from any hosted Mapple account.

The launcher bundles the selected `helio-front/.output/public` website and
application. The launcher and backend do not depend on its visual design.
The previous unsigned Apple Silicon development build was moved to the external
recovery copy during repository cleanup. Rebuild from the maintained frontend
using the commands below; no signed/notarized installer is shipped in source.
A Windows executable has not been verified on this Mac. The manual `Build
desktop apps` GitHub Actions workflow builds each platform on its own runner.

## Run from source

Build the frontend from `helio-front/` with `npm ci` and `npm run build`. From
`desktop/`, install dependencies into the project’s virtual environment:

```sh
python -m pip install -r requirements.txt
```

From the project root:

```sh
python desktop/launcher.py
```

`--browser` uses a browser window instead of a native webview. `--no-open`
starts the local backend and prints its URL without opening any GUI. Only
`127.0.0.1` is bound, and Host/origin checks protect browser requests.
Use `--port 8081` to keep a fixed local development URL.

## Package

After building the frontend and installing desktop dependencies, run this on
each target operating system from the repository root:

```sh
pyinstaller --noconfirm desktop/helio.spec
```

On macOS this produces `dist/Mapple.app`; on Windows it produces
`dist/Mapple/Mapple.exe` with its support directory. PyInstaller does not
cross-compile: build Windows on Windows and each Mac architecture on a matching
Mac runner. Windows needs Microsoft Edge WebView2 Runtime. macOS releases need
Developer ID signing/notarization; Windows releases should be signed. The
repository contains build sources, not signed installers or an auto-updater.

## Local data

- macOS: `~/Library/Application Support/Helio/`
- Windows: `%LOCALAPPDATA%\Helio\`
- Linux/browser mode: `$XDG_DATA_HOME/helio/` or `~/.local/share/helio/`

Override with `HELIO_DESKTOP_DATA_DIR`. Back up the whole data directory while
the app is closed, or use SQLite’s backup API for a live database snapshot.
The SQLite database is not encrypted by this launcher. Use OS full-disk
encryption and your normal device backups. Losing the local account password
has no hosted recovery path yet. Local and hosted brains do not automatically
sync with one another.

# Build on the target OS: pyinstaller --noconfirm desktop/helio.spec
from pathlib import Path
from PyInstaller.utils.hooks import collect_submodules, collect_data_files
import sys

root = Path(SPECPATH).parent
a = Analysis(
    [str(root / 'desktop' / 'launcher.py')], pathex=[str(root)],
    datas=[(str(root / 'helio-front' / '.output' / 'public'), 'site'), (str(root / 'mock'), 'mock')] + collect_data_files('webview'),
    hiddenimports=collect_submodules('app') + collect_submodules('uvicorn') + ['webview'],
    excludes=['PyQt5', 'PyQt6', 'PySide2', 'PySide6'],
)
pyz = PYZ(a.pure)
exe = EXE(pyz, a.scripts, [], exclude_binaries=True, name='Mapple', console=False)
collection = COLLECT(exe, a.binaries, a.datas, strip=False, upx=False, name='Mapple')
if sys.platform == 'darwin':
    app = BUNDLE(collection, name='Mapple.app', bundle_identifier='app.helio.brain',
                 info_plist={'NSHighResolutionCapable': True, 'CFBundleDisplayName': 'Mapple'})

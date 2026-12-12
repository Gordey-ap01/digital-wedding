"""Build the portable Windows x64 hall package for LUMÉ · Gordey_ap01."""
from pathlib import Path
from hashlib import sha256
from urllib.request import urlopen
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".tmp"
OUTPUT = ROOT / "LUME-Games-50-Windows-x64.zip"
NODE = "v24.24.0"


def checked(name, url, digest):
    path = CACHE / name
    if not path.exists():
        with urlopen(url, timeout=150) as r:
            data = r.read()
        if sha256(data).hexdigest() != digest:
            raise ValueError(f"Unexpected digest of {name}")
        path.write_bytes(data)
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected digest of {name} in cache")
    return path


def build():
    CACHE.mkdir(exist_ok=True)
    node = checked("portable.exe", f"https://nodejs.org/dist/{NODE}/win-x64/node.exe",
                   "48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e")
    license_file = checked("portable-license.txt", f"https://raw.githubusercontent.com/nodejs/node/{NODE}/LICENSE",
                           "0d3371e921ea91519c5fb046f169eb2fb3ac3a9cee53d06a7e87604425dc491b")
    if not (ROOT / 'node_modules/ws/LICENSE').is_file():
        raise SystemExit("Install dependencies first with npm ci")
    with ZipFile(OUTPUT, 'w', compression=ZIP_DEFLATED, compresslevel=6) as z:
        def add(src, dst):
            z.write(src, 'LUME-Games-50/' + dst)
        for folder in ('site', 'node_modules/ws'):
            for path in sorted((ROOT / folder).rglob('*')):
                if path.is_file() and not path.is_symlink() and not path.name.startswith('.'):
                    add(path, path.relative_to(ROOT).as_posix())
        for name in ('scripts/hall.mjs', 'GAMES.md', 'ASSETS.md', 'package.json', 'package-lock.json'):
            add(ROOT / name, name)
        cmd = (ROOT / 'START-GAMES.cmd').read_text(encoding="utf-8").replace('\n', '\r\n')
        z.writestr('LUME-Games-50/START-GAMES.cmd', cmd)
        add(node, 'runtime/node.exe')
        add(license_file, 'runtime/LICENSE.txt')
    with ZipFile(OUTPUT) as z:
        assert z.testzip() is None
    print(OUTPUT.name, OUTPUT.stat().st_size, sha256(OUTPUT.read_bytes()).hexdigest())


if __name__ == '__main__':
    build()

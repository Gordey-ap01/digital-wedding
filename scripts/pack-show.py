"""Portable LUMÉ · Весь зал · Gordey_ap01"""
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
from portable import CACHE, NODE, ROOT, checked

CACHE.mkdir(exist_ok=True)
node = checked('portable.exe', f'https://nodejs.org/dist/{NODE}/win-x64/node.exe',
               '48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e')
license_file = checked('portable-license.txt', f'https://raw.githubusercontent.com/nodejs/node/{NODE}/LICENSE',
                       '0d3371e921ea91519c5fb046f169eb2fb3ac3a9cee53d06a7e87604425dc491b')
out = ROOT / 'LUME-Crowd-Windows-x64.zip'
fixed = ['package.json', 'package-lock.json', 'SHOW.md', 'scripts/crowd.mjs',
         'site/crowd.html', 'site/crowd-study.html', 'site/assets/mark.svg',
         'site/assets/grandprix.webp', 'site/assets/manrope-latin.woff2',
         'site/assets/manrope-cyrillic.woff2', 'site/assets/manrope-OFL.txt',
         'site/games/vendor/qr.mjs', 'site/games/vendor/qr-LICENSE.txt',
         'node_modules/hostc/dist/hostc.mjs', 'node_modules/hostc/LICENSE',
         'node_modules/hostc/package.json']
with ZipFile(out, 'w', compression=ZIP_DEFLATED, compresslevel=6) as z:
    prefix = 'LUME-Crowd/'
    z.write(node, prefix+'runtime/node.exe')
    z.write(license_file, prefix+'runtime/LICENSE.txt')
    for f in fixed:
        z.write(ROOT / f, prefix+f)
    for folder in ['node_modules/ws', 'node_modules/uqr', 'site/crowd']:
        for path in sorted((ROOT / folder).rglob('*')):
            if path.is_file() and not path.is_symlink() and not path.name.startswith('.'):
                z.write(path, prefix+path.relative_to(ROOT).as_posix())
    cmd = (ROOT / 'START-SHOW.cmd').read_text(encoding="utf-8").replace('\n', '\r\n')
    z.writestr(prefix+'START-SHOW.cmd', cmd)
    z.writestr(prefix+'СТАРТ.txt', ('LUMÉ · Gordey_ap01\r\n\r\n'
        '1. Полностью распакуйте архив. Запустите START-SHOW.cmd двойным щелчком.\r\n'
        '2. В браузере нажмите «Подключить зал». Нужен интернет.\r\n'
        '3. Покажите QR через «Окно проектора». Ждите двух цветов, затем «Старт».\r\n'
        '4. Без сети запустите файл «site/crowd/goose.mp4». Гости повторяют движения.\r\n'
        '5. Перед заказом прочтите SHOW.md и протестируйте телефоны в зале.\r\n').encode('utf-8-sig'))
with ZipFile(out) as z:
    assert z.testzip() is None
print(out.name, out.stat().st_size, sha256(out.read_bytes()).hexdigest())

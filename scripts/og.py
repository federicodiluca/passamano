"""Genera public/og.png (anteprima per WhatsApp e social) dall'HTML qui sotto.
Uso: python3 scripts/og.py  (serve playwright con chromium)"""
import re, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'src/components/Icon.tsx').read_text()
icon = lambda n: re.search(rf"\n  {n}:\s*\n?\s*'([^']+)'", src).group(1)
svg = lambda n, c, s=46: f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="{icon(n)}"/></svg>'
fonts = root / 'node_modules'
giochi = [('maschera', '#ff7a6b', 'Impostore'), ('luna', '#7cc6ff', 'Lupi'), ('fronte', '#ffd166', 'Chi sono?'),
          ('storie', '#b993ff', "Cos'è successo?"), ('vietato', '#ff6b8a', 'Acqua in bocca'), ('carte', '#c9a7ff', 'Tre round'),
          ('lettera', '#6fd6a2', 'Nomi, cose, città'), ('onda', '#ff9f6b', 'Sulla stessa onda')]
chips = ''.join(f'<div class="g" style="--c:{c}">{svg(n, c, 28)}<span>{t}</span></div>' for n, c, t in giochi)
html = f"""<!doctype html><html><head><style>
@font-face {{ font-family: B; src: url('file://{fonts}/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2'); font-weight: 200 800; }}
@font-face {{ font-family: A; src: url('file://{fonts}/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2'); }}
body {{ margin:0; width:1200px; height:630px; background: radial-gradient(120% 90% at 20% -10%, #2f2648 0%, #15131c 60%); color:#f3eee6; font-family:A; overflow:hidden; }}
.w {{ padding: 52px 70px; }}
.logo {{ width:110px; height:110px; border-radius:32px; background:#f2b544; display:grid; place-items:center; transform:rotate(-6deg); }}
h1 {{ font: 800 96px/1 B; margin: 26px 0 10px; letter-spacing:-2px; }}
p {{ font-size: 32px; color:#a69fb4; margin:0 0 30px; }}
.gg {{ display:flex; gap:12px; flex-wrap:wrap; }}
.g {{ display:flex; align-items:center; gap:12px; padding:14px 22px 14px 16px; border-radius:20px; background:#24202f; border:2px solid color-mix(in srgb, var(--c) 45%, transparent); font: 700 24px B; }}
</style></head><body><div class="w">
<div class="logo">{svg('logo', '#2a1d05', 70)}</div>
<h1>Passamano</h1><p>Giochi di gruppo con un solo telefono</p>
<div class="gg">{chips}</div></div></body></html>"""
tmp = root / 'scripts/.og.html'
tmp.write_text(html)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = br.new_page(viewport={'width': 1200, 'height': 630})
    pg.goto(tmp.as_uri()); pg.wait_for_timeout(500)
    pg.screenshot(path=str(root / 'public/og.png'))
    br.close()
tmp.unlink()
print('ok')

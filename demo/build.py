"""Genera la demo di un cliente dall'Orbita base: python3 demo/build.py zencolor   (o roots, o tutte: python3 demo/build.py)
Legge index.html della radice e sostituisce interi i blocchi di dati (const NOME=...) con quelli di demo/<cliente>.py;
le regole HTML cambiano solo testi fuori dai dati (il titolo, poche parole). app.js, app.css e mock.css sono gli stessi
per tutti: le demo non si modificano a mano. Se un blocco o una regola non trova il suo testo, la build si ferma e dice quale.
"""
import importlib.util, json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'demo'))
import blocks

DEMOS = ['zencolor', 'roots']


def assets(text):
    # la demo vive in una sottocartella: le immagini condivise stanno una cartella sopra
    return re.sub(r'(["\'(`])assets/', r'\1../assets/', text)


def build(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'demo', name + '.py'))
    cfg = importlib.util.module_from_spec(spec); spec.loader.exec_module(cfg)
    errors = []
    html = open(os.path.join(ROOT, 'index.html')).read()
    js = open(os.path.join(ROOT, 'app.js')).read()
    html = re.sub(r'<title>.*?</title>', f'<title>{cfg.TITLE}</title>', html, count=1)
    html = html.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="noindex,nofollow">', 1)
    found = blocks.blocks(html)
    for bname, btext in cfg.BLOCKS.items():
        if bname not in found:
            errors.append(f'index.html: non trovo il blocco {bname}'); continue
        html = html.replace(blocks.get(html, bname), btext.strip() + '\n', 1)
    for old, new in getattr(cfg, 'HTML', []):
        if old not in html: errors.append(f'index.html: non trovo {old[:90]!r}'); continue
        html = html.replace(old, new)
    for old, new in getattr(cfg, 'JS', []):
        if old not in js: errors.append(f'app.js: non trovo {old[:90]!r}'); continue
        js = js.replace(old, new)
    # ogni demo ha la sua memoria nel browser, separata da quella dell'Orbita base
    if not re.search(r"const KEY='" + cfg.SLUG + "-demo-", html):
        errors.append(f'KEY: il blocco KEY deve cominciare con {cfg.SLUG}-demo-')
    for w in getattr(cfg, 'NEVER', []):
        hits = sorted(set(m.group(0).strip()[:90] for m in re.finditer(r'.{0,40}' + w + r'.{0,40}', html + js)))
        if hits: errors.append(f"parola dell'Orbita base rimasta: {w}: " + ' | '.join(hits[:3]))
    if errors:
        print(f'{name}:\n  ' + '\n  '.join(errors)); print(f'{len(errors)} problemi: demo {name} non scritta.'); return False
    out = os.path.join(ROOT, cfg.SLUG); os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):  # niente avanzi della versione prima (chat.js, chat.css della v40)
        if f not in ('index.html', 'app.js', 'app.css', 'mock.css', 'version.txt', 'manifest.webmanifest'): os.remove(os.path.join(out, f))
    open(os.path.join(out, 'index.html'), 'w').write(assets(html))
    open(os.path.join(out, 'app.js'), 'w').write(assets(js))
    for f in ('app.css', 'mock.css', 'version.txt'): shutil.copy(os.path.join(ROOT, f), out)
    # l'app sulla schermata Home è sempre Orbita: il manifest è quello base, con le icone una cartella sopra
    man = json.load(open(os.path.join(ROOT, 'manifest.webmanifest')))
    for i in man['icons']: i['src'] = '../' + i['src']
    open(os.path.join(out, 'manifest.webmanifest'), 'w').write(json.dumps(man, ensure_ascii=False, indent=1) + '\n')
    print(f'{cfg.SLUG}/ aggiornata: {len(cfg.BLOCKS)} blocchi di dati, {len(getattr(cfg, "HTML", [])) + len(getattr(cfg, "JS", []))} regole.')
    return True


if __name__ == '__main__':
    ok = all([build(n) for n in (sys.argv[1:] or DEMOS)])
    sys.exit(0 if ok else 1)

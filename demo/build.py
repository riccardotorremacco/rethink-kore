"""Genera la demo di un cliente dall'app base: python3 demo/build.py zencolor
Legge index.html, chat.js, chat.css e version.txt della radice, applica demo/<cliente>.py
e scrive <cliente>/. Una sola base di codice: le demo non si modificano a mano.
"""
import importlib.util, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name = sys.argv[1] if len(sys.argv) > 1 else 'zencolor'
spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'demo', name + '.py'))
cfg = importlib.util.module_from_spec(spec); spec.loader.exec_module(cfg)

errors = []


def apply(text, rules, label):
    for old, new in rules:
        if old not in text:
            errors.append(f'{label}: non trovo {old[:90]!r}')
            continue
        text = text.replace(old, new)
    return text


def assets(text):
    # la demo vive in una sottocartella: le immagini condivise sono una cartella sopra
    return re.sub(r'(["\'(])assets/', r'\1../assets/', text)


html = open(os.path.join(ROOT, 'index.html')).read()
js = open(os.path.join(ROOT, 'chat.js')).read()

html = re.sub(r'<title>.*?</title>', f'<title>{cfg.TITLE}</title>\n<meta name="robots" content="noindex,nofollow">', html, count=1)
for var, val in (('--accent', cfg.ACCENT[0]), ('--accent-soft', cfg.ACCENT[1])):
    html, k = re.subn(var + r':\s*#[0-9a-fA-F]{3,8}', f'{var}:{val}', html, count=1)
    if not k: errors.append(f'index.html: non trovo il colore {var}')
import sys as _s; _s.path.insert(0, os.path.join(ROOT, 'demo')); import blocks
for bname, btext in getattr(cfg, 'BLOCKS', {}).items():
    if bname not in blocks.blocks(html):
        errors.append(f'index.html: non trovo la dichiarazione {bname}'); continue
    html = html.replace(blocks.get(html, bname), btext, 1)
html = apply(html, cfg.HTML, 'index.html')
js = apply(js, cfg.JS, 'chat.js')
html, js = assets(html), assets(js)
# ogni demo ha la sua memoria nel browser, separata da quella dell'app base
html = html.replace("const KEY='kore-demo-", f"const KEY='{cfg.SLUG}-demo-", 1)

leftover = [w for w in getattr(cfg, 'NEVER', []) if re.search(w, html + js)]
for w in leftover:
    hits = sorted(set(m.group(0) for m in re.finditer(r'.{0,40}' + w + r'.{0,40}', html + js)))
    errors.append(f'parola dell\'app base rimasta: {w}: ' + ' | '.join(h.strip()[:90] for h in hits[:3]))

if errors:
    print('\n'.join(errors)); print(f'\n{len(errors)} problemi: demo non scritta.'); sys.exit(1)

out = os.path.join(ROOT, cfg.SLUG); os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'index.html'), 'w').write(html)
open(os.path.join(out, 'chat.js'), 'w').write(js)
shutil.copy(os.path.join(ROOT, 'chat.css'), out)
shutil.copy(os.path.join(ROOT, 'version.txt'), out)
# l'app sulla schermata Home: nome e icone della demo, il resto come l'app base
import json
man = json.load(open(os.path.join(ROOT, 'manifest.webmanifest')))
man['name'], man['short_name'] = cfg.APP
for i in man['icons']: i['src'] = '../' + i['src'].replace('app-kore-', f'app-{cfg.SLUG}-')
open(os.path.join(out, 'manifest.webmanifest'), 'w').write(json.dumps(man, ensure_ascii=False, indent=1) + '\n')
print(f'{cfg.SLUG}/ aggiornata: {len(getattr(cfg, "BLOCKS", {}))} blocchi di dati e {len(cfg.HTML) + len(cfg.JS)} regole applicate.')

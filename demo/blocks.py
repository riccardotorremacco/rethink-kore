"""Trova le dichiarazioni di primo livello di un file JS/HTML (const/let/function NOME ...)
e ne restituisce il testo completo, bilanciando parentesi e stringhe."""
import re

START = re.compile(r'^(?:const|let|var|function|async function)\s+([A-Za-z_$][\w$]*)', re.M)


def _end(t, i):
    """Dalla posizione i (inizio dichiarazione) trova la fine: ; o } finale a profondità 0, fine riga."""
    depth = 0; q = None; n = len(t); j = i
    is_fn = t.startswith(('function', 'async'), i)
    while j < n:
        c = t[j]
        if q:
            if c == '\\': j += 2; continue
            if q == '`' and c == '$' and j + 1 < n and t[j + 1] == '{':
                # template literal con espressione: salto bilanciando le graffe
                k = j + 2; d = 1
                while k < n and d:
                    if t[k] == '{': d += 1
                    elif t[k] == '}': d -= 1
                    elif t[k] in '"\'`':
                        qq = t[k]; k += 1
                        while k < n and t[k] != qq:
                            if t[k] == '\\': k += 1
                            k += 1
                    k += 1
                j = k; continue
            if c == q: q = None
        elif c in '"\'`': q = c
        elif c == '/' and j + 1 < n and t[j + 1] == '/':
            j = t.find('\n', j); j = n if j < 0 else j; continue
        elif c == '/' and j + 1 < n and t[j + 1] == '*':
            j = t.index('*/', j) + 2; continue
        elif c in '([{': depth += 1
        elif c in ')]}':
            depth -= 1
            if depth == 0 and c == '}' and is_fn: return j + 1
        elif depth == 0 and not is_fn and c in ';\n': return j + 1
        j += 1
    return n


def blocks(t):
    out = {}
    for m in START.finditer(t):
        name = m.group(1)
        if name in out: continue
        out[name] = (m.start(), _end(t, m.start()))
    return out


def get(t, name):
    a, b = blocks(t)[name]
    return t[a:b]

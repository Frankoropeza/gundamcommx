"""Auditoria del dist: on-page, schema, imagenes y grafo de enlaces.
Sale con 1 si hay hallazgos de severidad ERROR."""
import html as html_mod
import json
import os
import re
import sys
from collections import Counter, defaultdict
from urllib.parse import urlparse

D = 'dist'
errores, avisos = [], []


def err(pagina, msg):
    errores.append((pagina, msg))


def avi(pagina, msg):
    avisos.append((pagina, msg))


paginas = {}
for raiz, _, archivos in os.walk(D):
    for a in archivos:
        if not a.endswith('.html'):
            continue
        ruta = os.path.join(raiz, a)
        url = '/' + os.path.relpath(ruta, D).replace('index.html', '')
        url = url.replace('\\', '/').removesuffix('.html') if not url.endswith('/') else url
        paginas[url] = open(ruta, encoding='utf-8').read()

uno = lambda p, patron: (re.search(patron, p, re.S) or [None, None])[1]

titulos, descripciones = {}, {}

for url, html in paginas.items():
    noindex = 'content="noindex' in html

    # --- title ---
    t = uno(html, r'<title>(.*?)</title>')
    if not t:
        err(url, 'sin <title>')
    else:
        titulos[url] = t
        if len(t) > 60:
            err(url, f'title de {len(t)} caracteres (>60): {t[:70]}')
        if len(t) < 25:
            err(url, f'title de {len(t)} caracteres (<25)')

    # --- description ---
    d = uno(html, r'<meta name="description" content="(.*?)"')
    if not d:
        err(url, 'sin meta description')
    else:
        descripciones[url] = d
        if not noindex and not 120 <= len(html_mod.unescape(d)) <= 160:
            err(url, f'description de {len(d)} caracteres (fuera de 120-160)')

    # --- H1 ---
    h1 = re.findall(r'<h1[^>]*>(.*?)</h1>', html, re.S)
    if len(h1) == 0:
        err(url, 'sin H1')
    elif len(h1) > 1:
        err(url, f'{len(h1)} H1 en la misma pagina')

    # --- canonical ---
    can = uno(html, r'rel="canonical" href="(.*?)"')
    if not can and not noindex:
        err(url, 'sin canonical')

    # --- open graph ---
    for prop in ('og:title', 'og:description', 'og:image', 'og:url'):
        if f'property="{prop}"' not in html:
            avi(url, f'falta {prop}')

    # --- vista previa social ---
    og = uno(html, r'property="og:image" content="(.*?)"')
    if og:
        if og.endswith('.svg'):
            err(url, 'og:image es un SVG: ninguna red social lo previsualiza')
        ruta_og = urlparse(og).path.lstrip('/')
        if ruta_og and not os.path.isfile(os.path.join(D, ruta_og)):
            err(url, f'og:image apunta a un archivo inexistente: {og}')

    # --- lang ---
    if not re.search(r'<html[^>]+lang="es', html):
        err(url, 'sin lang="es..." en <html>')

    # --- imagenes ---
    for img in re.findall(r'<img\b[^>]*>', html):
        if 'alt="' not in img:
            err(url, 'imagen sin alt')
        elif re.search(r'alt="\s*"', img):
            avi(url, 'imagen con alt vacio')
        if 'width=' not in img or 'height=' not in img:
            err(url, 'imagen sin width/height (riesgo de CLS)')

    # --- JSON-LD ---
    for bloque in re.findall(r'application/ld\+json">(.*?)</script>', html, re.S):
        try:
            datos = json.loads(bloque)
        except json.JSONDecodeError as e:
            err(url, f'JSON-LD invalido: {e}')
            continue
        crudo = json.dumps(datos, ensure_ascii=False)
        for prohibido in ('aggregateRating', 'reviewCount', 'ratingValue', 'Review'):
            if prohibido in crudo:
                err(url, f'JSON-LD contiene {prohibido} (dato fabricado)')

# --- duplicados ---
for campo, mapa in (('title', titulos), ('description', descripciones)):
    repetidos = [v for v, n in Counter(mapa.values()).items() if n > 1]
    for v in repetidos:
        donde = [u for u, x in mapa.items() if x == v]
        err(donde[0], f'{campo} duplicado en {len(donde)} paginas: {donde}')

# --- grafo de enlaces ---
entrantes = defaultdict(set)
for url, html in paginas.items():
    for href in re.findall(r'href="(/[^"#]*)"', html):
        destino = urlparse(href).path
        if destino in paginas and destino != url:
            entrantes[destino].add(url)

huerfanas = [u for u in paginas if u != '/' and not entrantes[u]]
for u in huerfanas:
    if 'content="noindex' in paginas[u]:
        continue
    err(u, 'pagina huerfana: ningun enlace interno apunta a ella')

# --- sitemap ---
sitemaps = [f for f in os.listdir(D) if f.startswith('sitemap-') and f.endswith('.xml')]
en_sitemap = set()
for s in sitemaps:
    xml = open(os.path.join(D, s), encoding='utf-8').read()
    for loc in re.findall(r'<loc>(.*?)</loc>', xml):
        en_sitemap.add(urlparse(loc).path)

for u, html in paginas.items():
    if 'content="noindex' in html:
        if u in en_sitemap:
            err(u, 'pagina noindex incluida en el sitemap')
    elif u not in en_sitemap:
        err(u, 'pagina indexable ausente del sitemap')

# --- canibalizacion por solape de tokens del title ---
def tokens(t):
    t = t.split('|')[0]
    return {w for w in re.findall(r'\w{4,}', t.lower())}

pares = []
claves = list(titulos)
for i, a in enumerate(claves):
    for b in claves[i + 1:]:
        ta, tb = tokens(titulos[a]), tokens(titulos[b])
        if not ta or not tb:
            continue
        j = len(ta & tb) / len(ta | tb)
        if j >= 0.6:
            pares.append((round(j, 2), a, b))

for j, a, b in sorted(pares, reverse=True):
    err(a, f'title muy parecido a {b} (Jaccard {j}): canibalizacion')

# --- informe ---
print(f'{len(paginas)} paginas auditadas\n')
print(f'ERRORES: {len(errores)}')
for p, m in errores:
    print(f'  [{p}] {m}')
print(f'\nAVISOS: {len(avisos)}')
resumen = Counter(m.split('(')[0].split(':')[0].strip() for _, m in avisos)
for m, n in resumen.most_common():
    print(f'  {n}x  {m}')
if avisos and os.environ.get('DETALLE'):
    print()
    for p, m in avisos:
        print(f'  [{p}] {m}')

sys.exit(1 if errores else 0)

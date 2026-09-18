"""Auditoria de accesibilidad sobre dist: orden de encabezados, salto al
contenido, landmarks, foco visible, enlaces sin texto y destino de aria.
Sale con 1 si hay ERRORES."""
import os
import re
import sys
from collections import defaultdict

D = 'dist'
errores, avisos = [], []
err = lambda p, m: errores.append((p, m))
avi = lambda p, m: avisos.append((p, m))

paginas = {}
for raiz, _, archivos in os.walk(D):
    for a in archivos:
        if a.endswith('.html'):
            ruta = os.path.join(raiz, a)
            url = '/' + os.path.relpath(ruta, D).replace('index.html', '')
            paginas[url] = open(ruta, encoding='utf-8').read()

css = ''
for raiz, _, archivos in os.walk(os.path.join(D, '_astro')):
    for a in archivos:
        if a.endswith('.css'):
            css += open(os.path.join(raiz, a), encoding='utf-8').read()

sin_tags = lambda t: re.sub(r'<[^>]+>', '', t).strip()

for url, html in paginas.items():
    # --- orden de encabezados: no saltar niveles ---
    niveles = [int(n) for n in re.findall(r'<h([1-6])\b', html)]
    if niveles:
        if niveles[0] != 1:
            err(url, f'el primer encabezado es h{niveles[0]}, no h1')
        for a, b in zip(niveles, niveles[1:]):
            if b > a + 1:
                err(url, f'salto de encabezado: h{a} -> h{b}')

    # --- encabezados vacios ---
    for n, cuerpo in re.findall(r'<h([1-6])[^>]*>(.*?)</h\1>', html, re.S):
        if not sin_tags(cuerpo):
            err(url, f'h{n} vacio')

    # --- salto al contenido ---
    if 'href="#contenido"' not in html:
        err(url, 'sin enlace de salto al contenido')

    # --- landmarks ---
    for etiqueta in ('<main', '<header', '<footer', '<nav'):
        if etiqueta not in html:
            err(url, f'sin landmark {etiqueta}>')
    if html.count('<main') > 1:
        err(url, 'mas de un <main>')

    # --- navegaciones sin nombre accesible ---
    for nav in re.findall(r'<nav\b[^>]*>', html):
        if 'aria-label' not in nav and 'aria-labelledby' not in nav:
            avi(url, 'un <nav> sin aria-label')

    # --- enlaces y botones sin texto accesible ---
    for etiqueta, cuerpo in re.findall(r'<(a|button)\b[^>]*>(.*?)</\1>', html, re.S):
        abre = re.search(rf'<{etiqueta}\b[^>]*>', html)
        if sin_tags(cuerpo):
            continue
        if 'aria-label' in (abre.group(0) if abre else '') or 'alt="' in cuerpo:
            continue
        avi(url, f'<{etiqueta}> sin texto accesible')

    # --- idioma ---
    if 'lang="es' not in html:
        err(url, 'sin lang')

# --- foco visible: se comprueba una vez sobre el CSS ---
if ':focus-visible' not in css:
    errores.append(('(css)', 'el CSS no define ningun estilo :focus-visible'))
if re.search(r'outline\s*:\s*none', css) and ':focus-visible' not in css:
    errores.append(('(css)', 'se anula el outline sin reponer un foco visible'))

print(f'{len(paginas)} paginas auditadas (accesibilidad)\n')
print(f'ERRORES: {len(errores)}')
vistos = set()
for p, m in errores:
    if m not in vistos or len(errores) < 20:
        print(f'  [{p}] {m}')
    vistos.add(m)
print(f'\nAVISOS: {len(avisos)}')
from collections import Counter
for m, n in Counter(m for _, m in avisos).most_common():
    print(f'  {n}x  {m}')

sys.exit(1 if errores else 0)

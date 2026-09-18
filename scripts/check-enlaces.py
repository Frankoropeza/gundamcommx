import os, re, sys
from urllib.parse import urlparse
D = 'dist'
paginas = {}
for raiz, _, archivos in os.walk(D):
    for a in archivos:
        if a.endswith('.html'):
            paginas[os.path.join(raiz, a)] = open(os.path.join(raiz, a), encoding='utf-8').read()

def existe(ruta):
    if ruta.endswith('/'):
        return os.path.isfile(os.path.join(D, ruta.strip('/'), 'index.html')) or ruta == '/'
    p = os.path.join(D, ruta.lstrip('/'))
    return os.path.isfile(p) or os.path.isfile(p + '/index.html') or os.path.isfile(p + '.html')

rotos, anclas_rotas = [], []
for archivo, html in paginas.items():
    ids = set(re.findall(r'id="([^"]+)"', html))
    for href in re.findall(r'href="([^"]+)"', html):
        if href.startswith(('http', 'mailto:', 'tel:', '#')):
            if href.startswith('#') and href[1:] and href[1:] not in ids:
                anclas_rotas.append((archivo, href))
            continue
        u = urlparse(href)
        ruta = u.path
        if not ruta.startswith('/'):
            continue
        if not existe(ruta):
            rotos.append((archivo, href))
        elif u.fragment:
            destino = os.path.join(D, ruta.strip('/'), 'index.html') if ruta.endswith('/') else os.path.join(D, ruta.lstrip('/'))
            if ruta == '/':
                destino = os.path.join(D, 'index.html')
            if os.path.isfile(destino):
                if f'id="{u.fragment}"' not in open(destino, encoding='utf-8').read():
                    anclas_rotas.append((archivo, href))

print(f'{len(paginas)} páginas')
print(f'enlaces internos rotos: {len(rotos)}')
for r in rotos[:10]: print('  ', r)
print(f'anclas rotas: {len(anclas_rotas)}')
for r in anclas_rotas[:10]: print('  ', r)
sys.exit(1 if rotos or anclas_rotas else 0)

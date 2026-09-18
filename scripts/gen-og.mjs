/**
 * Genera las imagenes de Open Graph en public/og, a 1200x630 JPG.
 *
 * Por que JPG: ninguna red social previsualiza SVG y el soporte de AVIF en
 * sus rastreadores sigue siendo irregular. El formato de la vista previa no
 * es el del sitio: es lo que Facebook, WhatsApp, X y LinkedIn saben leer.
 *
 * Por que ImageMagick y no sharp: sharp compone texto con pango, que resuelve
 * la tipografia por fontconfig e IGNORA el fontfile que se le pasa, asi que
 * cae a una sans generica. ImageMagick acepta la ruta del .ttf directamente.
 *
 * Lee los titles del dist ya construido, asi que se corre DESPUES de un build
 * y su salida se commitea. No corre en cada build: una imagen de vista previa
 * no deberia cambiar sin que alguien lo decida.
 *
 *   npm run build && npm run og && npm run build
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { Buffer } from 'node:buffer';

const RAIZ = new URL('..', import.meta.url).pathname;
const DIST = join(RAIZ, 'dist');
const SALIDA = join(RAIZ, 'public/og');
const CACHE = '/tmp/gundamcommx-fuentes-og';

const MARCA = '#E31623';
const SENAL = '#FCB814';
const VERIFY = '#0B3C8C';
const TINTA = '#151515';
const PAPEL = '#FFFFFF';

/** Mismo mapa que KitCover: el color codifica el grado. */
const GRADOS = {
  eg: { fondo: '#F1EFEA', tinta: TINTA },
  hg: { fondo: '#FCB814', tinta: TINTA },
  rg: { fondo: '#0B3C8C', tinta: '#FFFFFF' },
  mg: { fondo: '#E31623', tinta: '#FFFFFF' },
  pg: { fondo: '#151515', tinta: '#FFFFFF' },
  sd: { fondo: '#B9BDC2', tinta: TINTA },
  accesorios: { fondo: '#5A6068', tinta: '#FFFFFF' },
};

const FUENTES = {
  saira: 'https://fonts.gstatic.com/s/saira/v23/memWYa2wxmKQyPMrZX79wwYZQMhsyuShhKMjjbU9uXuA7_PFosg.ttf',
  inter: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf',
};

const magick = (args) => execFileSync('magick', args, { maxBuffer: 64 * 1024 * 1024 });

async function fuente(nombre) {
  mkdirSync(CACHE, { recursive: true });
  const ruta = join(CACHE, `${nombre}.ttf`);
  if (!existsSync(ruta)) {
    const r = await fetch(FUENTES[nombre]);
    if (!r.ok) throw new Error(`No se pudo descargar ${nombre}: HTTP ${r.status}`);
    writeFileSync(ruta, Buffer.from(await r.arrayBuffer()));
  }
  return ruta;
}

const SECCIONES = [
  [/^\/grados\//, 'Grados'],
  [/^\/kit\//, 'Catálogo'],
  [/^\/catalogo\//, 'Catálogo'],
  [/^\/taller\//, 'Taller'],
  [/^\/blog\//, 'Guías'],
  [/^\/creditos\//, 'El proyecto'],
];

const seccionDe = (ruta) =>
  ruta === '/'
    ? 'Ficha técnica y taller del Gunpla'
    : SECCIONES.find(([re]) => re.test(ruta))?.[1] ?? 'GUNDAM.COM.MX';

export const slugDeRuta = (ruta) =>
  ruta === '/' ? 'home' : ruta.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';

function paleta(ruta, gradoDeKit) {
  const g = /^\/grados\/([a-z]+)\/$/.exec(ruta);
  if (g && GRADOS[g[1]]) return GRADOS[g[1]];
  const k = /^\/kit\/([a-z0-9-]+)\/$/.exec(ruta);
  if (k && GRADOS[gradoDeKit[k[1]]]) return GRADOS[gradoDeKit[k[1]]];
  return { fondo: PAPEL, tinta: TINTA };
}

function paginasDeDist() {
  const salida = [];
  const recorrer = (dir) => {
    for (const nombre of readdirSync(dir)) {
      const p = join(dir, nombre);
      if (statSync(p).isDirectory()) recorrer(p);
      else if (nombre === 'index.html') {
        const rel = relative(DIST, p).replace(/index\.html$/, '');
        salida.push({ ruta: '/' + rel.replace(/\\/g, '/'), html: readFileSync(p, 'utf8') });
      }
    }
  };
  recorrer(DIST);
  return salida;
}

/**
 * `caption:` hereda el -pointsize que quedó activo en la cadena, así que el
 * titular salía al tamaño del kicker. Se fija explícitamente por longitud.
 */
function cuerpoTitular(titulo) {
  const n = titulo.length;
  if (n <= 28) return 86;
  if (n <= 42) return 72;
  if (n <= 58) return 60;
  if (n <= 78) return 50;
  return 42;
}

const anchoDe = (texto, ttf, puntos) =>
  Number(
    magick(['-font', ttf, '-pointsize', String(puntos), `label:${texto}`, '-format', '%w', 'info:'])
      .toString()
      .trim(),
  );

async function main() {
  if (!existsSync(DIST)) throw new Error('No hay dist/. Corre npm run build antes.');
  mkdirSync(SALIDA, { recursive: true });

  const saira = await fuente('saira');
  const inter = await fuente('inter');
  const paginas = paginasDeDist();

  const gradoDeKit = {};
  for (const { ruta, html } of paginas) {
    const k = /^\/kit\/([a-z0-9-]+)\/$/.exec(ruta);
    if (k) {
      const g = /href="\/grados\/([a-z]+)\/"/.exec(html);
      if (g) gradoDeKit[k[1]] = g[1];
    }
  }

  const generadas = [];
  let n = 0;
  for (const { ruta, html } of paginas) {
    if (html.includes('content="noindex')) continue;

    const titulo = (/<title>(.*?)<\/title>/s.exec(html)?.[1] ?? '')
      .replace(/\s*\|\s*GUNDAM\.COM\.MX\s*$/, '')
      .trim();
    if (!titulo) continue;

    const { fondo, tinta } = paleta(ruta, gradoDeKit);
    const colorDominio = fondo === PAPEL ? MARCA : tinta;
    const anchoGundam = anchoDe('GUNDAM', saira, 44);

    magick([
      '-size', '1200x630', `xc:${fondo}`,
      '-fill', MARCA, '-draw', 'rectangle 0,0 399,9',
      '-fill', SENAL, '-draw', 'rectangle 400,0 799,9',
      '-fill', VERIFY, '-draw', 'rectangle 800,0 1199,9',
      '-font', saira, '-pointsize', '44', '-gravity', 'northwest',
      '-fill', tinta, '-annotate', '+90+56', 'GUNDAM',
      '-fill', colorDominio, '-annotate', `+${90 + anchoGundam}+56`, '.COM.MX',
      '-font', inter, '-pointsize', '21', '-kerning', '2',
      '-fill', tinta, '-gravity', 'southwest', '-annotate', '+92+62', seccionDe(ruta).toUpperCase(),
      '-kerning', '0',
      '(', '-background', 'none', '-fill', tinta, '-font', saira,
      '-pointsize', String(cuerpoTitular(titulo)),
      '-size', '1020x280', '-gravity', 'southwest', `caption:${titulo}`, ')',
      '-gravity', 'northwest', '-geometry', '+90+180', '-composite',
      '-quality', '78', join(SALIDA, `${slugDeRuta(ruta)}.jpg`),
    ]);
    generadas.push(slugDeRuta(ruta));
    n++;
  }

  // Manifiesto: SEO.astro solo emite og:image de una imagen que existe.
  writeFileSync(
    join(RAIZ, 'src/data/og.json'),
    JSON.stringify(generadas.sort(), null, 2) + '\n',
  );

  console.log(`${n} imagenes de Open Graph en public/og`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

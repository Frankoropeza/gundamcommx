/**
 * Fuente única de verdad del sitio (SSoT).
 */
export const SITE = {
  name: 'GUNDAM.COM.MX',
  shortName: 'GundamComMX',
  /** Domain-agnostic: se puede sobrescribir en CI con PUBLIC_SITE_URL */
  url: process.env.PUBLIC_SITE_URL ?? 'https://gundam.com.mx',
  descriptor: 'Ficha técnica y taller del Gunpla · México',
  tagline: 'Qué trae, cuánto tarda y cómo se arma',
  description:
    'La ficha técnica del Gunpla: qué trae cada kit, cuánto tarda, qué técnicas exige y cómo se arma. Manual y banco de datos del armador en México.',
  lang: 'es-MX',
  locale: 'es_MX',
  country: 'México',
  email: 'contacto@gundam.com.mx',
  defaultImage: '/og/home.jpg',
} as const;

/** Aviso de independencia. Obligatorio en todas las páginas. */
export const AVISO_INDEPENDENCIA =
  'GUNDAM.COM.MX es un medio informativo independiente sobre modelismo a escala. ' +
  'No estamos afiliados, patrocinados, avalados ni asociados con Bandai Namco Holdings Inc., ' +
  'Bandai Co., Ltd., BANDAI SPIRITS, Bandai Namco Filmworks Inc., Sotsu Co., Ltd., ' +
  'Bandai Corporación México, S.A. de C.V. ni con ninguna de sus filiales. ' +
  'GUNDAM, GUNPLA y las demás marcas citadas son marcas registradas de sus respectivos titulares ' +
  'y se mencionan aquí únicamente con fines informativos y de identificación de los productos.';

/** Menú del encabezado, en computadora y en celular. */
export const NAV = [
  { texto: 'Rutas', href: '/rutas/' },
  { texto: 'Taller', href: '/taller/' },
  { texto: 'Catálogo', href: '/catalogo/' },
  { texto: 'Grados', href: '/grados/' },
  { texto: 'Guías', href: '/blog/' },
  { texto: 'Metodología', href: '/metodologia/' },
  { texto: 'Créditos', href: '/creditos/' },
] as const;

export type SiteConfig = typeof SITE;

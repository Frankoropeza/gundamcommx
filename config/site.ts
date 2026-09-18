/**
 * Fuente única de verdad del sitio (SSoT).
 * Cualquier dato de marca, dominio o identidad se lee de aquí.
 */
export const SITE = {
  name: 'Gundam Com MX',
  shortName: 'GundamComMX',
  /** Domain-agnostic: se puede sobrescribir en CI con PUBLIC_SITE_URL */
  url: process.env.PUBLIC_SITE_URL ?? 'https://gundam.com.mx',
  description:
    'Catálogo y guías de Gunpla en México: las líneas HG, RG, MG, PG y SD del universo Gundam.',
  lang: 'es-MX',
  locale: 'es_MX',
  country: 'México',
  defaultImage: '/favicon.svg',
} as const;

export type SiteConfig = typeof SITE;

import { SITE } from '../config/site';

export type PageType = 'website' | 'article' | 'product';

/** Título completo con sufijo de marca, sin duplicar cuando el título ya es la marca. */
export function buildTitle(title: string): string {
  return title === SITE.name ? title : `${title} | ${SITE.name}`;
}

/** URL absoluta a partir de una ruta o URL relativa. */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).href;
}

interface OrganizationSchema {
  '@context': string;
  '@type': string;
  name: string;
  url: string;
  logo: string;
  description: string;
  areaServed: { '@type': string; name: string };
}

interface WebSiteSchema {
  '@context': string;
  '@type': string;
  name: string;
  url: string;
  inLanguage: string;
  description: string;
}

interface ArticleSchema {
  '@context': string;
  '@type': string;
  headline: string;
  description: string;
  author: { '@type': string; name: string };
  publisher: { '@type': string; name: string };
  mainEntityOfPage: string;
  inLanguage: string;
}

export function organizationSchema(): OrganizationSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
    logo: absoluteUrl(SITE.defaultImage),
    description: SITE.description,
    areaServed: { '@type': 'Country', name: SITE.country },
  };
}

export function websiteSchema(): WebSiteSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    inLanguage: SITE.lang,
    description: SITE.description,
  };
}

export function articleSchema(opts: {
  title: string;
  description: string;
  canonical: string;
  author?: string;
}): ArticleSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    author: { '@type': 'Organization', name: opts.author ?? SITE.name },
    publisher: { '@type': 'Organization', name: SITE.name },
    mainEntityOfPage: opts.canonical,
    inLanguage: SITE.lang,
  };
}

/**
 * JSON-LD por tipo de página.
 * Cero aggregateRating, cero reseñas, cero afirmaciones comerciales no verificables.
 */
export function jsonLdFor(
  pageType: PageType,
  opts: { title: string; description: string; canonical: string; author?: string },
): Array<OrganizationSchema | WebSiteSchema | ArticleSchema> {
  if (pageType === 'article') {
    return [organizationSchema(), articleSchema(opts)];
  }
  return [organizationSchema(), websiteSchema()];
}

interface BreadcrumbSchema {
  '@context': string;
  '@type': string;
  itemListElement: Array<{
    '@type': string;
    position: number;
    name: string;
    item?: string;
  }>;
}

/** Etiqueta humana de cada seccion, y a donde apunta su nivel. */
const SECCIONES: Record<string, { nombre: string; href: string }> = {
  grados: { nombre: 'Grados', href: '/grados/' },
  catalogo: { nombre: 'Catálogo', href: '/catalogo/' },
  kit: { nombre: 'Catálogo', href: '/catalogo/' },
  taller: { nombre: 'Taller', href: '/taller/' },
  rutas: { nombre: 'Rutas', href: '/rutas/' },
  blog: { nombre: 'Guías', href: '/blog/' },
  creditos: { nombre: 'El proyecto', href: '/creditos/' },
};

/**
 * Migas estructuradas derivadas de la ruta. El ultimo elemento no lleva
 * `item`: es la pagina actual y schema.org no quiere que se enlace a si misma.
 */
export function breadcrumbSchema(pathname: string, tituloActual: string): BreadcrumbSchema | null {
  const partes = pathname.split('/').filter(Boolean);
  if (partes.length === 0) return null;

  const items: BreadcrumbSchema['itemListElement'] = [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: absoluteUrl('/') },
  ];

  const seccion = SECCIONES[partes[0]];
  if (seccion) {
    const esLaPropiaSeccion = partes.length === 1 && `/${partes[0]}/` === seccion.href;
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: seccion.nombre,
      ...(esLaPropiaSeccion ? {} : { item: absoluteUrl(seccion.href) }),
    });
    if (!esLaPropiaSeccion) {
      items.push({ '@type': 'ListItem', position: 3, name: tituloActual });
    }
  } else {
    items.push({ '@type': 'ListItem', position: 2, name: tituloActual });
  }

  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items };
}

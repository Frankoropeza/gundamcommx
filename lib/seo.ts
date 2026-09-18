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
  datePublished?: string;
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
  pubDate?: Date;
  author?: string;
}): ArticleSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    datePublished: opts.pubDate?.toISOString(),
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
  opts: { title: string; description: string; canonical: string; pubDate?: Date; author?: string },
): Array<OrganizationSchema | WebSiteSchema | ArticleSchema> {
  if (pageType === 'article') {
    return [organizationSchema(), articleSchema(opts)];
  }
  return [organizationSchema(), websiteSchema()];
}

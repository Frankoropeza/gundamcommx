import datos from '../src/data/imagenes.json';

export interface Imagen {
  slug: string;
  alt: string;
  ancho: number;
  alto: number | null;
  anchos: number[];
  titulo: string;
  autor: string;
  licencia: string;
  licencia_url: string;
  pagina: string;
  fuente: string;
}

export const IMAGENES = datos as Imagen[];

const porSlug = new Map(IMAGENES.map((i) => [i.slug, i]));

export function imagen(slug: string): Imagen {
  const i = porSlug.get(slug);
  if (!i) throw new Error(`Imagen no encontrada: ${slug}`);
  return i;
}

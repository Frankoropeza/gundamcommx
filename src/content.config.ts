import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SITE } from '../config/site';

const productos = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/productos' }),
  schema: z.object({
    title: z.string(),
    /** Designación del mobile suit, tal como aparece en la caja. */
    codigo: z.string().optional(),
    grade: z.enum(['EG', 'HG', 'MG', 'RG', 'PG', 'SD', 'Accesorios']),
    series: z.string(),
    scale: z.string(),
    /** Una línea: qué distingue a este kit dentro de su grado. */
    resumen: z.string(),
    seoTitle: z.string().max(44).optional(),
    seoDescription: z.string().min(70).max(160),
    /**
     * Datos técnicos. Quedan sin definir mientras no haya fuente: la ficha
     * imprime "sin dato" antes que una cifra inventada.
     */
    piezas: z.number().int().optional(),
    alturaCm: z.number().optional(),
    runners: z.number().int().optional(),
    /** URL de la fuente de los datos técnicos. */
    fuente: z.string().url().optional(),
    image: z.string().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
  }),
});

const categorias = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/categorias' }),
  schema: z.object({
    name: z.string(),
    /** Siglas de la línea: HG, RG, MG… También es el segmento de URL. */
    slug: z.string(),
    /** Una línea comparativa: qué distingue a este grado de los demás. */
    resumen: z.string(),
    /** Orden de complejidad creciente. */
    orden: z.number().int(),
    /** false para Accesorios, que no es un grado. */
    esGrado: z.boolean().default(true),
    /** Title propio. Sin él, todas las fichas de grado comparten plantilla. Máx. 44 (el sufijo de marca suma 16). */
    seoTitle: z.string().max(44),
    seoDescription: z.string().min(70).max(160),
    escala: z.string(),
    /** Año en que Bandai abrió la línea. */
    desde: z.number().int().optional(),
    nivel: z.enum(['principiante', 'intermedio', 'experto', 'variable']),
    image: z.string().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    author: z.string().default(SITE.name),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Preguntas que cierran el artículo y su FAQPage. */
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    /** Slug de una imagen de /src/data/imagenes.json */
    portada: z.string().optional(),
  }),
});

const taller = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/taller' }),
  schema: z.object({
    titulo: z.string(),
    /** Familia: qué se hace, con qué se hace, qué salió mal. */
    tipo: z.enum(['tecnica', 'herramienta', 'problema']),
    resumen: z.string(),
    orden: z.number().int(),
    /** Title propio cuando el título de la ficha es demasiado corto o choca con otro. Máx. 44. */
    seoTitle: z.string().max(44).optional(),
    seoDescription: z.string().min(70).max(160),
    /** Técnicas: en qué momento del armado entra. */
    momento: z.enum(['al cortar', 'al limpiar', 'al detallar', 'al terminar']).optional(),
    /** Técnicas: qué hace falta para ejecutarla. */
    requiere: z.array(z.string()).default([]),
    /** Herramientas: si es de las que no se pueden sustituir. */
    imprescindible: z.boolean().optional(),
    /** Herramientas: con qué se puede salir del paso. */
    alternativa: z.string().optional(),
    /** Problemas: el trío de diagnóstico. */
    sintoma: z.string().optional(),
    causa: z.string().optional(),
    prevencion: z.string().optional(),
    /** Slug de una imagen de src/data/imagenes.json */
    portada: z.string().optional(),
  }),
});

export const collections = { productos, categorias, blog, taller };

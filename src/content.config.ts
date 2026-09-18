import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SITE } from '../config/site';

const productos = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/productos' }),
  schema: z.object({
    title: z.string(),
    grade: z.enum(['HG', 'MG', 'RG', 'PG', 'SD', 'Accesorios']),
    series: z.string(),
    scale: z.string(),
    description: z.string(),
    image: z.string().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
  }),
});

const categorias = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/categorias' }),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    description: z.string(),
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
    /** Slug de una imagen de /src/data/imagenes.json */
    portada: z.string().optional(),
  }),
});

export const collections = { productos, categorias, blog };

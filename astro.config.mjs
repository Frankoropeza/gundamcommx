import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import imagenesPublicas from './scripts/imagenes-markdown.mjs';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Astro 7 cambió el default a 'jsx' (quita espacios entre texto y elementos en
  // línea, como React). true conserva el comportamiento de Astro 6.
  compressHTML: true,
  site: process.env.PUBLIC_SITE_URL ?? 'https://gundam.com.mx',
  // Todo el sitio se sirve y se enlaza con barra final.
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  vite: {
    build: {
      assetsInlineLimit: (file) => file.endsWith('.js') ? false : undefined,
    },
  },
  markdown: {
    processor: unified({ rehypePlugins: [imagenesPublicas] }),
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});

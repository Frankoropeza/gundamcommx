import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { imageMetadata } from 'astro/assets/utils';

const publicDir = new URL('../public/', import.meta.url);

// Markdown y MDX comparten esta transformación antes de generar el HTML.
export default function imagenesPublicas() {
  async function visit(node) {
    if (node.type === 'element' && node.tagName === 'img') {
      const props = node.properties;
      const src = props.src;
      if (typeof src === 'string' && src.startsWith('/') && !src.startsWith('//')) {
        const pathname = new URL(src, 'https://local.invalid').pathname;
        const archivo = new URL('.' + pathname, publicDir);
        const { width, height } = await imageMetadata(await readFile(fileURLToPath(archivo)), src);
        if (!props.width && !props.height) {
          Object.assign(props, { width, height });
        } else if (!props.width) {
          props.width = Math.round(Number(props.height) * width / height);
        } else if (!props.height) {
          props.height = Math.round(Number(props.width) * height / width);
        }
      }
    }
    if (node.children) await Promise.all(node.children.map(visit));
  }
  return visit;
}

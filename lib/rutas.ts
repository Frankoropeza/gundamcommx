import { ETAPAS, type Etapa } from '../config/rutas';

/**
 * Cruces entre las rutas de aprendizaje y el resto del sitio.
 * Permite que una ficha de grado sepa qué técnicas le tocan, y que una
 * ficha de taller sepa en qué etapa entra, sin duplicar esa relación.
 */
export function etapaDeGrado(slug: string): Etapa | undefined {
  return ETAPAS.find((e) => e.grados.includes(slug));
}

export function etapaDeTaller(id: string): Etapa | undefined {
  return ETAPAS.find(
    (e) => e.tecnicas.includes(id) || e.herramientas.includes(id) || e.problemas.includes(id),
  );
}

export { ETAPAS };
export type { Etapa };

/**
 * Rutas de progresión: encadenan grado, técnicas, herramienta y el problema
 * que toca aprender a evitar en cada etapa.
 *
 * Todo lo que se referencia aquí existe en el sitio. Un gate del build rompe
 * si una ruta apunta a un grado, una técnica, una herramienta o un problema
 * que no esté publicado: una ruta rota no es un 404, es un plan que no lleva
 * a ninguna parte.
 */
export interface Etapa {
  slug: string;
  numero: string;
  titulo: string;
  objetivo: string;
  /** Qué hay que saber hacer al terminar la etapa. */
  logro: string;
  /** Slugs de la colección `categorias`. */
  grados: string[];
  /** Slugs de la colección `taller`, tipo `tecnica`. */
  tecnicas: string[];
  /** Slugs de la colección `taller`, tipo `herramienta`. */
  herramientas: string[];
  /** Slugs de la colección `taller`, tipo `problema`. */
  problemas: string[];
  cuerpo: string[];
}

export const ETAPAS: Etapa[] = [
  {
    slug: 'primer-kit-limpio',
    numero: '01',
    titulo: 'Un primer kit, bien cortado',
    objetivo: 'Terminar un kit sin marcas blancas y sin piezas forzadas.',
    logro: 'Sabes separar una pieza del runner sin dañarla y dejar el punto de corte invisible.',
    grados: ['eg', 'hg'],
    tecnicas: ['corte-en-dos-tiempos', 'lijado-progresivo'],
    herramientas: ['nipper', 'lima-y-esponja'],
    problemas: ['nub-blanco', 'pieza-que-no-encaja'],
    cuerpo: [
      'La primera etapa no va de que el kit quede espectacular: va de que quede limpio. Un Entry Grade o un High Grade de una serie que ya conozcas basta y sobra, porque el objetivo no está en el modelo sino en la mano.',
      'Lo único que hace falta comprar es un nipper. Con él y el corte en dos tiempos evitas el defecto que más delata a un principiante, que es la marca blanca en el punto de unión. La lija entra después, sólo para rematar.',
      'Cuando termines un kit entero sin una sola marca blanca y sin haber forzado ningún encaje, la etapa está cerrada. Da igual cuánto hayas tardado.',
    ],
  },
  {
    slug: 'segundo-kit-detalle',
    numero: '02',
    titulo: 'El segundo, con detalle',
    objetivo: 'Añadir lectura a las superficies sin pintar nada todavía.',
    logro: 'Sabes marcar paneles y aplicar calcas sin que se plieguen ni levanten.',
    grados: ['rg'],
    tecnicas: ['panel-lining', 'aplicacion-de-calcas'],
    herramientas: ['marcador-de-panel-lining', 'pinzas-de-punta-fina', 'cutter-de-modelismo'],
    problemas: ['calca-plegada'],
    cuerpo: [
      'Con el corte resuelto, el salto siguiente es de acabado. Un Real Grade es el terreno natural: mismo tamaño que el High Grade, mucho más despiece y hojas de calcas densas de verdad.',
      'Aquí entran dos técnicas que cambian el resultado más que cualquier otra cosa a este nivel: el panel lining, que devuelve la sombra que el molde no puede dar, y las calcas, que aportan todo lo que no es plástico.',
      'Las calcas son también donde más proyectos se abandonan. Vale la pena empezar por las del brazo o la pierna antes que por la del pecho.',
    ],
  },
  {
    slug: 'primer-mg-sellado',
    numero: '03',
    titulo: 'El primero sellado',
    objetivo: 'Cerrar un kit grande con acabado uniforme y calcas protegidas.',
    logro: 'Sabes sellar un modelo y pintar los detalles que el moldeado no resuelve.',
    grados: ['mg'],
    tecnicas: ['top-coat', 'pintura-de-detalle'],
    herramientas: ['tapete-de-corte'],
    problemas: ['top-coat-lechoso', 'articulacion-floja'],
    cuerpo: [
      'El Master Grade trae escala 1/100 y armazón interno completo: superficie suficiente para que el trabajo de acabado se note y sesiones lo bastante largas para que la prisa se pague cara.',
      'El top coat es el paso que convierte el modelo de juguete en máquina: elimina el brillo plástico, protege las calcas e iguala lo lijado con lo intacto. También es el paso donde la humedad del día puede arruinar semanas de trabajo, así que se elige el día.',
      'La pintura de detalle a pincel cierra el círculo. No hace falta aerógrafo para que un kit se vea terminado: basta con las cámaras, las rejillas y los pistones.',
    ],
  },
];

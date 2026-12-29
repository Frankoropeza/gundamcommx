export interface Pregunta {
  q: string;
  a: string;
}

/** FAQPage con el mismo texto que se ve en la página. */
export function esquemaFaq(preguntas: Pregunta[]): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: preguntas.map((p) => ({
      '@type': 'Question',
      name: p.q,
      acceptedAnswer: { '@type': 'Answer', text: p.a },
    })),
  };
}

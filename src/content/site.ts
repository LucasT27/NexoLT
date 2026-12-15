import type { ProblemId } from './problems';

export const navItems: readonly {
  label: string;
  href: '#problemas' | '#a-medida' | '#proceso' | '#rubros';
}[] = [
  { label: 'Problemas', href: '#problemas' },
  { label: 'A medida', href: '#a-medida' },
  { label: 'Proceso', href: '#proceso' },
  { label: 'Rubros', href: '#rubros' }
];

export const socialLinks = [
  ['LinkedIn', 'https://www.linkedin.com/in/nexo-lt-8b2152410'],
  ['Instagram', 'https://www.instagram.com/nexolt.ar/']
] as const;

export type Rubro = { id: string; label: string; problemId: ProblemId };

export const rubros: readonly Rubro[] = [
  { id: 'talleres', label: 'Talleres', problemId: 'turnos' },
  { id: 'consorcios', label: 'Consorcios', problemId: 'consorcios' },
  { id: 'comercios', label: 'Comercios', problemId: 'stock' },
  { id: 'servicios', label: 'Servicios', problemId: 'repetitivo' },
  { id: 'distribucion', label: 'Distribución', problemId: 'planillas' },
  { id: 'asociaciones', label: 'Asociaciones y clubes', problemId: 'planillas' }
];

export const processSteps: readonly { title: string; text: string }[] = [
  { title: 'Diagnóstico', text: 'Contá cómo trabajás hoy y dónde se traba. Se revisan las herramientas que ya usás y se define qué conviene resolver primero.' },
  { title: 'Diseño', text: 'Ves cómo va a funcionar antes de construirlo: pantallas, pasos y avisos pensados para tu manera de trabajar.' },
  { title: 'Desarrollo', text: 'Se construye por etapas, con entregas que podés probar y ajustar sobre la marcha.' },
  { title: 'Acompañamiento', text: 'Después de la puesta en marcha, el sistema se ajusta y crece con lo que tu negocio necesite.' }
];

export const faqs: readonly [string, string][] = [
  ['¿Sirve para cualquier rubro?', 'Sí. El alcance se adapta al rubro, al tamaño del equipo y a la forma en que ya trabajás. No hace falta ser una empresa grande.'],
  ['¿Se puede conectar con las herramientas que ya uso?', 'Sí. Primero se revisan las APIs, exportaciones o alternativas disponibles y después se define el camino más estable.'],
  ['¿Es una web o un sistema completo?', 'Puede ser cualquiera de las dos, o una combinación: una web comercial, una plataforma interna o ambas conectadas.'],
  ['¿Cómo empieza un proyecto?', 'Con un mensaje contando qué te pasa. A partir de ahí se hace un relevamiento y se arma una propuesta de alcance. No hace falta tener todo definido.']
];

/**
 * The hero headline (owner copy), one sentence per line. On the page the
 * second sentence breaks again before `secondEnd`: "Tu negocio en / un solo
 * sistema.". The social card uses `heroHeadlineLines`.
 */
export const heroHeadline = {
  first: 'Dejá las planillas.',
  secondLead: 'Tu negocio en',
  secondEnd: 'un solo sistema.'
} as const;

export const heroHeadlineLines = [
  heroHeadline.first,
  `${heroHeadline.secondLead} ${heroHeadline.secondEnd}`
] as const;

export const slogan = 'Si tiene solución, no es un problema.';

export const illustrativeNote = 'Ejemplo ilustrativo. Se diseña a medida de tu negocio.';

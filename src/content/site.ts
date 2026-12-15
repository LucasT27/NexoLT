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
  { title: 'Diagnóstico', text: 'Contás cómo trabajás hoy y dónde se traba. Se revisan las planillas y los programas que ya usás, y se elige qué resolver primero.' },
  { title: 'Diseño', text: 'Antes de construir nada, ves cómo van a ser las pantallas y los avisos, pensados para tu manera de trabajar.' },
  { title: 'Desarrollo', text: 'Se construye por etapas. Cada entrega la probás y se ajusta sobre la marcha.' },
  { title: 'Acompañamiento', text: 'Con el sistema ya en uso, se sigue ajustando y se le suman módulos cuando tu negocio los necesita.' }
];

export const faqs: readonly [string, string][] = [
  ['¿Sirve para mi rubro?', 'Depende de lo que se traba en tu negocio, y eso se ve cuando contás tu caso. El alcance se adapta al tamaño del equipo y a cómo trabajás hoy. No hace falta ser una empresa grande.'],
  ['¿Se puede conectar con las herramientas que ya uso?', 'Se puede, y el cómo depende de cada herramienta: primero se revisa si deja conectarse directo o exportar los datos, y después se elige el camino más estable.'],
  ['¿Es una web o un sistema completo?', 'Puede ser una web para vender, un sistema interno para el día a día o las dos cosas conectadas.'],
  ['¿Cómo empieza un proyecto?', 'Con un mensaje contando qué te pasa. Después se mira en detalle cómo trabajás y se arma una propuesta con lo que entra y lo que no. No hace falta tener todo definido.']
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

/*
 * Who answers. NexoLT is one person (PRODUCT.md), said without first person.
 * Shown in exactly two places: a short line under the hero actions and the
 * close of the contact section. Not repeated anywhere else.
 */
export const onePersonLine = 'La misma persona que lee tu consulta diseña y construye la solución.';
export const onePersonClose = 'Tu consulta la lee y la responde la misma persona que después diseña y construye la solución.';

export type NavItem =
  | { kind: 'link'; label: string; href: '#inicio' | '/proyectos' | '#contacto' }
  | { kind: 'solutions'; label: 'Soluciones' };

export function navItems(showProjects: boolean): readonly NavItem[] {
  return [
    { kind: 'link', label: 'Inicio', href: '#inicio' },
    { kind: 'solutions', label: 'Soluciones' },
    ...(showProjects ? [{ kind: 'link', label: 'Proyectos', href: '/proyectos' } as const] : []),
    { kind: 'link', label: 'Contacto', href: '#contacto' }
  ];
}

/** Owner's WhatsApp number. Empty until provided: nothing renders without it. */
export const whatsappNumber = '';

/** wa.me link from the digits of a number, or null when it is too short. */
export function whatsappHref(number: string): string | null {
  const digits = number.replace(/\D/g, '');
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

export const socialLinks = [
  ['LinkedIn', 'https://www.linkedin.com/company/sdt-software-development/'],
  ['Instagram', 'https://www.instagram.com/sdt.code/']
] as const;

export const processSteps: readonly { title: string; text: string }[] = [
  { title: 'Diagnóstico', text: 'Contás cómo trabajás y dónde se traba. Se elige qué resolver primero.' },
  { title: 'Diseño', text: 'Antes de construir, ves cómo van a ser las pantallas.' },
  { title: 'Desarrollo', text: 'Por etapas. Probás cada entrega y se ajusta.' },
  { title: 'Acompañamiento', text: 'Con el sistema en uso, se ajusta y se suman módulos cuando hacen falta.' }
];

// Not on the home since the osole-look redesign; kept so the owner can bring it back.
export const faqs: readonly [string, string][] = [
  ['¿Sirve para mi rubro?', 'Depende de lo que se traba en tu negocio, y eso se ve cuando contás tu caso. El alcance se adapta a cómo trabajás hoy, sea cual sea el tamaño.'],
  ['¿Se puede conectar con las herramientas que ya uso?', 'Se puede, y el cómo depende de cada herramienta: primero se revisa si deja conectarse directo o exportar los datos, y después se elige el camino más estable.'],
  ['¿Es una web o un sistema completo?', 'Puede ser una web para vender, un sistema interno para el día a día o las dos cosas conectadas.'],
  ['¿Cómo empieza un proyecto?', 'Con un mensaje contando qué te pasa. Después se mira en detalle cómo trabajás y se arma una propuesta con lo que entra y lo que no. No hace falta tener todo definido.']
];

/**
 * The hero headline (owner copy), one sentence per line. The page renders each
 * sentence as one span; the second is `secondLead` + `secondEnd` and wraps only
 * where the width forces it. The social card uses `heroHeadlineLines`.
 */
export const heroHeadline = {
  first: 'Todo tu negocio,',
  secondLead: 'en un solo',
  secondEnd: 'lugar.'
} as const;

export const heroHeadlineLines = [
  heroHeadline.first,
  `${heroHeadline.secondLead} ${heroHeadline.secondEnd}`
] as const;

export type HeroSlide = {
  kicker: string;
  lines: readonly string[];
  intro: string;
  photo: string;
  actions: readonly [{ label: string; href: string }, { label: string; href: string }];
};

export const heroSlides = [
  {
    kicker: 'soluciones a medida',
    lines: heroHeadlineLines,
    intro: 'Se arma según cómo trabajás y se conecta con lo que ya usás.',
    photo: '/photos/hero-planillas.jpg',
    actions: [{ label: 'Contá qué te pasa', href: '#contacto' }, { label: 'Ver soluciones', href: '#servicios' }]
  },
  {
    kicker: 'integraciones',
    lines: ['Tus herramientas,', 'trabajando juntas.'],
    intro: 'Los mismos datos en todas tus herramientas, sin cargar nada dos veces.',
    photo: '/photos/hero-taller.jpg',
    actions: [{ label: 'Contá qué te pasa', href: '#contacto' }, { label: 'Ver integraciones', href: '/soluciones/integraciones' }]
  }
] as const satisfies readonly HeroSlide[];

export const slogan = 'Si tiene solución, no es un problema.';

export const aboutLead = { start: 'Desarrollo de software', accent: 'a la medida de cada proyecto' } as const;
export const aboutText =
  'SDT desarrolla soluciones IT a medida para empresas, comercios, profesionales y particulares: del análisis a la puesta en marcha y el soporte.';
export const aboutPoints = ['Análisis a medida', 'Entregas por etapas', 'Soporte continuo'] as const;

/*
 * Who answers. SDT is one person (PRODUCT.md), said without first person.
 * Said once in words, closing the contact section; the about section carries
 * it only through its first point.
 */

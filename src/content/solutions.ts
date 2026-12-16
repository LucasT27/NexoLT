import { modules, type ModuleId } from './modules';
import { getProblem, type ProblemId } from './problems';

export type SolutionSlug = 'sistemas-de-gestion' | 'integraciones' | 'webs-y-tiendas' | 'automatizaciones';

export type Solution = {
  slug: SolutionSlug;
  title: string;
  intro: string;
  /** Short label over the title on the home's service cards. */
  tagline: string;
  /** Card photo under public/. */
  photo: string;
  problemIds: readonly ProblemId[];
  /** The problem preselected in the contact form; null when the page covers several. */
  contactProblem: ProblemId | null;
};

export const solutions: readonly Solution[] = [
  {
    slug: 'sistemas-de-gestion',
    tagline: 'para el día a día del negocio',
    photo: '/photos/sistemas-de-gestion.jpg',
    title: 'Sistemas de gestión',
    intro: 'Stock, ventas, caja, clientes y turnos, conectados en un mismo sistema.',
    problemIds: ['stock', 'planillas', 'numeros', 'turnos', 'consorcios'],
    contactProblem: null
  },
  {
    slug: 'integraciones',
    tagline: 'para no cargar dos veces',
    photo: '/photos/integraciones.jpg',
    title: 'Integraciones',
    intro: 'Las herramientas que ya usás, como MercadoLibre, MercadoPago y tus planillas, pasándose los datos solas.',
    problemIds: ['integraciones', 'planillas'],
    contactProblem: 'integraciones'
  },
  {
    slug: 'webs-y-tiendas',
    tagline: 'para vender por internet',
    photo: '/photos/webs-y-tiendas.jpg',
    title: 'Webs y tiendas',
    intro: 'Una web para que te encuentren y una tienda para vender online, que se puede conectar con tu stock y tus cobros.',
    problemIds: ['online', 'stock'],
    contactProblem: 'online'
  },
  {
    slug: 'automatizaciones',
    tagline: 'para ganar tiempo',
    photo: '/photos/automatizaciones.jpg',
    title: 'Automatizaciones',
    intro: 'Los pasos que hoy repetís a mano, como avisos, reportes o comprobantes, los hace el sistema.',
    problemIds: ['repetitivo', 'numeros'],
    contactProblem: 'repetitivo'
  }
];

export function getSolution(slug: string): Solution | undefined {
  return solutions.find((s) => s.slug === slug);
}

/** Union of the modules of the solution's problems, in `modules` catalog order. */
export function solutionModules(solution: Solution): ModuleId[] {
  const wanted = new Set<ModuleId>(solution.problemIds.flatMap((id) => getProblem(id).modules));
  return modules.map((m) => m.id).filter((id) => wanted.has(id));
}

/** The first solution, in catalog order, that covers the problem. */
export function solutionForProblem(id: ProblemId): Solution {
  const found = solutions.find((s) => s.problemIds.includes(id));
  if (!found) throw new Error(`No solution covers problem: ${id}`);
  return found;
}

export function solutionPath(slug: SolutionSlug): string {
  return `/soluciones/${slug}`;
}


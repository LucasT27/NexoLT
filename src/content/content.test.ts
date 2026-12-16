import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { problems, isProblemId, getProblem } from './problems';
import { modules } from './modules';
import { faqs, navItems, processSteps, whatsappNumber, whatsappHref } from './site';
import { solutions, getSolution, solutionModules, solutionForProblem, type SolutionSlug } from './solutions';
import { projects, publishedProjects, projectsForSolution, projectAddress, type Project } from './projects';
import { clients, publishedClients, type Client } from './clients';

const publicFileExists = (src: string) => existsSync(path.join(process.cwd(), 'public', src));

describe('content catalogs', () => {
  it('has the eight problems in order', () => {
    expect(problems.map((p) => p.id)).toEqual(['stock', 'planillas', 'numeros', 'turnos', 'consorcios', 'integraciones', 'repetitivo', 'online']);
    expect(problems.map((p) => p.phrase)).toEqual([
      'El stock nunca coincide con lo que hay.',
      'Tengo los datos repartidos entre planillas, cuadernos y WhatsApp.',
      'No sé bien cuánto vendí ni cuánto entró este mes.',
      'Los pedidos, turnos o trabajos se anotan en papel y se pierden.',
      'Los reclamos y consultas de los clientes se pierden entre mensajes.',
      'Cargo lo mismo en MercadoLibre, en la planilla y en el sistema.',
      'Pierdo horas en tareas que se repiten todos los días.',
      'No me encuentran en internet o no puedo vender online.'
    ]);
    expect(getProblem('stock').phrase).toBe('El stock nunca coincide con lo que hay.');
    expect(getProblem('consorcios').outcome).toBe('Cada consulta queda registrada, con quién la atiende y cómo sigue.');
  });
  it('every suggested module exists', () => {
    const ids = new Set(modules.map((m) => m.id));
    for (const p of problems) {
      expect(p.modules.length).toBeGreaterThan(0);
      p.modules.forEach((m) => expect(ids.has(m)).toBe(true));
    }
  });
  it('gives every solution a tagline and a photo under /photos/', () => {
    for (const s of solutions) {
      expect(s.tagline).not.toBe('');
      expect(s.photo).toMatch(/^\/photos\/[a-z-]+\.jpg$/);
      expect(publicFileExists(s.photo), `missing public${s.photo}`).toBe(true);
    }
  });
  it('gives every module a one-line summary', () => {
    for (const m of modules) {
      expect(m.summary).not.toBe('');
      expect(m.summary.endsWith('.')).toBe(true);
      expect(m.summary.length).toBeLessThanOrEqual(90);
    }
  });
  it('consorcios and integraciones use their own modules', () => {
    expect(getProblem('consorcios').modules).toEqual(expect.arrayContaining(['reclamos', 'avisos']));
    expect(getProblem('integraciones').modules).toContain('integraciones');
  });
  it('isProblemId rejects unknown values', () => {
    expect(isProblemId('Stock')).toBe(false);
    expect(isProblemId('')).toBe(false);
    expect(isProblemId(undefined)).toBe(false);
  });
  it('navigation and process match the spec', () => {
    expect(navItems(false).map((n) => n.label)).toEqual(['Inicio', 'Soluciones', 'Contacto']);
    expect(navItems(true).map((n) => n.label)).toEqual(['Inicio', 'Soluciones', 'Trabajos', 'Contacto']);
    expect(processSteps.map((s) => s.title)).toEqual(['Diagnóstico', 'Diseño', 'Desarrollo', 'Acompañamiento']);
  });
  it('FAQ answers never open with a bare "Sí."', () => {
    for (const [, answer] of faqs) expect(answer).not.toMatch(/^Sí\./);
  });
  it('process and FAQ copy speak to the visitor, with no first person and no stock phrases', () => {
    const copy = JSON.stringify({ processSteps, faqs });
    expect(copy).not.toMatch(/\b(nosotros|nuestr[oa]s?|podemos|hacemos)\b/i);
    expect(copy).not.toMatch(/potenci|soluciones integrales|transformación digital/i);
  });

  it('every problem belongs to at least one solution', () => {
    for (const p of problems) expect(solutions.some((s) => s.problemIds.includes(p.id))).toBe(true);
  });
  it('solutionForProblem returns the first solution, in catalog order, that covers the problem', () => {
    const slugOf = (id: Parameters<typeof solutionForProblem>[0]) => solutionForProblem(id).slug;
    for (const id of ['stock', 'planillas', 'numeros', 'turnos', 'consorcios'] as const) expect(slugOf(id)).toBe('sistemas-de-gestion');
    expect(slugOf('integraciones')).toBe('integraciones');
    expect(slugOf('online')).toBe('webs-y-tiendas');
    expect(slugOf('repetitivo')).toBe('automatizaciones');
  });
  it('a solution preselects a problem only when it is its own', () => {
    expect(solutions.map((s) => s.contactProblem)).toEqual([null, 'integraciones', 'online', 'repetitivo']);
    for (const s of solutions) {
      if (s.contactProblem) expect(solutionForProblem(s.contactProblem).slug).toBe(s.slug);
    }
  });
  it('solution modules follow the catalog order', () => {
    const mods = (slug: SolutionSlug) => solutionModules(getSolution(slug)!);
    expect(mods('integraciones')).toEqual(['stock', 'ventas', 'clientes', 'reportes', 'avisos', 'integraciones']);
    expect(mods('webs-y-tiendas')).toEqual(['stock', 'ventas', 'caja', 'tienda']);
    expect(mods('automatizaciones')).toEqual(['ventas', 'caja', 'cobros', 'facturacion', 'reportes', 'avisos']);
    expect(mods('sistemas-de-gestion')).toEqual(['stock', 'ventas', 'caja', 'clientes', 'turnos', 'ordenes', 'cobros', 'reclamos', 'reportes', 'avisos']);
  });
  it('getSolution rejects unknown slugs', () => {
    expect(getSolution('foo')).toBeUndefined();
  });
  it('ships no project, client or WhatsApp number', () => {
    expect(projects).toEqual([]);
    expect(clients).toEqual([]);
    expect(whatsappNumber).toBe('');
  });
  it('every catalog project is complete', () => {
    const slugs = new Set<string>();
    for (const p of projects) {
      expect(slugs.has(p.slug)).toBe(false);
      slugs.add(p.slug);
      expect(p.name).not.toBe('');
      expect(p.rubro).not.toBe('');
      expect(p.challenge).not.toBe('');
      expect(p.done).not.toBe('');
      expect(p.solutions.length).toBeGreaterThan(0);
      for (const shot of [p.screenshots.desktop, p.screenshots.mobile]) {
        expect(shot.src.startsWith(`/projects/${p.slug}/`)).toBe(true);
        expect(shot.width).toBeGreaterThan(0);
        expect(shot.height).toBeGreaterThan(0);
        expect(publicFileExists(shot.src), `missing public${shot.src}`).toBe(true);
      }
      if (p.url) expect(p.url.startsWith('https://')).toBe(true);
    }
  });
  it('every catalog client has a logo', () => {
    for (const c of clients) {
      expect(c.name).not.toBe('');
      expect(c.logo.src.startsWith('/clients/')).toBe(true);
      expect(c.logo.width).toBeGreaterThan(0);
      expect(c.logo.height).toBeGreaterThan(0);
      expect(publicFileExists(c.logo.src), `missing public${c.logo.src}`).toBe(true);
    }
  });
  it('publishedProjects keeps only the published ones', () => {
    const shot = { src: '/projects/x/d.png', width: 1, height: 1 };
    const base: Project = { slug: 'a', name: 'A', rubro: 'r', challenge: 'c', done: 'd', solutions: ['integraciones'], screenshots: { desktop: shot, mobile: shot }, published: true };
    const a = base;
    const b = { ...base, slug: 'b' };
    const c = { ...base, slug: 'c', published: false };
    expect(publishedProjects([a, b, c])).toEqual([a, b]);
  });
  it('projectsForSolution returns only published projects of that solution', () => {
    const shot = { src: '/projects/x/d.png', width: 1, height: 1 };
    const base: Project = { slug: 'a', name: 'A', rubro: 'r', challenge: 'c', done: 'd', solutions: ['integraciones'], screenshots: { desktop: shot, mobile: shot }, published: true };
    const unpublished = { ...base, slug: 'b', published: false };
    const other = { ...base, slug: 'c', solutions: ['webs-y-tiendas' as const] };
    expect(projectsForSolution('integraciones', [base, unpublished, other])).toEqual([base]);
    expect(projectsForSolution('automatizaciones', [base, unpublished, other])).toEqual([]);
  });
  it('publishedClients drops unpublished clients', () => {
    const logo = { src: '/clients/x.svg', width: 1, height: 1 };
    const shown: Client = { name: 'A', logo, published: true };
    const hidden: Client = { name: 'B', logo, published: false };
    expect(publishedClients([shown, hidden])).toEqual([shown]);
    expect(publishedClients([hidden])).toEqual([]);
  });
  it('projectAddress shows the host or the name', () => {
    const shot = { src: '/projects/x/d.png', width: 1, height: 1 };
    const base: Project = { slug: 'a', name: 'Taller', rubro: 'r', challenge: 'c', done: 'd', solutions: ['integraciones'], screenshots: { desktop: shot, mobile: shot }, published: true };
    expect(projectAddress({ ...base, url: 'https://www.taller.com.ar/x' })).toBe('taller.com.ar');
    expect(projectAddress(base)).toBe('Taller');
  });
  it('whatsappHref keeps only digits', () => {
    expect(whatsappHref('+54 9 11 1234-5678')).toBe('https://wa.me/5491112345678');
    expect(whatsappHref('')).toBeNull();
  });
});

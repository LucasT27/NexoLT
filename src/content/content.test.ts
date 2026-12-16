import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { problems, heroProblemIds, isProblemId, getProblem } from './problems';
import { modules } from './modules';
import { faqs, navItems, processSteps, whatsappNumber, whatsappHref } from './site';
import { solutions, getSolution, solutionModules, solutionForProblem, type SolutionSlug } from './solutions';
import { projects, publishedProjects, featuredProject, projectsForSolution, projectAddress, type Project } from './projects';
import { clients, publishedClients, type Client } from './clients';

const publicFileExists = (src: string) => existsSync(path.join(process.cwd(), 'public', src));

describe('content catalogs', () => {
  it('has the seven spec problems in order', () => {
    expect(problems.map((p) => p.id)).toEqual(['stock', 'planillas', 'repetitivo', 'online', 'integraciones', 'turnos', 'consorcios']);
    expect(problems.map((p) => p.phrase)).toEqual(['El stock nunca coincide', 'Todo vive en planillas y WhatsApp', 'Pierdo horas en tareas repetitivas', 'No me encuentran ni me compran online', 'Mis herramientas no se hablan', 'Turnos y órdenes de trabajo en papel', 'Expensas y reclamos por todos lados']);
    expect(getProblem('stock').phrase).toBe('El stock nunca coincide');
    expect(getProblem('consorcios').phrase).toBe('Expensas y reclamos por todos lados');
  });
  it('every suggested module exists and every problem has 3 inputs, 3 outputs, chaos and events', () => {
    const ids = new Set(modules.map((m) => m.id));
    for (const p of problems) {
      expect(p.modules.length).toBeGreaterThan(0);
      p.modules.forEach((m) => expect(ids.has(m)).toBe(true));
      expect(p.inputs).toHaveLength(3);
      expect(p.outputs).toHaveLength(3);
      expect(p.chaos.length).toBeGreaterThanOrEqual(3);
      expect(p.events.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('the stock and turnos chaos sheets keep their lines', () => {
    expect(getProblem('stock').chaos).toContainEqual({ kind: 'sheet', text: 'Stock: 14 / Real: 9' });
    expect(getProblem('turnos').chaos).toContainEqual({ kind: 'sheet', text: 'Orden 118: falta el repuesto' });
  });
  it('consorcios and integraciones use their own modules', () => {
    expect(getProblem('consorcios').modules).toEqual(expect.arrayContaining(['expensas', 'reclamos']));
    expect(getProblem('integraciones').modules).toContain('integraciones');
  });
  it('hero ids point at real problems', () => {
    heroProblemIds.forEach((id) => expect(isProblemId(id)).toBe(true));
  });
  it('isProblemId rejects unknown values', () => {
    expect(isProblemId('Stock')).toBe(false);
    expect(isProblemId('')).toBe(false);
    expect(isProblemId(undefined)).toBe(false);
  });
  it('navigation and process match the spec', () => {
    expect(navItems(false).map((n) => n.label)).toEqual(['Servicios', 'Proceso', 'Contacto']);
    expect(navItems(true).map((n) => n.label)).toEqual(['Servicios', 'Proyectos', 'Proceso', 'Contacto']);
    expect(navItems(true).map((n) => n.href)).toEqual(['#servicios', '#proyectos', '#proceso', '#contacto']);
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

  it('every problem belongs to exactly one solution', () => {
    for (const p of problems) expect(solutions.filter((s) => s.problemIds.includes(p.id))).toHaveLength(1);
  });
  it('a solution preselects a problem only when it has one', () => {
    for (const s of solutions) {
      expect(s.contactProblem).toBe(s.problemIds.length === 1 ? s.problemIds[0] : null);
    }
  });
  it('solution modules follow the catalog order', () => {
    const mods = (slug: SolutionSlug) => solutionModules(getSolution(slug)!);
    expect(mods('integraciones')).toEqual(['stock', 'ventas', 'integraciones']);
    expect(mods('webs-y-tiendas')).toEqual(['stock', 'ventas', 'tienda']);
    expect(mods('automatizaciones')).toEqual(['facturacion', 'reportes', 'whatsapp']);
    expect(mods('sistemas-de-gestion')).toEqual(['stock', 'ventas', 'caja', 'clientes', 'turnos', 'ordenes', 'expensas', 'reclamos', 'reportes', 'whatsapp']);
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
      expect(p.summary).not.toBe('');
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
  it('featuredProject prefers a featured published project', () => {
    const shot = { src: '/projects/x/d.png', width: 1, height: 1 };
    const base: Project = { slug: 'a', name: 'A', rubro: 'r', summary: 's', tags: [], solutions: ['integraciones'], screenshots: { desktop: shot, mobile: shot }, published: true };
    const a = base;
    const b = { ...base, slug: 'b', featured: true };
    const c = { ...base, slug: 'c', featured: true, published: false };
    expect(featuredProject([a, b, c])).toBe(b);
    expect(featuredProject([a, c])).toBe(a);
    expect(featuredProject([c])).toBeNull();
    expect(publishedProjects([a, b, c])).toEqual([a, b]);
  });
  it('projectsForSolution returns only published projects of that solution', () => {
    const shot = { src: '/projects/x/d.png', width: 1, height: 1 };
    const base: Project = { slug: 'a', name: 'A', rubro: 'r', summary: 's', tags: [], solutions: ['integraciones'], screenshots: { desktop: shot, mobile: shot }, published: true };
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
  it('solutionForProblem maps problems to solutions as the spec says', () => {
    for (const id of ['stock', 'planillas', 'turnos', 'consorcios'] as const) expect(solutionForProblem(id).slug).toBe('sistemas-de-gestion');
    expect(solutionForProblem('integraciones').slug).toBe('integraciones');
    expect(solutionForProblem('online').slug).toBe('webs-y-tiendas');
    expect(solutionForProblem('repetitivo').slug).toBe('automatizaciones');
  });
  it('projectAddress shows the host or the name', () => {
    const shot = { src: '/projects/x/d.png', width: 1, height: 1 };
    const base: Project = { slug: 'a', name: 'Taller', rubro: 'r', summary: 's', tags: [], solutions: ['integraciones'], screenshots: { desktop: shot, mobile: shot }, published: true };
    expect(projectAddress({ ...base, url: 'https://www.taller.com.ar/x' })).toBe('taller.com.ar');
    expect(projectAddress(base)).toBe('Taller');
  });
  it('whatsappHref keeps only digits', () => {
    expect(whatsappHref('+54 9 11 1234-5678')).toBe('https://wa.me/5491112345678');
    expect(whatsappHref('')).toBeNull();
  });
});

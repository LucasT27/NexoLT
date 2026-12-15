import { describe, it, expect } from 'vitest';
import { problems, heroProblemIds, isProblemId, getProblem, boardState } from './problems';
import { getModule, modules } from './modules';
import { faqs, rubros, navItems, processSteps } from './site';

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
  it('every problem gives each of its suggested modules a board state, and only those', () => {
    for (const p of problems) {
      expect(Object.keys(p.board).sort()).toEqual([...p.modules].sort());
      for (const state of Object.values(p.board)) expect(state?.trim()).toBeTruthy();
    }
  });
  it('board states read as states of the illustrative system, not business figures', () => {
    const states = [...modules.map((m) => m.state), ...problems.flatMap((p) => Object.values(p.board))];
    for (const state of states) {
      expect(state).not.toMatch(/%/);
      // A bare number is a metric; a state says what happened to something.
      expect(state).not.toMatch(/^[\d.,\s]+$/);
      expect(state).toMatch(/[a-záéíóúñ]/i);
    }
  });
  it('the board answers the chaos of the chosen problem', () => {
    expect(getProblem('stock').chaos).toContainEqual({ kind: 'sheet', text: 'Stock: 14 / Real: 9' });
    expect(boardState(getProblem('stock'), 'stock')).toBe('Stock: 9 · sincronizado');
    expect(getProblem('turnos').chaos).toContainEqual({ kind: 'sheet', text: 'Orden 118: falta el repuesto' });
    expect(boardState(getProblem('turnos'), 'ordenes')).toBe('Orden 118 · repuesto pedido');
  });
  it('a module the problem does not suggest shows its own state', () => {
    expect(getProblem('stock').modules).not.toContain('turnos');
    expect(boardState(getProblem('stock'), 'turnos')).toBe(getModule('turnos').state);
  });
  it('consorcios and integraciones use their own modules', () => {
    expect(getProblem('consorcios').modules).toEqual(expect.arrayContaining(['expensas', 'reclamos']));
    expect(getProblem('integraciones').modules).toContain('integraciones');
  });
  it('hero ids and rubros point at real problems', () => {
    heroProblemIds.forEach((id) => expect(isProblemId(id)).toBe(true));
    rubros.forEach((r) => expect(isProblemId(r.problemId)).toBe(true));
    expect(rubros.map((r) => r.label)).toContain('Asociaciones y clubes');
  });
  it('isProblemId rejects unknown values', () => {
    expect(isProblemId('Stock')).toBe(false);
    expect(isProblemId('')).toBe(false);
    expect(isProblemId(undefined)).toBe(false);
  });
  it('navigation and process match the spec', () => {
    expect(navItems.map((n) => n.label)).toEqual(['Problemas', 'A medida', 'Proceso', 'Rubros']);
    expect(navItems.map((n) => n.href)).toEqual(['#problemas', '#a-medida', '#proceso', '#rubros']);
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
});

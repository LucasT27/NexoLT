import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';

describe('next.config redirects', () => {
  it('permanently redirects the removed pages', async () => {
    const r = await nextConfig.redirects!();
    const map = Object.fromEntries(r.map((x) => [x.source, [x.destination, x.permanent]]));
    expect(map).toEqual({
      '/soluciones': ['/#servicios', true],
      '/integraciones': ['/soluciones/integraciones', true],
      '/rubros': ['/#servicios', true],
      '/implementacion': ['/#proceso', true],
      '/proyectos': ['/#proyectos', true]
    });
  });
});

import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';

describe('next.config redirects', () => {
  it('permanently redirects the removed pages', async () => {
    const r = await nextConfig.redirects!();
    const map = Object.fromEntries(r.map((x) => [x.source, [x.destination, x.permanent]]));
    expect(map).toEqual({
      '/soluciones': ['/#problemas', true],
      '/integraciones': ['/#problemas', true],
      '/rubros': ['/#rubros', true],
      '/implementacion': ['/#proceso', true],
      '/proyectos': ['/', true]
    });
  });
});

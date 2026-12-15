// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as contacto from './contacto/opengraph-image';
import * as root from './opengraph-image';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('social image', () => {
  // /contacto sets its own openGraph, which drops the root file's image
  // (metadata.test.ts pins that), so it must ship the same card itself.
  it('/contacto re-exports the root card with the same alt, size and type', () => {
    expect(contacto.default).toBe(root.default);
    expect(contacto.alt).toBe(root.alt);
    expect(contacto.size).toEqual(root.size);
    expect(contacto.contentType).toBe(root.contentType);
    expect(root.size).toEqual({ width: 1200, height: 630 });
    expect(root.contentType).toBe('image/png');
  });

  it('still renders a PNG when the font download fails (offline build)', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', fetchMock);

    const response = await root.default();

    expect(fetchMock).toHaveBeenCalled();
    expect(response).toBeInstanceOf(Response);
    const png = new Uint8Array(await response.arrayBuffer());
    expect([...png.slice(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  }, 30_000);
});

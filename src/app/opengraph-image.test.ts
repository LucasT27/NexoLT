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

  describe('fonts', () => {
    // Records the options instead of drawing, and serves a fake font for each
    // Archivo instance whose axes are not in `failing`.
    async function fontsPassed(failing: string[]) {
      vi.resetModules();
      const options: { fonts?: { name: string }[] }[] = [];
      vi.doMock('next/og', () => ({
        ImageResponse: class {
          constructor(_element: unknown, init: (typeof options)[number]) {
            options.push(init);
          }
        }
      }));
      vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string) => {
          if (!url.includes('css2')) return new Response(new ArrayBuffer(8));
          if (failing.some((axes) => url.includes(axes))) throw new Error('offline');
          return new Response("src: url(https://fonts.gstatic.test/a.ttf) format('truetype');");
        })
      );
      const { default: render } = await import('./opengraph-image');
      await render();
      vi.doUnmock('next/og');
      return options[0].fonts;
    }

    it('passes both Archivo instances when both load', async () => {
      expect((await fontsPassed([]))?.map((font) => font.name)).toEqual(['Archivo Display', 'Archivo']);
    });

    it('passes neither when only one loads, so the card never mixes faces', async () => {
      expect(await fontsPassed(['120,780'])).toBeUndefined();
      expect(await fontsPassed(['100,450'])).toBeUndefined();
    });
  });
});

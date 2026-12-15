// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isValidElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { solutions } from '@/content/solutions';
import { palette } from '@/lib/palette';
import * as contacto from './contacto/opengraph-image';
import * as root from './opengraph-image';
import * as solucion from './soluciones/[slug]/opengraph-image';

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

  // Same for the solution pages. The card sits in a dynamic segment, so it
  // lists the four slugs itself to be generated at build time.
  it('/soluciones/[slug] re-exports the root card, for the four slugs only', async () => {
    expect(solucion.default).toBe(root.default);
    expect(solucion.alt).toBe(root.alt);
    expect(solucion.size).toEqual(root.size);
    expect(solucion.contentType).toBe(root.contentType);
    expect(await solucion.generateStaticParams()).toEqual(solutions.map(({ slug }) => ({ slug })));
    expect(solucion.dynamicParams).toBe(false);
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

  // Records what the card would draw instead of drawing it, and serves a
  // fake font for each Archivo instance whose axes are not in `failing`.
  async function captured(failing: string[] = []) {
    vi.resetModules();
    const calls: { element: ReactNode; init: { fonts?: { name: string }[] } }[] = [];
    vi.doMock('next/og', () => ({
      ImageResponse: class {
        constructor(element: ReactNode, init: (typeof calls)[number]['init']) {
          calls.push({ element, init });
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
    return calls[0];
  }

  /** Every element of the card, depth first. */
  function elements(node: ReactNode): { type: unknown; props: Record<string, unknown> }[] {
    if (Array.isArray(node)) return node.flatMap(elements);
    if (!isValidElement<Record<string, unknown>>(node)) return [];
    return [{ type: node.type, props: node.props }, ...elements(node.props.children as ReactNode)];
  }

  /** The card's text, joined. */
  function text(node: ReactNode): string {
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(text).join(' ');
    return isValidElement<{ children?: ReactNode }>(node) ? text(node.props.children) : '';
  }

  it('names the brand SDT in its alt text and nowhere names the previous one', async () => {
    expect(root.alt).toBe('SDT: Dejá las planillas. Tu negocio en un solo sistema.');
    const { element } = await captured();
    expect(text(element)).not.toMatch(/nexo/i);
  });

  it('carries the approved logo file as it is, on the logo navy', async () => {
    const { element } = await captured();
    const logo = elements(element).find((el) => el.type === 'img');
    const src = String(logo?.props.src);
    expect(src.startsWith('data:image/svg+xml;base64,')).toBe(true);
    const svg = Buffer.from(src.split(',')[1], 'base64').toString('utf8');
    expect(svg).toBe(readFileSync(join(process.cwd(), 'public/brand/sdt-logo.svg'), 'utf8'));
    expect(logo?.props.alt).toBe('SDT');
    const card = elements(element)[0];
    expect((card.props.style as { backgroundColor: string }).backgroundColor).toBe(palette.bg);
  });

  describe('fonts', () => {
    const fontsPassed = async (failing: string[]) => (await captured(failing)).init.fonts;

    it('passes both Archivo instances when both load', async () => {
      expect((await fontsPassed([]))?.map((font) => font.name)).toEqual(['Archivo Display', 'Archivo']);
    });

    it('passes neither when only one loads, so the card never mixes faces', async () => {
      expect(await fontsPassed(['120,780'])).toBeUndefined();
      expect(await fontsPassed(['100,450'])).toBeUndefined();
    });
  });
});

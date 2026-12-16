// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const icon = read('src/app/icon.svg');
const logo = read('public/brand/sdt-logo.svg');

const fills = (svg: string) => [...svg.matchAll(/fill="(#[0-9a-f]{6})"/gi)].map(([, hex]) => hex.toLowerCase());
const subpaths = (svg: string) =>
  [...svg.matchAll(/ d="([^"]+)"/g)].flatMap(([, d]) => d.split(/(?=M)/).map((part) => part.trim()));

describe('favicon', () => {
  it('uses only the logo colors, on the logo navy', () => {
    expect(new Set(fills(icon))).toEqual(new Set(['#23335d', '#0878a0', '#2bc6e9', '#ffffff']));
    expect(icon).toMatch(/<rect[^>]+fill="#23335D"/);
  });

  it('draws only shapes taken from the logo, unchanged', () => {
    const shapes = subpaths(icon);
    expect(shapes.length).toBeGreaterThan(0);
    const logoShapes = new Set(subpaths(logo));
    for (const shape of shapes) expect(logoShapes.has(shape), shape.slice(0, 40)).toBe(true);
  });
});

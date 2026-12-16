// @vitest-environment node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { accentFill, mixHex, palette, type PaletteToken } from './palette';

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

/** The value of a custom property in the :root token block. */
function token(name: string): string | undefined {
  return css.match(new RegExp(`^\\s*--${name}:\\s*([^;]+);`, 'm'))?.[1].trim();
}

const kebab = (key: string) => key.replace(/([A-Z0-9])/g, '-$1').toLowerCase();
const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/* WCAG 2.x relative luminance and contrast ratio. */
function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const p = palette;
const fills = {
  page: p.page, 'page-alt': p.pageAlt, 'page-tint': p.pageTint, 'accent-soft': p.accentSoft,
  navy: p.navy, 'navy-deep': p.navyDeep, accent: p.accent, 'accent-hover': p.accentHover, whatsapp: p.whatsapp
};
type Fill = keyof typeof fills;
const TEXT = 4.5;
const UI = 3;
const pairs: [PaletteToken, Fill[], number][] = [
  ['ink', ['page', 'page-alt', 'page-tint'], TEXT],
  ['text', ['page', 'page-alt', 'page-tint', 'accent-soft'], TEXT],
  ['accentDeep', ['page', 'page-alt'], TEXT],
  ['onAccent', ['accent', 'accent-hover', 'whatsapp'], TEXT],
  ['onDark', ['navy', 'navy-deep'], TEXT],
  ['onDarkMuted', ['navy', 'navy-deep'], TEXT],
  ['accent', ['navy', 'navy-deep'], TEXT],
  ['danger', ['page', 'page-alt'], TEXT],
  ['success', ['page', 'page-alt'], TEXT],
  // Field borders, icons in their soft squares and focus rings.
  ['lineStrong', ['page', 'page-alt'], UI],
  ['accentDeep', ['accent-soft', 'page-tint'], UI]
];

describe('palette', () => {
  it('is the SDT logo: navy bands, logo cyan accent, logo teal for text', () => {
    expect(palette.navy).toBe('#23335d');
    expect(palette.accent).toBe('#2bc6e9');
    expect(palette.accentDeep).toBe('#0878a0');
  });

  it('matches the tokens in globals.css', () => {
    for (const [key, value] of Object.entries(palette)) {
      expect(token(kebab(key)), `--${kebab(key)}`).toBe(value);
    }
  });

  it('keeps each -rgb triplet equal to its color', () => {
    const triplets = [...css.matchAll(/^\s*--([a-z0-9-]+)-rgb:\s*([^;]+);/gm)];
    expect(triplets.length).toBeGreaterThan(0);
    for (const [, name, value] of triplets) {
      const hex = token(name);
      if (hex) expect(value.trim().split(/\s+/).map(Number), `--${name}-rgb`).toEqual(channels(hex));
    }
  });

  it('mixes accentFill for the social card from navy and the logo teal', () => {
    expect(accentFill).toBe(mixHex(palette.navy, palette.accentDeep, 0.34));
  });

  it.each(pairs)('%s meets WCAG AA on each of its backgrounds', (text, backgrounds, minimum) => {
    for (const fill of backgrounds) {
      expect(contrast(palette[text], fills[fill]), `${text} on ${fill}`).toBeGreaterThanOrEqual(minimum);
    }
  });

  it('leaves no trace of the old near-black, sky-400 cyan or emerald-400 green in the source', () => {
    const old = [['06', '0a', '13'], ['38', 'bd', 'f8'], ['34', 'd3', '99']];
    const pattern = new RegExp(
      old.flatMap((hex) => [`#${hex.join('')}`, `rgba?\\(\\s*${hex.map((h) => Number.parseInt(h, 16)).join(',\\s*')}\\b`]).join('|'),
      'i'
    );
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(tsx?|css|svg)$/.test(name)) files.push(path);
      }
    };
    walk(join(process.cwd(), 'src'));
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) expect(readFileSync(file, 'utf8'), file).not.toMatch(pattern);
  });
});

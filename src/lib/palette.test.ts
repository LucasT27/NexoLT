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

/** `color` at `alpha` over `under`: the same sRGB blend as a mix. */
const over = (color: string, under: string, alpha: number) => mixHex(under, color, alpha);

const p = palette;
const appSide = mixHex(p.surface, p.bg, 0.5);

/* Every place a color sits on another, with the fill as the stylesheet
   builds it (soft fills are translucent over what lies beneath). */
const fills = {
  bg: p.bg,
  surface: p.surface,
  'surface-2': p.surface2,
  'header (bg 74% over surface-2)': over(p.bg, p.surface2, 0.74),
  'app sidebar (bg 50% surface)': appSide,
  'tile (bg 55% surface)': mixHex(p.surface, p.bg, 0.55),
  '--accent-fill (selected control, core box)': accentFill,
  '--accent-soft over bg (ghost hover, toggle thumb)': over(p.accentDeep, p.bg, 0.32),
  '--accent-soft over app sidebar (active module)': over(p.accentDeep, appSide, 0.32),
  'input node (problem 9% bg)': mixHex(p.bg, p.problem, 0.09),
  'output node (solved 8% bg)': mixHex(p.bg, p.solved, 0.08),
  'sheet conflict (problem 12% surface-2)': mixHex(p.surface2, p.problem, 0.12),
  'note (problem 5% surface)': mixHex(p.surface, p.problem, 0.05),
  '--problem-soft over surface (form alert)': over(p.problem, p.surface, 0.14),
  '--problem-soft over bg (toggle thumb)': over(p.problem, p.bg, 0.14),
  '--solved-soft over surface (results, sent)': over(p.solved, p.surface, 0.12),
  accent: p.accent,
  'accent-hover': p.accentHover,
  'accent-deep (selection)': p.accentDeep
};
type Fill = keyof typeof fills;

const TEXT = 4.5;
const UI = 3;

const pairs: [PaletteToken, Fill[], number][] = [
  ['ink', ['bg', 'surface', 'surface-2', 'header (bg 74% over surface-2)', 'tile (bg 55% surface)', '--accent-fill (selected control, core box)', '--accent-soft over bg (ghost hover, toggle thumb)', 'sheet conflict (problem 12% surface-2)', 'note (problem 5% surface)', '--problem-soft over bg (toggle thumb)'], TEXT],
  ['muted', ['bg', 'surface', 'surface-2', 'header (bg 74% over surface-2)', 'app sidebar (bg 50% surface)', 'tile (bg 55% surface)', 'note (problem 5% surface)', '--problem-soft over bg (toggle thumb)', '--accent-soft over bg (ghost hover, toggle thumb)'], TEXT],
  ['accentInk', ['bg', 'surface', 'tile (bg 55% surface)', '--accent-fill (selected control, core box)', '--accent-soft over app sidebar (active module)'], TEXT],
  ['accentHover', ['bg'], TEXT],
  ['problemInk', ['bg', 'surface', 'surface-2', 'input node (problem 9% bg)', 'sheet conflict (problem 12% surface-2)', 'note (problem 5% surface)', '--problem-soft over surface (form alert)'], TEXT],
  ['solvedInk', ['bg', 'surface', 'output node (solved 8% bg)', '--solved-soft over surface (results, sent)'], TEXT],
  ['onAccent', ['accent', 'accent-hover'], TEXT],
  ['onAccentDeep', ['accent-deep (selection)'], TEXT],
  // Controls, focus rings, markers and wires.
  ['accent', ['bg', 'surface', 'surface-2', '--accent-fill (selected control, core box)'], UI],
  ['lineStrong', ['bg', 'surface'], UI],
  ['problem', ['bg', 'surface', 'surface-2', '--accent-fill (selected control, core box)'], UI],
  ['solved', ['bg', 'surface', 'surface-2'], UI]
];

describe('palette', () => {
  it('is the SDT logo: navy page, logo cyan for the system, logo teal as its face', () => {
    expect(palette.bg).toBe('#23335d');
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

  it('builds --accent-fill with the same mix as the code copy', () => {
    expect(token('accent-fill')).toBe('color-mix(in srgb, var(--accent-deep) 34%, var(--surface))');
    expect(accentFill).toBe(mixHex(palette.surface, palette.accentDeep, 0.34));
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

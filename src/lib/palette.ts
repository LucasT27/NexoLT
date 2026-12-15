/**
 * The site palette for code that cannot read the CSS custom properties: the
 * 3D scene (WebGL colors), the social card (drawn on the server) and the
 * browser theme color. The source of truth is the token block in
 * src/app/globals.css; palette.test.ts fails if a value here drifts from it,
 * and checks the contrast of every text and control pair.
 *
 * bg, accent and accentDeep are the SDT logo's navy, cyan and teal.
 */
export const palette = {
  bg: '#23335d',
  surface: '#2b3c67',
  surface2: '#364773',
  line: '#42547e',
  lineStrong: '#8493b7',
  ink: '#f0f3fb',
  muted: '#b6c1d9',

  accent: '#2bc6e9',
  accentInk: '#a1e7fc',
  accentHover: '#6fd8f5',
  onAccent: '#0d1730',
  accentDeep: '#0878a0',
  onAccentDeep: '#ffffff',

  problem: '#f47c6e',
  problemInk: '#fec6be',

  solved: '#69d98d',
  solvedInk: '#bfefcb'
} as const;

export type PaletteToken = keyof typeof palette;

/**
 * `amount` of `to` over `from`, mixed in sRGB like CSS
 * color-mix(in srgb, to amount, from), so a fill drawn in code matches the
 * same mix in the stylesheet.
 */
export function mixHex(from: string, to: string, amount: number): string {
  const a = Number.parseInt(from.slice(1), 16);
  const b = Number.parseInt(to.slice(1), 16);
  return `#${[16, 8, 0]
    .map((shift) => {
      const start = (a >> shift) & 255;
      const end = (b >> shift) & 255;
      return Math.round(start + (end - start) * amount)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

/** --accent-fill: a selected control's face, the logo's teal over a surface. */
export const accentFill = mixHex(palette.surface, palette.accentDeep, 0.34);

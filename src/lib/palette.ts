/**
 * The site palette for code that cannot read the CSS custom properties: the
 * social card (drawn on the server) and the browser theme color. The
 * source of truth is the token block in src/app/globals.css;
 * palette.test.ts fails if a value here drifts from it, and checks the
 * contrast of every text and control pair.
 *
 * navy, accent and accentDeep are the SDT logo's navy, cyan and teal.
 */
export const palette = {
  page: '#ffffff',
  pageAlt: '#f4f6fa',
  pageTint: '#e9f5f9',

  ink: '#16213f',
  text: '#525d77',
  line: '#dfe4ee',
  lineStrong: '#848ea6',

  navy: '#23335d',
  navyDeep: '#121b36',
  onDark: '#f0f3fb',
  onDarkMuted: '#b6c1d9',

  accent: '#2bc6e9',
  accentHover: '#6fd8f5',
  accentSoft: '#e0f6fb',
  accentDeep: '#0878a0',
  onAccent: '#0d1730',

  danger: '#b42318',
  success: '#157f3c',
  whatsapp: '#25d366'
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

/** The social card's system box face: the logo's teal over the navy. */
export const accentFill = mixHex(palette.navy, palette.accentDeep, 0.34);

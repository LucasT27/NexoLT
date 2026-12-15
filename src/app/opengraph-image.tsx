import { ImageResponse } from 'next/og';
import { slogan } from '@/content/site';

/*
 * Social card for every page (Open Graph, and X through og:image).
 * Same world as the hero: night background, a technical grid that fades
 * toward the edges, the wordmark with "LT" in cyan, the hero headline and
 * the slogan. A thin problem → system → solved line keeps the meaning of
 * the three signal colors. Rendered once at build time (no dynamic input).
 */

export const alt = 'NexoLT: Dejá las planillas. Tu negocio en un solo sistema.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The hero h1, one sentence per line (see src/components/hero/hero-section.tsx).
const headline = ['Dejá las planillas.', 'Tu negocio en un solo sistema.'] as const;

const color = {
  bg: '#060a13',
  ink: '#e6edf6',
  muted: '#8d9bb0',
  accent: '#38bdf8',
  problem: '#e0716b',
  solved: '#34d399'
};

/**
 * Fetches a static Archivo instance subset to `text` from Google Fonts (the
 * same source next/font already uses at build time). Satori needs TTF/OTF
 * and static instances, which the CSS API serves to non-browser clients.
 * Returns null on any failure so the card still renders with the built-in font.
 */
async function loadArchivo(axes: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const query = `family=Archivo:wdth,wght@${axes}&text=${encodeURIComponent(text)}`;
    const css = await fetch(`https://fonts.googleapis.com/css2?${query}`, {
      signal: AbortSignal.timeout(8000)
    }).then((res) => (res.ok ? res.text() : ''));
    const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const font = await fetch(src, { signal: AbortSignal.timeout(8000) });
    return font.ok ? await font.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** The grid as SVG: Satori draws CSS radial gradients without transparency,
 *  so the fade toward the edges is an SVG mask. */
function Grid() {
  return (
    <svg
      width={size.width}
      height={size.height}
      viewBox={`0 0 ${size.width} ${size.height}`}
      style={{ position: 'absolute', top: 0, left: 0 }}
    >
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(56, 189, 248, 0.16)" strokeWidth="1" />
        </pattern>
        <radialGradient id="fade" cx="0.66" cy="0.44" r="0.62">
          <stop offset="0.15" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id="fade-mask">
          <rect width={size.width} height={size.height} fill="url(#fade)" />
        </mask>
      </defs>
      <rect width={size.width} height={size.height} fill="url(#grid)" mask="url(#fade-mask)" />
    </svg>
  );
}

export default async function OpengraphImage() {
  const [display, body] = await Promise.all([
    loadArchivo('120,780', `NexoLT${headline.join('')}`),
    loadArchivo('100,450', slogan)
  ]);

  const fonts = [
    ...(display ? [{ name: 'Archivo Display', data: display, weight: 800 as const, style: 'normal' as const }] : []),
    ...(body ? [{ name: 'Archivo', data: body, weight: 400 as const, style: 'normal' as const }] : [])
  ];

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '68px 80px 64px',
          backgroundColor: color.bg,
          color: color.ink,
          fontFamily: 'Archivo'
        }}
      >
        <Grid />

        {/* Satori leaves a little extra room between two text nodes; the
            negative margin closes "Nexo" and "LT" up like the site logo. */}
        <div style={{ display: 'flex', fontFamily: 'Archivo Display', fontSize: 40 }}>
          <span>Nexo</span>
          <span style={{ marginLeft: -3, color: color.accent }}>LT</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontFamily: 'Archivo Display',
              fontSize: 66,
              lineHeight: 1.08,
              letterSpacing: '-0.028em'
            }}
          >
            {headline.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 30, color: color.muted }}>{slogan}</div>
        </div>

        {/* problem → system → solved */}
        <div style={{ display: 'flex', alignItems: 'center', width: 360 }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.problem }} />
          <div style={{ flexGrow: 1, height: 2, backgroundColor: color.problem, opacity: 0.55 }} />
          <div
            style={{
              width: 22,
              height: 22,
              border: `2px solid ${color.accent}`,
              borderRadius: 4,
              backgroundColor: 'rgba(56, 189, 248, 0.14)'
            }}
          />
          <div style={{ flexGrow: 1, height: 2, backgroundColor: color.solved, opacity: 0.55 }} />
          <div style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.solved }} />
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length > 0 ? fonts : undefined }
  );
}

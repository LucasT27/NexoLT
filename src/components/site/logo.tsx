/** The logo's viewBox (76 76 2884 712): its intrinsic proportions. */
const LOGO_WIDTH = 2884;
const LOGO_HEIGHT = 712;

/**
 * The SDT logo: the owner-approved vector in public/brand/sdt-logo.svg,
 * used as it is (white letters, the D's chevron in cyan over its teal face).
 * An image file rather than inline SVG: its paths weigh about 16 kB, and
 * inline they would ride in every page's HTML, its RSC payload and the
 * header's client bundle, twice (header and footer). The file is fetched
 * once and cached. Width and height carry the proportions, so the box is
 * reserved before it loads; CSS sets the rendered size.
 */
export function Logo() {
  return <img className="logo" src="/brand/sdt-logo.svg" alt="SDT" width={LOGO_WIDTH} height={LOGO_HEIGHT} decoding="async" />;
}

// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

describe('globals.css', () => {
  it('keeps anchored titles clear of the fixed header', () => {
    expect(css).toMatch(/scroll-padding-top:\s*calc\(var\(--header-h-compact\)\s*\+\s*16px\)/);
  });

  it('turns every transition and animation off for reduced motion, and never leaves Reveal content hidden', () => {
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toMatch(/transition:\s*none\s*!important/);
    expect(block).toMatch(/animation:\s*none\s*!important/);
    expect(block).toMatch(/\[data-reveal\][^{]*\{[^}]*opacity:\s*1\s*!important/);
  });

  it('keeps the focus ring on form fields (no outline: none on :focus)', () => {
    const rule = css.match(/select:focus,\s*textarea:focus\s*\{[^}]*\}/);
    expect(rule).not.toBeNull();
    expect(rule![0]).not.toMatch(/outline:\s*none/);
  });

  it('stops the two title cursors blinking (WCAG 2.2.2) and leaves them visible', () => {
    const cursors = [...css.matchAll(/(\.hero__kicker::after|\.clients__title::after)\s*\{[^}]*\}/g)];
    expect(cursors).toHaveLength(2);
    for (const [rule] of cursors) {
      expect(rule).toMatch(/animation:\s*hero-cursor\s+1s\s+steps\(1\)\s+\d+\s*;/);
      expect(rule).not.toMatch(/infinite/);
    }
    expect(css).toMatch(/@keyframes hero-cursor\s*\{[^@]*100%\s*\{\s*opacity:\s*1;/);
  });

  it('gives the floating buttons a two-tone focus ring and lets long band titles wrap', () => {
    for (const name of ['up', 'whatsapp']) {
      const rule = css.match(new RegExp('\\.floating-actions__' + name + ':focus-visible\\s*\\{[^}]*\\}'));
      expect(rule).not.toBeNull();
      expect(rule![0]).toMatch(/outline:\s*2px solid var\(--accent-deep\)/);
      expect(rule![0]).toMatch(/outline-offset:\s*2px/);
      expect(rule![0]).toMatch(/box-shadow:[^;]*0 0 0 2px var\(--page\)/);
    }
    expect(css).toMatch(/\.page-band__title\s*\{[^}]*overflow-wrap:\s*break-word/);
  });

  it('puts the #top target on <body>, not on the fixed header', () => {
    const layout = readFileSync(join(process.cwd(), 'src/app/layout.tsx'), 'utf8');
    expect(layout).toMatch(/<body id="top">/);
  });
});

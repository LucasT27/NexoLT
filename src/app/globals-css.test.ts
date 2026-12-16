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
});

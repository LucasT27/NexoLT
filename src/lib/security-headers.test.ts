import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';
import { contentSecurityPolicy } from './security-headers';

describe('security headers', () => {
  it('lets the form reach Formspree and nothing else outside the site', () => {
    const csp = contentSecurityPolicy(false);
    expect(csp).toContain("connect-src 'self' https://formspree.io");
    expect(csp).toContain("form-action 'self' https://formspree.io");
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  it("allows eval only in development", () => {
    expect(contentSecurityPolicy(false)).not.toContain('unsafe-eval');
    expect(contentSecurityPolicy(true)).toContain("'unsafe-eval'");
  });

  it('sends the policy and HSTS on every path', async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toHaveLength(1);
    expect(rules[0].source).toBe('/:path*');
    expect(rules[0].headers.map((h) => h.key)).toEqual(['Content-Security-Policy', 'Strict-Transport-Security']);
  });
});

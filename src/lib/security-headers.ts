import { FORMSPREE_ENDPOINT } from './formspree';

/** The only other origin the page talks to: the contact form's inbox. */
const FORM_ORIGIN = new URL(FORMSPREE_ENDPOINT).origin;

/**
 * Content Security Policy for every page. Scripts, styles, fonts and images
 * come from the site itself; the form may post only to Formspree; no other
 * site can frame the pages. Inline scripts stay allowed because Next.js
 * hydrates with them (a nonce would make every page dynamic). Dev adds
 * 'unsafe-eval', which React's dev tooling needs.
 */
export function contentSecurityPolicy(isDev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${FORM_ORIGIN}`,
    `form-action 'self' ${FORM_ORIGIN}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'"
  ].join('; ');
}

export function securityHeaders(isDev: boolean): { key: string; value: string }[] {
  return [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy(isDev) },
    { key: 'Strict-Transport-Security', value: 'max-age=31536000' }
  ];
}

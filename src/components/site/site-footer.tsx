import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { PRIVACY_PATH } from '@/content/legal';
import { slogan, socialLinks, whatsappHref, whatsappNumber } from '@/content/site';
import { solutionPath, solutions } from '@/content/solutions';
import { publishedProjects } from '@/content/projects';
import { Logo } from './logo';

const NEW_TAB_NOTE = <span className="visually-hidden">(se abre en una pestaña nueva)</span>;

export function SiteFooter({
  showProjects = publishedProjects().length > 0,
  whatsapp = whatsappHref(whatsappNumber)
}: {
  showProjects?: boolean;
  whatsapp?: string | null;
}) {
  const chevron = <ChevronRight size={14} strokeWidth={2} aria-hidden="true" className="site-footer__chevron" />;

  return (
    <footer className="site-footer on-dark">
      <div className="site-footer__grid shell">
        <div className="site-footer__brand">
          <Link href="/" aria-label="SDT, inicio">
            <Logo />
          </Link>
          <p className="site-footer__about">Desarrollo de soluciones IT a medida.</p>
        </div>

        <nav aria-labelledby="footer-soluciones">
          <p id="footer-soluciones" className="site-footer__title">
            Soluciones
          </p>
          <ul className="site-footer__links">
            {solutions.map((solution) => (
              <li key={solution.slug}>
                <Link href={solutionPath(solution.slug)}>
                  {chevron}
                  {solution.title}
                </Link>
              </li>
            ))}
            {showProjects && (
              <li>
                <Link href="/proyectos">
                  {chevron}
                  Proyectos
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <nav aria-labelledby="footer-contacto">
          <p id="footer-contacto" className="site-footer__title">
            Contacto
          </p>
          <ul className="site-footer__links">
            <li>
              <Link href="/contacto">
                {chevron}
                Formulario de contacto
              </Link>
            </li>
            {whatsapp && (
              <li>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  {chevron}
                  WhatsApp{' '}
                  {NEW_TAB_NOTE}
                </a>
              </li>
            )}
            {socialLinks.map(([label, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {chevron}
                  {label}{' '}
                  {NEW_TAB_NOTE}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__cta">
          <p className="site-footer__title">¿Algo se traba en tu negocio?</p>
          <p className="site-footer__slogan">{slogan}</p>
          <Link className="btn btn--primary btn--sm" href="/contacto">
            Contá qué te pasa
          </Link>
        </div>
      </div>

      <div className="site-footer__bar">
        <div className="shell">
          <p>
            © {new Date().getFullYear()} SDT. Todos los derechos reservados. <Link href={PRIVACY_PATH}>Privacidad</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

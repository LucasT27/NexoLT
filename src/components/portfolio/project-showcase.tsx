import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Kicker } from '@/components/site/kicker';
import { projectAddress, type Project } from '@/content/projects';
import { getSolution, solutionPath } from '@/content/solutions';
import { BrowserFrame, PhoneFrame } from './device-frames';
import { ScrollScreen } from './scroll-screen';

/** The browser window with the phone over its lower right corner. */
function Devices({ project }: { project: Project }) {
  const { mobile } = project.screenshots;
  return (
    <div className={mobile ? 'showcase__devices' : 'showcase__devices showcase__devices--solo'}>
      <div className="showcase__browser">
        <BrowserFrame address={projectAddress(project)}>
          <ScrollScreen
            shot={project.screenshots.desktop}
            label={`Captura de ${project.name} en compu`}
            sizes="(min-width: 1024px) 860px, 100vw"
          />
        </BrowserFrame>
      </div>
      {mobile ? (
        <div className="showcase__phone">
          <PhoneFrame>
            <ScrollScreen
              shot={mobile}
              label={`Captura de ${project.name} en celular`}
              sizes="(min-width: 1024px) 220px, 45vw"
            />
          </PhoneFrame>
        </div>
      ) : null}
    </div>
  );
}

/**
 * One work in device frames, with its story: what had to be solved, what was
 * done, the solutions it belongs to and the public link if there is one. No
 * technologies anywhere.
 */
export function ProjectShowcase({ project, headingLevel: Heading = 'h3' }: { project: Project; headingLevel?: 'h2' | 'h3' }) {
  const related = project.solutions.flatMap((slug) => {
    const solution = getSolution(slug);
    return solution ? [solution] : [];
  });

  return (
    <div className="showcase">
      <Devices project={project} />
      <div className="showcase__story">
        <Kicker className="showcase__rubro">{project.rubro}</Kicker>
        <Heading className="showcase__name">{project.name}</Heading>
        <div className="showcase__block">
          <p className="showcase__label">Problema</p>
          <p className="showcase__text">{project.challenge}</p>
        </div>
        <div className="showcase__block">
          <p className="showcase__label">Solución</p>
          <p className="showcase__text">{project.done}</p>
        </div>
        {related.length > 0 ? (
          <div className="showcase__solutions">
            <p className="showcase__label">{related.length === 1 ? 'Tipo de solución' : 'Tipos de solución'}</p>
            <ul className="showcase__pills">
              {related.map((solution) => (
                <li key={solution.slug}>
                  <Link className="showcase__pill" href={solutionPath(solution.slug)}>
                    {solution.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {project.url ? (
          <a className="btn btn--outline btn--sm showcase__visit" href={project.url} target="_blank" rel="noopener noreferrer">
            Visitar{' '}
            <span className="visually-hidden">{project.name} (se abre en una pestaña nueva)</span>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </div>
  );
}

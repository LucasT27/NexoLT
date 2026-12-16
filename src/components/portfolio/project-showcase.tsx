import { ArrowUpRight } from 'lucide-react';
import { projectAddress, type Project } from '@/content/projects';
import { BrowserFrame, PhoneFrame } from './device-frames';
import { ScrollScreen } from './scroll-screen';

/** The browser window with the phone over its lower right corner. */
function Devices({ project }: { project: Project }) {
  return (
    <div className="showcase__devices">
      <div className="showcase__browser">
        <BrowserFrame address={projectAddress(project)}>
          <ScrollScreen
            shot={project.screenshots.desktop}
            label={`Captura de ${project.name} en compu`}
            sizes="(min-width: 1024px) 640px, 100vw"
          />
        </BrowserFrame>
      </div>
      <div className="showcase__phone">
        <PhoneFrame>
          <ScrollScreen
            shot={project.screenshots.mobile}
            label={`Captura de ${project.name} en celular`}
            sizes="(min-width: 1024px) 200px, 45vw"
          />
        </PhoneFrame>
      </div>
    </div>
  );
}

/**
 * One project in device frames, with a quiet caption under them (name,
 * rubro, what was done, tags and the public link if there is one).
 */
export function ProjectShowcase({ project }: { project: Project }) {
  return (
    <div className="showcase">
      <Devices project={project} />
      <div className="showcase__caption">
        <div className="showcase__head">
          <div className="showcase__title">
            <h3 className="showcase__name">{project.name}</h3>
            <p className="showcase__rubro">{project.rubro}</p>
          </div>
          {project.url ? (
            <a className="btn btn--outline btn--sm showcase__visit" href={project.url} target="_blank" rel="noopener noreferrer">
              Visitar{' '}
              <span className="visually-hidden">{project.name} (se abre en una pestaña nueva)</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}
        </div>
        <p className="showcase__summary">{project.summary}</p>
        {project.tags.length > 0 ? (
          <ul className="showcase__tags">
            {project.tags.map((tag) => (
              <li key={tag} className="showcase__tag">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

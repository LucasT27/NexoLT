import { ArrowUpRight } from 'lucide-react';
import { projectAddress, type Project } from '@/content/projects';
import { BrowserFrame, PhoneFrame } from './device-frames';
import { ScrollScreen } from './scroll-screen';

type ProjectShowcaseProps = { project: Project; variant: 'portfolio' | 'hero' };

/** The browser window with the phone over its lower right corner. */
function Devices({ project, variant }: { project: Project; variant: 'portfolio' | 'hero' }) {
  const hero = variant === 'hero';
  return (
    <div className="showcase__devices">
      <div className="showcase__browser">
        <BrowserFrame address={projectAddress(project)}>
          <ScrollScreen
            shot={project.screenshots.desktop}
            label={`Captura de ${project.name} en compu`}
            sizes={hero ? '(min-width: 1024px) 520px, (min-width: 768px) 560px, 100vw' : '(min-width: 1024px) 640px, 100vw'}
          />
        </BrowserFrame>
      </div>
      <div className="showcase__phone">
        <PhoneFrame>
          <ScrollScreen
            shot={project.screenshots.mobile}
            label={`Captura de ${project.name} en celular`}
            sizes={hero ? '(min-width: 768px) 160px, 120px' : '(min-width: 1024px) 200px, 45vw'}
          />
        </PhoneFrame>
      </div>
    </div>
  );
}

/**
 * One project in device frames. The portfolio variant adds a quiet caption
 * under the frames (name, rubro, what was done, tags and the public link if
 * there is one); the hero variant only names the project and its rubro.
 */
export function ProjectShowcase({ project, variant }: ProjectShowcaseProps) {
  if (variant === 'hero') {
    return (
      <figure className="showcase showcase--hero">
        <Devices project={project} variant="hero" />
        <figcaption className="showcase__figcaption">
          {project.name} · {project.rubro}
        </figcaption>
      </figure>
    );
  }

  return (
    <div className="showcase">
      <Devices project={project} variant="portfolio" />
      <div className="showcase__caption">
        <h3 className="showcase__name">{project.name}</h3>
        <p className="showcase__rubro">{project.rubro}</p>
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
        {project.url ? (
          <a className="showcase__visit" href={project.url} target="_blank" rel="noopener noreferrer">
            Visitar{' '}
            <span className="visually-hidden">{project.name} (se abre en una pestaña nueva)</span>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </div>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Kicker } from '@/components/site/kicker';
import { solutionPath, type Solution } from '@/content/solutions';

/** One solution on the home: photo, tagline, title, intro and the way to its page. */
export function ServiceCard({ solution }: { solution: Solution }) {
  return (
    <li className="service-card card card--lift">
      <div className="service-card__photo">
        <Image
          src={solution.photo}
          alt=""
          fill
          sizes="(min-width: 1140px) 555px, (min-width: 768px) 50vw, 100vw"
          className="service-card__img"
        />
      </div>
      <div className="service-card__body">
        <Kicker>{solution.tagline}</Kicker>
        <h3 className="service-card__title">{solution.title}</h3>
        <p className="service-card__intro">{solution.intro}</p>
        <Link className="btn btn--outline btn--sm" href={solutionPath(solution.slug)}>
          Ver más{' '}<span className="visually-hidden">sobre {solution.title.toLowerCase()}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

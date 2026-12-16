import Image from 'next/image';
import { Kicker } from './kicker';

type PageBandProps = {
  /** Id of the h1, for the page's aria-labelledby. */
  headingId: string;
  title: string;
  kicker?: string;
  intro?: string;
  /** Path under /public; drawn behind the title. Without it the band is plain navy. */
  photo?: string;
};

/** The dark band that opens a page of its own: kicker, the page's h1 and an intro. */
export function PageBand({ headingId, title, kicker, intro, photo }: PageBandProps) {
  return (
    <div className="page-band on-dark">
      {photo ? <Image className="page-band__photo" src={photo} alt="" fill priority fetchPriority="high" sizes="100vw" /> : null}
      <div className="page-band__content shell">
        {kicker ? <Kicker>{kicker}</Kicker> : null}
        <h1 id={headingId} className="page-band__title">
          {title}
        </h1>
        {intro ? <p className="page-band__intro">{intro}</p> : null}
      </div>
    </div>
  );
}

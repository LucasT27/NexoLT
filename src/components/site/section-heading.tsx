type SectionHeadingProps = {
  /** Id of the title (an <h2>, or the <h1> at level 1), for the section's aria-labelledby. */
  id: string;
  /** Short technical tag (a word or two). Rendered after the title as a
   *  panel label on a hairline, never as a kicker above it. */
  eyebrow: string;
  title: string;
  intro?: string;
  /** 1 when the section is the whole page (e.g. /contacto); same look. */
  level?: 1 | 2;
};

export function SectionHeading({ id, eyebrow, title, intro, level = 2 }: SectionHeadingProps) {
  const Title = level === 1 ? 'h1' : 'h2';
  return (
    <div className="section-heading">
      <div className="section-heading__row">
        <Title id={id} className="section-heading__title">
          {title}
        </Title>
        <div className="section-heading__tag">
          <span className="mono-label">{eyebrow}</span>
        </div>
      </div>
      {intro ? <p className="section-heading__intro">{intro}</p> : null}
    </div>
  );
}

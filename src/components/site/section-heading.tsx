type SectionHeadingProps = {
  /** Id of the <h2>, for the section's aria-labelledby. */
  id: string;
  /** Short technical tag (a word or two). Rendered after the title as a
   *  panel label on a hairline, never as a kicker above it. */
  eyebrow: string;
  title: string;
  intro?: string;
};

export function SectionHeading({ id, eyebrow, title, intro }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading__row">
        <h2 id={id} className="section-heading__title">
          {title}
        </h2>
        <div className="section-heading__tag">
          <span className="mono-label">{eyebrow}</span>
        </div>
      </div>
      {intro ? <p className="section-heading__intro">{intro}</p> : null}
    </div>
  );
}

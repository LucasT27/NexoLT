type SectionHeadingProps = {
  /** Id of the title (an <h2>, or the <h1> at level 1), for the section's aria-labelledby. */
  id: string;
  title: string;
  intro?: string;
  /** 1 when the section is the whole page (e.g. /contacto); same look. */
  level?: 1 | 2;
};

/** A section's title and its intro. No tag beside or above the title: the
 *  title itself says what the section is about. */
export function SectionHeading({ id, title, intro, level = 2 }: SectionHeadingProps) {
  const Title = level === 1 ? 'h1' : 'h2';
  return (
    <div className="section-heading">
      <Title id={id} className="section-heading__title">
        {title}
      </Title>
      {intro ? <p className="section-heading__intro">{intro}</p> : null}
    </div>
  );
}

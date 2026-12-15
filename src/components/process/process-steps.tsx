import { processSteps } from '@/content/site';

/** The steps, in order: a plain list of what happens in each one. */
export function ProcessSteps() {
  return (
    <ol className="process__steps">
      {processSteps.map((step) => (
        <li key={step.title} className="process__step">
          <h3 className="process__title">{step.title}</h3>
          <p className="process__text">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

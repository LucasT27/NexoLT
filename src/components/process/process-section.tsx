import { SectionHeading } from '@/components/site/section-heading';
import { faqs } from '@/content/site';
import { ProcessSteps } from './process-steps';

/** Section 04: how working together goes, and the questions people ask first. */
export function ProcessSection() {
  return (
    <section id="proceso" className="process" aria-labelledby="proceso-title">
      <div className="shell">
        <SectionHeading
          id="proceso-title"
          title="Así se pasa de las planillas a tu sistema"
          intro="En cada paso sabés qué se está haciendo y qué viene después."
        />
        <ProcessSteps />
        <div className="process__faq">
          <h3 className="process__faq-title">Dudas antes de escribir</h3>
          <div className="process__faq-list">
            {faqs.map(([question, answer]) => (
              <details key={question} className="faq">
                <summary className="faq__summary">{question}</summary>
                <p className="faq__answer">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

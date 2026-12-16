'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Check, CircleAlert, LoaderCircle } from 'lucide-react';
import { AAIP_LEGEND, PRIVACY_PATH } from '@/content/legal';
import { problems } from '@/content/problems';
import {
  buildContactPayload,
  collectContactErrors,
  CONTACT_FIELDS,
  fieldError,
  FORMSPREE_ENDPOINT,
  MESSAGE_MAX_LENGTH,
  sendContact,
  type ContactErrors,
  type ContactField,
  type ContactFields
} from '@/lib/contact';
import { useProblemState } from '@/lib/problem-state';

type Status = 'idle' | 'sending' | 'error' | 'sent';

const SENDING_TEXT = 'Enviando consulta…';
const ERROR_TEXT = 'No se pudo enviar la consulta. Probá de nuevo en unos segundos.';

type TextField = Exclude<ContactField, 'acepto'>;
type TextFields = Pick<ContactFields, TextField>;
type TextControl = HTMLInputElement | HTMLTextAreaElement;

type FieldProps = { id: string; label: string; hint?: string; error?: string; children: ReactNode };

/** Label above the control, then its message; the message id is `${id}-error`. */
function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="contact-field">
      <label className="contact-field__label" htmlFor={id}>
        {label}
        {hint ? (
          <>
            {' '}
            <span className="contact-field__hint">{hint}</span>
          </>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="contact-field__error">
          <CircleAlert size={15} strokeWidth={1.75} aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The contact form. The problem select follows the problem chosen on the
 * page until the visitor picks in it. Alongside what the visitor types it
 * sends where the visitor came from.
 *
 * Validation runs on submit, then on blur. While sending, the button stays
 * focusable but inert (aria-disabled), so the focus is not lost and a second
 * submit is ignored. A failed send keeps everything typed.
 */
export function ContactForm() {
  const { state } = useProblemState();
  const baseId = useId();
  const idFor = (name: string) => `${baseId}-${name}`;

  const [text, setText] = useState<TextFields>({ nombre: '', email: '', mensaje: '' });
  // null until the visitor picks in the select; meanwhile it follows the page.
  const [picked, setPicked] = useState<ContactFields['problema'] | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');

  const sendingRef = useRef(false);
  const gotchaRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const controlRefs = useRef<Partial<Record<ContactField, TextControl | null>>>({});

  const problema = picked ?? (state.problemChosen ? state.problemId : '');
  const fields: ContactFields = { ...text, problema, acepto: accepted };
  const sending = status === 'sending';
  const sent = status === 'sent';

  // The form gives way to the confirmation: move the focus there with it.
  useEffect(() => {
    if (sent) statusRef.current?.focus();
  }, [sent]);

  function onTextChange(event: ChangeEvent<TextControl>) {
    const name = event.target.name as TextField;
    const next = { ...text, [name]: event.target.value };
    setText(next);
    // A flagged field drops its message as soon as it is fixed; new
    // messages only appear on blur or submit, never mid-typing.
    if (errors[name] && !fieldError(name, { ...next, problema, acepto: accepted })) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  }

  function onTextBlur(event: FocusEvent<TextControl>) {
    if (!attempted) return;
    const name = event.target.name as ContactField;
    setErrors((current) => ({ ...current, [name]: fieldError(name, fields) ?? undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;

    const found = collectContactErrors(fields);
    const firstInvalid = CONTACT_FIELDS.find((field) => found[field]);
    // Commit the messages before moving the focus, so a screen reader lands
    // on a field that already says it is invalid and why.
    flushSync(() => {
      setAttempted(true);
      setErrors(found);
      if (firstInvalid) setStatus('idle');
    });
    if (firstInvalid) {
      controlRefs.current[firstInvalid]?.focus();
      return;
    }

    // Honeypot filled: a bot. Formspree would drop it silently and answer
    // OK, so do the same without sending anything.
    const gotcha = gotchaRef.current?.value ?? '';
    if (gotcha) {
      setStatus('sent');
      return;
    }

    sendingRef.current = true;
    setStatus('sending');
    const ok = await sendContact(buildContactPayload(fields, { origin: state.origin, gotcha }));
    sendingRef.current = false;
    setStatus(ok ? 'sent' : 'error');
  }

  function onConsentChange(event: ChangeEvent<HTMLInputElement>) {
    const checked = event.target.checked;
    setAccepted(checked);
    if (errors.acepto && checked) setErrors((current) => ({ ...current, acepto: undefined }));
  }

  const invalidProps = (name: ContactField) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${idFor(name)}-error` : undefined
  });

  const textProps = (name: TextField) => ({
    id: idFor(name),
    name,
    value: text[name],
    required: true,
    onChange: onTextChange,
    onBlur: onTextBlur,
    ref: (node: TextControl | null) => {
      controlRefs.current[name] = node;
    },
    ...invalidProps(name)
  });

  return (
    <div className="contact-form" data-status={status}>
      {/* method and action only matter if someone sends before the script
          loads: the browser then posts straight to Formspree, instead of
          putting their data in this page's address. */}
      {sent ? null : (
        <form className="contact-form__form" method="post" action={FORMSPREE_ENDPOINT} onSubmit={onSubmit} noValidate>
          <div className="contact-form__row">
            <Field id={idFor('nombre')} label="Nombre" error={errors.nombre}>
              <input {...textProps('nombre')} type="text" autoComplete="name" autoCapitalize="words" maxLength={120} />
            </Field>
            <Field id={idFor('email')} label="Email" error={errors.email}>
              <input {...textProps('email')} type="email" autoComplete="email" spellCheck={false} maxLength={254} />
            </Field>
          </div>

          <Field id={idFor('problema')} label="¿Qué te pasa?" hint="Opcional">
            <div className="contact-field__select">
              <select
                id={idFor('problema')}
                name="problema"
                value={problema}
                onChange={(event) => setPicked(event.target.value as ContactFields['problema'])}
              >
                <option value="">Elegí una opción</option>
                {problems.map((problem) => (
                  <option key={problem.id} value={problem.id}>
                    {problem.phrase}
                  </option>
                ))}
                <option value="otro">Otro</option>
              </select>
            </div>
          </Field>

          <Field id={idFor('mensaje')} label="Mensaje" error={errors.mensaje}>
            <textarea {...textProps('mensaje')} rows={5} maxLength={MESSAGE_MAX_LENGTH} />
          </Field>

          <div className="contact-consent">
            <input
              id={idFor('acepto')}
              className="contact-consent__box"
              name="acepto"
              type="checkbox"
              required
              checked={accepted}
              onChange={onConsentChange}
              onBlur={onTextBlur}
              ref={(node) => {
                controlRefs.current.acepto = node;
              }}
              {...invalidProps('acepto')}
            />
            <label className="contact-consent__label" htmlFor={idFor('acepto')}>
              Acepto que estos datos se usen para responder la consulta y se envíen a Formspree (Estados Unidos), según
              la{' '}
              <a href={PRIVACY_PATH} target="_blank" rel="noopener">
                política de privacidad
                <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
              </a>
              .
            </label>
            {errors.acepto ? (
              <p id={`${idFor('acepto')}-error`} className="contact-field__error contact-consent__error">
                <CircleAlert size={15} strokeWidth={1.75} aria-hidden="true" />
                {errors.acepto}
              </p>
            ) : null}
          </div>

          {/* Honeypot: off screen, out of the tab order and of the accessibility tree. */}
          <div className="bot-field" aria-hidden="true">
            <label htmlFor={idFor('gotcha')}>No completar</label>
            <input ref={gotchaRef} id={idFor('gotcha')} name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="contact-form__actions">
            <button type="submit" className="btn btn--primary contact-form__submit" aria-disabled={sending || undefined}>
              {sending ? (
                <>
                  <LoaderCircle className="contact-form__spinner" size={16} strokeWidth={2} aria-hidden="true" />
                  Enviando…
                </>
              ) : (
                'Enviar consulta'
              )}
            </button>
          </div>

          <p className="contact-form__legal">{AAIP_LEGEND}</p>
        </form>
      )}

      <div
        ref={statusRef}
        className="contact-form__status"
        role="status"
        aria-live="polite"
        tabIndex={sent ? -1 : undefined}
      >
        {sending ? <span className="visually-hidden">{SENDING_TEXT}</span> : null}
        {status === 'error' ? (
          <p className="contact-form__alert">
            <CircleAlert size={18} strokeWidth={1.75} aria-hidden="true" />
            {ERROR_TEXT}
          </p>
        ) : null}
        {sent ? (
          <p className="contact-form__done">
            <span className="contact-form__done-icon" aria-hidden="true">
              <Check size={20} strokeWidth={2} />
            </span>
            <strong className="contact-form__done-title">Consulta recibida.</strong>{' '}
            <span className="contact-form__done-text">La respuesta llega a tu email.</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

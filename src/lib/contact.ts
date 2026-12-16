import { getProblem, isProblemId, type ProblemId } from '@/content/problems';
import { FORMSPREE_ENDPOINT } from './formspree';

export { FORMSPREE_ENDPOINT };

/** Longest message the form takes. */
export const MESSAGE_MAX_LENGTH = 5000;

/** Email subject (Formspree's `subject` field) of a message whose hidden trap field came filled. */
export const SUSPECT_SUBJECT = 'Posible spam: consulta desde el sitio';

/** After this long without an answer the send counts as failed. */
export const SUBMIT_TIMEOUT_MS = 15_000;

export type ContactFields = {
  nombre: string;
  email: string;
  problema: ProblemId | 'otro' | '';
  mensaje: string;
  /** The visitor ticked the consent box (Ley 25.326 arts. 5 and 12). */
  acepto: boolean;
};

/** Fields that can be invalid; the problem is optional. In form order. */
export type ContactField = 'nombre' | 'email' | 'mensaje' | 'acepto';

export type ContactValidation = { ok: true } | { ok: false; field: ContactField; message: string };

export type ContactErrors = Partial<Record<ContactField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CONTACT_FIELDS: readonly ContactField[] = ['nombre', 'email', 'mensaje', 'acepto'];

const rules: Record<ContactField, { valid(fields: ContactFields): boolean; message: string }> = {
  nombre: { valid: (f) => f.nombre.trim().length >= 2, message: 'Ingresá un nombre válido.' },
  email: { valid: (f) => EMAIL_PATTERN.test(f.email.trim()), message: 'Ingresá un email válido.' },
  mensaje: { valid: (f) => f.mensaje.trim().length >= 10, message: 'Contá un poco más sobre tu consulta.' },
  acepto: { valid: (f) => f.acepto, message: 'Para enviar, marcá que aceptás el uso de estos datos.' }
};

/** The message for one field, or null when it is fine. */
export function fieldError(field: ContactField, fields: ContactFields): string | null {
  return rules[field].valid(fields) ? null : rules[field].message;
}

/** Every invalid field with its message (empty when the form is valid). */
export function collectContactErrors(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const message = fieldError(field, fields);
    if (message) errors[field] = message;
  }
  return errors;
}

/** The first invalid field in form order, or ok. */
export function validateContact(fields: ContactFields): ContactValidation {
  for (const field of CONTACT_FIELDS) {
    const message = fieldError(field, fields);
    if (message) return { ok: false, field, message };
  }
  return { ok: true };
}

function problemText(problema: ContactFields['problema']): string {
  if (problema === 'otro') return 'Otro';
  return isProblemId(problema) ? getProblem(problema).phrase : '';
}

/**
 * What Formspree receives. `problema` is the visitor's phrase, so the email
 * reads in their words.
 */
export function buildContactPayload(
  fields: ContactFields,
  ctx: { origin: string | null; trap: string }
): Record<string, string> {
  const payload: Record<string, string> = {
    nombre: fields.nombre.trim(),
    email: fields.email.trim(),
    mensaje: fields.mensaje.trim(),
    problema: problemText(fields.problema),
    origen: ctx.origin ?? '',
    // A record, in the email itself, that the visitor gave consent.
    privacidad: fields.acepto ? 'aceptada' : ''
  };
  // The hidden trap field catches bots, but a browser's autofill or a
  // password manager can fill it for a real person. Never drop the message
  // for it: send it marked, so whoever reads it decides.
  if (ctx.trap) {
    payload.subject = SUSPECT_SUBJECT;
    payload.campo_oculto = ctx.trap;
  }
  return payload;
}

/**
 * Posts the payload to Formspree as JSON. Resolves true on a 2xx and false
 * on anything else: a non-2xx answer, a network failure, or no answer within
 * the timeout (the request is aborted, and the race settles even if the
 * fetch ignores the abort). Never rejects.
 */
export async function sendContact(payload: Record<string, string>, timeoutMs = SUBMIT_TIMEOUT_MS): Promise<boolean> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('Formspree did not answer in time'));
    }, timeoutMs);
  });

  try {
    const response = await Promise.race([
      fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      }),
      timeout
    ]);
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

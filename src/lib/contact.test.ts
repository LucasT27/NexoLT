import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildContactPayload,
  collectContactErrors,
  FORMSPREE_ENDPOINT,
  sendContact,
  SUBMIT_TIMEOUT_MS,
  validateContact,
  type ContactFields
} from './contact';

const ok: ContactFields = { nombre: 'Ana', email: 'ana@mail.com', problema: '', mensaje: 'Necesito ordenar el stock', acepto: true };

describe('validateContact', () => {
  it('validates name, email and message with the spec messages', () => {
    expect(validateContact(ok)).toEqual({ ok: true });
    expect(validateContact({ ...ok, nombre: ' A ' })).toEqual({ ok: false, field: 'nombre', message: 'Ingresá un nombre válido.' });
    expect(validateContact({ ...ok, email: 'ana@mail' })).toEqual({ ok: false, field: 'email', message: 'Ingresá un email válido.' });
    expect(validateContact({ ...ok, mensaje: 'corto' })).toEqual({
      ok: false,
      field: 'mensaje',
      message: 'Contá un poco más sobre tu consulta.'
    });
  });

  it('measures name and message without the surrounding spaces', () => {
    expect(validateContact({ ...ok, nombre: '  Al  ' })).toEqual({ ok: true });
    expect(validateContact({ ...ok, mensaje: '   123456789   ' })).toMatchObject({ field: 'mensaje' });
    expect(validateContact({ ...ok, mensaje: ' 1234567890 ' })).toEqual({ ok: true });
  });

  it('accepts an email typed with stray spaces around it and rejects one with spaces inside', () => {
    expect(validateContact({ ...ok, email: '  ana@mail.com ' })).toEqual({ ok: true });
    expect(validateContact({ ...ok, email: 'ana @mail.com' })).toMatchObject({ field: 'email' });
    expect(validateContact({ ...ok, email: '' })).toMatchObject({ field: 'email' });
  });

  it('does not require a problem', () => {
    expect(validateContact({ ...ok, problema: '' })).toEqual({ ok: true });
    expect(validateContact({ ...ok, problema: 'otro' })).toEqual({ ok: true });
  });

  it('reports the first invalid field in form order', () => {
    expect(validateContact({ nombre: '', email: '', problema: '', mensaje: '', acepto: false })).toMatchObject({ field: 'nombre' });
    expect(validateContact({ ...ok, acepto: false })).toEqual({
      ok: false,
      field: 'acepto',
      message: 'Para enviar, marcá que aceptás el uso de estos datos.'
    });
    expect(validateContact({ ...ok, email: 'x', mensaje: '' })).toMatchObject({ field: 'email' });
  });
});

describe('collectContactErrors', () => {
  it('lists every invalid field with its message, and nothing when all is valid', () => {
    expect(collectContactErrors({ nombre: '', email: 'nope', problema: '', mensaje: '', acepto: false })).toEqual({
      nombre: 'Ingresá un nombre válido.',
      email: 'Ingresá un email válido.',
      mensaje: 'Contá un poco más sobre tu consulta.',
      acepto: 'Para enviar, marcá que aceptás el uso de estos datos.'
    });
    expect(collectContactErrors(ok)).toEqual({});
  });
});

describe('buildContactPayload', () => {
  it('builds the Formspree payload with problem phrase and origin', () => {
    const p = buildContactPayload(
      { nombre: 'Ana', email: 'ana@mail.com', problema: 'stock', mensaje: 'Hola, necesito ayuda', acepto: true },
      { origin: 'mail:talleres', trap: '' }
    );
    expect(p).toEqual({
      nombre: 'Ana',
      email: 'ana@mail.com',
      mensaje: 'Hola, necesito ayuda',
      problema: 'El stock nunca coincide con lo que hay.',
      origen: 'mail:talleres',
      privacidad: 'aceptada'
    });
    expect(
      buildContactPayload(
        { nombre: 'Ana', email: 'a@b.co', problema: 'otro', mensaje: 'xxxxxxxxxxxx', acepto: true },
        { origin: null, trap: '' }
      )
    ).toMatchObject({ problema: 'Otro', origen: '' });
  });

  it('sends an empty problem when none was picked', () => {
    expect(buildContactPayload(ok, { origin: null, trap: '' }).problema).toBe('');
  });

  it('the payload has no modulos field', () => {
    expect(buildContactPayload(ok, { origin: null, trap: '' })).not.toHaveProperty('modulos');
  });

  it('trims the typed text', () => {
    const p = buildContactPayload(
      { nombre: '  Ana ', email: ' ana@mail.com ', problema: '', mensaje: '\nNecesito ordenar el stock  ', acepto: true },
      { origin: null, trap: '' }
    );
    expect(p).toMatchObject({ nombre: 'Ana', email: 'ana@mail.com', mensaje: 'Necesito ordenar el stock' });
  });

  it('marks a filled trap as possible spam instead of dropping the message', () => {
    const p = buildContactPayload(ok, { origin: null, trap: 'Ana Pérez' });
    expect(p).toMatchObject({ subject: 'Posible spam: consulta desde el sitio', campo_oculto: 'Ana Pérez', nombre: ok.nombre });
    expect(p).not.toHaveProperty('_gotcha');
  });

  it('an empty trap adds no subject and no trap field', () => {
    const p = buildContactPayload(ok, { origin: null, trap: '' });
    expect(p).not.toHaveProperty('subject');
    expect(p).not.toHaveProperty('campo_oculto');
    expect(p).not.toHaveProperty('_gotcha');
  });
});

describe('sendContact', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const payload = { nombre: 'Ana', email: 'ana@mail.com', mensaje: 'Hola, necesito ayuda' };

  it('posts JSON to the Formspree endpoint and resolves true on a 2xx', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchMock);

    await expect(sendContact(payload)).resolves.toBe(true);
    expect(FORMSPREE_ENDPOINT).toBe('https://formspree.io/f/mbdwbgag');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://formspree.io/f/mbdwbgag');
    expect(init).toMatchObject({
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' }
    });
    expect(JSON.parse(init.body)).toEqual(payload);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('resolves false on a non-2xx response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 422 }));
    await expect(sendContact(payload)).resolves.toBe(false);
  });

  it('resolves false when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(sendContact(payload)).resolves.toBe(false);
  });

  it('gives up after 15 s and aborts the request', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    // A request that never answers and ignores the abort: the timeout alone must settle it.
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: RequestInit) => {
        signal = init.signal ?? undefined;
        return new Promise(() => {});
      })
    );

    let settled: boolean | undefined;
    void sendContact(payload).then((result) => {
      settled = result;
    });

    await vi.advanceTimersByTimeAsync(SUBMIT_TIMEOUT_MS - 1);
    expect(settled).toBeUndefined();
    expect(signal?.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toBe(false);
    expect(signal?.aborted).toBe(true);
    expect(SUBMIT_TIMEOUT_MS).toBe(15_000);
  });
});

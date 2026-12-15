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

const ok: ContactFields = { nombre: 'Ana', email: 'ana@mail.com', problema: '', mensaje: 'Necesito ordenar el stock' };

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
    expect(validateContact({ nombre: '', email: '', problema: '', mensaje: '' })).toMatchObject({ field: 'nombre' });
    expect(validateContact({ ...ok, email: 'x', mensaje: '' })).toMatchObject({ field: 'email' });
  });
});

describe('collectContactErrors', () => {
  it('lists every invalid field with its message, and nothing when all is valid', () => {
    expect(collectContactErrors({ nombre: '', email: 'nope', problema: '', mensaje: '' })).toEqual({
      nombre: 'Ingresá un nombre válido.',
      email: 'Ingresá un email válido.',
      mensaje: 'Contá un poco más sobre tu consulta.'
    });
    expect(collectContactErrors(ok)).toEqual({});
  });
});

describe('buildContactPayload', () => {
  it('builds the Formspree payload with problem phrase, module labels and origin', () => {
    const p = buildContactPayload(
      { nombre: 'Ana', email: 'ana@mail.com', problema: 'stock', mensaje: 'Hola, necesito ayuda' },
      { modules: ['stock', 'caja'], origin: 'mail:talleres', gotcha: '' }
    );
    expect(p).toEqual({
      nombre: 'Ana',
      email: 'ana@mail.com',
      mensaje: 'Hola, necesito ayuda',
      problema: 'El stock nunca coincide',
      modulos: 'Stock, Caja',
      origen: 'mail:talleres',
      _gotcha: ''
    });
    expect(
      buildContactPayload(
        { nombre: 'Ana', email: 'a@b.co', problema: 'otro', mensaje: 'xxxxxxxxxxxx' },
        { modules: null, origin: null, gotcha: '' }
      )
    ).toMatchObject({ problema: 'Otro', modulos: '', origen: '' });
  });

  it('sends an empty problem when none was picked', () => {
    expect(buildContactPayload(ok, { modules: null, origin: null, gotcha: '' }).problema).toBe('');
  });

  it('lists module labels in catalog order, as the assembled mockup shows them', () => {
    const p = buildContactPayload(ok, { modules: ['whatsapp', 'caja', 'stock'], origin: null, gotcha: '' });
    expect(p.modulos).toBe('Stock, Caja, Avisos por WhatsApp');
  });

  it('sends an empty module list when every module was switched off', () => {
    expect(buildContactPayload(ok, { modules: [], origin: null, gotcha: '' }).modulos).toBe('');
  });

  it('trims the typed text and passes the honeypot through', () => {
    const p = buildContactPayload(
      { nombre: '  Ana ', email: ' ana@mail.com ', problema: '', mensaje: '\nNecesito ordenar el stock  ' },
      { modules: null, origin: null, gotcha: 'bot' }
    );
    expect(p).toMatchObject({ nombre: 'Ana', email: 'ana@mail.com', mensaje: 'Necesito ordenar el stock', _gotcha: 'bot' });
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

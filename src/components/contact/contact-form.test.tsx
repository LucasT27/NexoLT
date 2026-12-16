import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { problems } from '@/content/problems';
import { ProblemProvider, useProblemState } from '@/lib/problem-state';
import { ContactForm } from './contact-form';

const ENDPOINT = 'https://formspree.io/f/mbdwbgag';
const SUCCESS = 'Consulta recibida. La respuesta llega a tu email.';
const FAILURE = 'No se pudo enviar la consulta. Probá de nuevo en unos segundos.';

/** Stands in for the rest of the page: picks problems. */
function PageProbe() {
  const { selectProblem } = useProblemState();
  return (
    <>
      <button type="button" onClick={() => selectProblem('consorcios')}>
        Elegir consorcios
      </button>
      <button type="button" onClick={() => selectProblem('turnos')}>
        Elegir turnos
      </button>
    </>
  );
}

function renderForm() {
  return render(
    <ProblemProvider>
      <PageProbe />
      <ContactForm />
    </ProblemProvider>
  );
}

const nameInput = () => screen.getByLabelText('Nombre');
const emailInput = () => screen.getByLabelText('Email');
const problemSelect = () => screen.getByLabelText(/¿Qué te pasa\?/) as HTMLSelectElement;
const messageInput = () => screen.getByLabelText('Mensaje');
const consentBox = () => screen.getByRole('checkbox', { name: /Acepto que estos datos se usen/ });
const submitButton = () => screen.getByRole('button', { name: /Enviar consulta|Enviando…/ });
const trapField = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[name="campo_oculto"]')!;

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(nameInput(), 'Ana');
  await user.type(emailInput(), 'ana@mail.com');
  await user.type(messageInput(), 'Necesito ordenar el stock');
  await user.click(consentBox());
}

function sentBody(fetchMock: ReturnType<typeof vi.fn>): Record<string, string> {
  const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
  return JSON.parse(String(init.body));
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('ContactForm: fields', () => {
  it('has visible labels, the problem catalog plus "Otro", and phone-friendly inputs', () => {
    renderForm();
    expect(nameInput()).toHaveAttribute('autocomplete', 'name');
    expect(emailInput()).toHaveAttribute('type', 'email');
    expect(emailInput()).toHaveAttribute('autocomplete', 'email');
    expect(messageInput().tagName).toBe('TEXTAREA');

    const options = Array.from(problemSelect().options).map((option) => [option.value, option.text]);
    expect(options).toEqual([
      ['', 'Elegí una opción'],
      ...problems.map((problem) => [problem.id, problem.phrase]),
      ['otro', 'Otro']
    ]);
  });

  it('keeps the trap field away from people and assistive tech', () => {
    const { container } = renderForm();
    const trap = trapField(container);
    expect(container.querySelector('input[name="_gotcha"]')).toBeNull();
    expect(trap).toHaveAttribute('tabindex', '-1');
    expect(trap).toHaveAttribute('autocomplete', 'off');
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('posts to Formspree if sent before the script loads, and caps the message', () => {
    const { container } = renderForm();
    const form = container.querySelector('form');
    expect(form).toHaveAttribute('method', 'post');
    expect(form).toHaveAttribute('action', 'https://formspree.io/f/mbdwbgag');
    expect(messageInput()).toHaveAttribute('maxlength', '5000');
  });

  it('asks for consent, links the privacy page in a new tab and shows the AAIP legend', async () => {
    const user = userEvent.setup();
    renderForm();
    expect(consentBox()).not.toBeChecked();
    const link = screen.getByRole('link', { name: /política de privacidad/ });
    expect(link).toHaveAttribute('href', '/privacidad');
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.getByText(/LA AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA/)).toBeInTheDocument();

    await user.type(nameInput(), 'Ana');
    await user.type(emailInput(), 'ana@mail.com');
    await user.type(messageInput(), 'Necesito ordenar el stock');
    await user.click(submitButton());
    expect(consentBox()).toHaveFocus();
    expect(consentBox()).toHaveAccessibleDescription('Para enviar, marcá que aceptás el uso de estos datos.');
    expect(fetchMock).not.toHaveBeenCalled();

    await user.click(consentBox());
    expect(consentBox()).not.toHaveAttribute('aria-invalid');
  });
});

describe('ContactForm: problem prefill', () => {
  it('prefills the problem only after the visitor chose one', async () => {
    const user = userEvent.setup();
    renderForm();
    expect(problemSelect().value).toBe('');

    await user.click(screen.getByRole('button', { name: 'Elegir consorcios' }));
    expect(problemSelect().value).toBe('consorcios');

    // Still following the page while the visitor has not touched the select.
    await user.click(screen.getByRole('button', { name: 'Elegir turnos' }));
    expect(problemSelect().value).toBe('turnos');
  });

  it('stops following the page once the visitor picks in the select', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByRole('button', { name: 'Elegir consorcios' }));
    await user.selectOptions(problemSelect(), 'otro');

    await user.click(screen.getByRole('button', { name: 'Elegir turnos' }));
    expect(problemSelect().value).toBe('otro');
  });

  it('prefills from ?problema= in the link', async () => {
    window.history.replaceState(null, '', '/contacto?problema=online');
    renderForm();
    await waitFor(() => expect(problemSelect().value).toBe('online'));
  });
});

describe('ContactForm: validation', () => {
  it('on an empty submit shows each message on its field, focuses the first one and sends nothing', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(submitButton());

    const cases: [HTMLElement, string][] = [
      [nameInput(), 'Ingresá un nombre válido.'],
      [emailInput(), 'Ingresá un email válido.'],
      [messageInput(), 'Contá un poco más sobre tu consulta.'],
      [consentBox(), 'Para enviar, marcá que aceptás el uso de estos datos.']
    ];
    for (const [field, message] of cases) {
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(field).toHaveAccessibleDescription(message);
    }
    expect(problemSelect()).not.toHaveAttribute('aria-invalid', 'true');
    expect(nameInput()).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('marks the first invalid field before the focus lands on it', async () => {
    const user = userEvent.setup();
    renderForm();
    // What a screen reader would read at the moment the focus arrives.
    const name = nameInput();
    let atFocus: { invalid: string | null; message: string | null } | null = null;
    name.addEventListener('focus', () => {
      const describedBy = name.getAttribute('aria-describedby');
      atFocus = {
        invalid: name.getAttribute('aria-invalid'),
        message: describedBy ? (document.getElementById(describedBy)?.textContent ?? null) : null
      };
    });

    await user.click(submitButton());

    expect(document.activeElement).toBe(name);
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(document.getElementById(name.getAttribute('aria-describedby') ?? '')).toHaveTextContent('Ingresá un nombre válido.');
    expect(atFocus).toEqual({ invalid: 'true', message: 'Ingresá un nombre válido.' });
  });

  it('focuses the first invalid field when earlier ones are fine', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(nameInput(), 'Ana');
    await user.type(emailInput(), 'ana@mail');
    await user.click(submitButton());
    expect(emailInput()).toHaveFocus();
    expect(nameInput()).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('does not flag fields on blur before the first submit', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(nameInput());
    await user.tab();
    expect(nameInput()).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('Ingresá un nombre válido.')).not.toBeInTheDocument();
  });

  it('after the first submit, re-checks a field when it loses focus', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(submitButton());

    await user.type(nameInput(), 'Ana');
    await user.tab();
    expect(nameInput()).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('Ingresá un nombre válido.')).not.toBeInTheDocument();

    await user.type(emailInput(), 'ana@');
    await user.tab();
    expect(emailInput()).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput()).toHaveAccessibleDescription('Ingresá un email válido.');
  });
});

describe('ContactForm: sending', () => {
  it('sends JSON to the Formspree endpoint and shows the success state', async () => {
    window.history.replaceState(null, '', '/?origen=mail:talleres');
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByRole('button', { name: 'Elegir consorcios' }));
    await fillValid(user);
    await user.click(submitButton());

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(SUCCESS));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(ENDPOINT);
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({ Accept: 'application/json', 'Content-Type': 'application/json' });
    expect(sentBody(fetchMock)).toEqual({
      nombre: 'Ana',
      email: 'ana@mail.com',
      mensaje: 'Necesito ordenar el stock',
      problema: 'Los reclamos y consultas de los clientes se pierden entre mensajes.',
      origen: 'mail:talleres',
      privacidad: 'aceptada'
    });

    // The form gives way to the confirmation, which takes the focus.
    expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveFocus();
  });

  it('blocks a second submit while sending', async () => {
    let answer: (value: { ok: boolean; status: number }) => void = () => {};
    fetchMock.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    renderForm();
    await fillValid(user);
    await user.click(submitButton());

    expect(submitButton()).toHaveTextContent('Enviando…');
    expect(submitButton()).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Enviando consulta…');
    await user.click(submitButton());
    // Enter in a text input submits the form too.
    await user.type(nameInput(), '{Enter}');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    answer({ ok: true, status: 200 });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(SUCCESS));
  });

  it('shows the error state, re-enables the button and keeps the text when fetch rejects', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const user = userEvent.setup();
    renderForm();
    await fillValid(user);
    await user.selectOptions(problemSelect(), 'turnos');
    await user.click(submitButton());

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(FAILURE));
    expect(submitButton()).toHaveTextContent('Enviar consulta');
    expect(submitButton()).not.toHaveAttribute('aria-disabled', 'true');
    expect(nameInput()).toHaveValue('Ana');
    expect(emailInput()).toHaveValue('ana@mail.com');
    expect(messageInput()).toHaveValue('Necesito ordenar el stock');
    expect(problemSelect().value).toBe('turnos');

    // A retry goes through.
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    await user.click(submitButton());
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(SUCCESS));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows the error state on a non-2xx response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 422 });
    const user = userEvent.setup();
    renderForm();
    await fillValid(user);
    await user.click(submitButton());

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(FAILURE));
    expect(submitButton()).not.toHaveAttribute('aria-disabled', 'true');
    expect(messageInput()).toHaveValue('Necesito ordenar el stock');
  });

  it('still sends when the trap field is filled (autofill can do it), marked as possible spam', async () => {
    const user = userEvent.setup();
    const { container } = renderForm();
    await fillValid(user);
    await user.type(trapField(container), 'Ana');
    await user.click(submitButton());

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(SUCCESS));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sentBody(fetchMock)).toMatchObject({
      nombre: 'Ana',
      email: 'ana@mail.com',
      subject: 'Posible spam: consulta desde el sitio',
      campo_oculto: 'Ana'
    });
    expect(sentBody(fetchMock)).not.toHaveProperty('_gotcha');
  });

  it('shows the error, not a false success, when a trapped send fails', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const user = userEvent.setup();
    const { container } = renderForm();
    await fillValid(user);
    await user.type(trapField(container), 'Ana');
    await user.click(submitButton());

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(FAILURE));
  });
});

describe('ContactForm: which problem travels', () => {
  it('sends no problem when the visitor never chose one', async () => {
    const user = userEvent.setup();
    renderForm();
    await fillValid(user);
    await user.click(submitButton());

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(sentBody(fetchMock)).toMatchObject({ problema: '', origen: '' });
  });

  it('sends the chosen problem phrase and no module field', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByRole('button', { name: 'Elegir turnos' }));
    await fillValid(user);
    await user.click(submitButton());

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(sentBody(fetchMock)).toMatchObject({ problema: 'Los pedidos, turnos o trabajos se anotan en papel y se pierden.' });
    expect(sentBody(fetchMock)).not.toHaveProperty('modulos');
  });
});

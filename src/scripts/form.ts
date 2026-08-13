/**
 * Formulario de consulta.
 *
 * Validación propia (no la nativa) para poder escribir mensajes en castellano,
 * asociarlos con `aria-describedby` y mover el foco al primer campo con error.
 * `novalidate` en el <form> desactiva los globos del navegador.
 *
 * Flujo: valida → arma el mensaje → si hay endpoint hace POST, si no abre
 * WhatsApp con el texto ya escrito. En ambos casos deriva a /gracias.
 */
import { utmsAsText, getUtms } from './utm';

const WA_NUMBER = document.querySelector<HTMLElement>('[data-whatsapp]')?.dataset.waBase ?? '';

type Rule = (value: string) => string | null;

const required =
  (label: string): Rule =>
  (value) =>
    value.trim().length === 0 ? `Necesitamos ${label} para poder responderte.` : null;

const minLength =
  (min: number, message: string): Rule =>
  (value) =>
    value.trim().length > 0 && value.trim().length < min ? message : null;

/** Acepta un mail o un teléfono: pedimos "uno u otro", así que validamos ambos. */
const contactRule: Rule = (value) => {
  const raw = value.trim();
  if (raw.length === 0) return 'Dejanos un mail o un teléfono para contestarte.';
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw);
  const digits = raw.replace(/\D/g, '');
  const isPhone = digits.length >= 8 && digits.length <= 15;
  if (!isEmail && !isPhone) {
    return 'Revisá el dato: tiene que ser un mail válido o un teléfono de 8 a 15 dígitos.';
  }
  return null;
};

const RULES: Record<string, Rule[]> = {
  nombre: [required('tu nombre'), minLength(2, 'El nombre parece muy corto.')],
  proyecto: [required('el nombre del proyecto')],
  rubro: [required('saber a qué te dedicás')],
  contacto: [contactRule],
};

function fieldError(form: HTMLFormElement, name: string): HTMLElement | null {
  const input = form.elements.namedItem(name);
  if (!(input instanceof HTMLInputElement)) return null;
  return document.getElementById(`e-${name}`);
}

function setError(form: HTMLFormElement, name: string, message: string | null): void {
  const input = form.elements.namedItem(name);
  const slot = fieldError(form, name);
  if (!(input instanceof HTMLInputElement) || !slot) return;

  if (message) {
    input.setAttribute('aria-invalid', 'true');
    slot.textContent = message;
    slot.classList.remove('hidden');
  } else {
    input.removeAttribute('aria-invalid');
    slot.textContent = '';
    slot.classList.add('hidden');
  }
}

function validate(form: HTMLFormElement): string[] {
  const failed: string[] = [];

  for (const [name, rules] of Object.entries(RULES)) {
    const input = form.elements.namedItem(name);
    if (!(input instanceof HTMLInputElement)) continue;

    let message: string | null = null;
    for (const rule of rules) {
      message = rule(input.value);
      if (message) break;
    }

    setError(form, name, message);
    if (message) failed.push(name);
  }

  return failed;
}

function buildMessage(data: FormData): string {
  const get = (key: string): string => String(data.get(key) ?? '').trim();
  const lines = [
    'Hola. Quiero consultar por una página.',
    '',
    `Nombre: ${get('nombre')}`,
    `Proyecto: ${get('proyecto')}`,
    `Actividad: ${get('rubro')}`,
    `Necesita: ${get('necesidad')}`,
    `¿Tiene web?: ${get('tieneWeb')}`,
    `Contacto: ${get('contacto')}`,
  ];

  const mensaje = get('mensaje');
  if (mensaje) lines.push('', `Comentario: ${mensaje}`);

  const origen = utmsAsText();
  if (origen) lines.push('', `(origen: ${origen})`);

  return lines.join('\n');
}

function init(): void {
  const form = document.querySelector<HTMLFormElement>('[data-lead-form]');
  if (!form) return;
  if (form.dataset.initialized === 'true') return;
  form.dataset.initialized = 'true';

  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const utmField = form.querySelector<HTMLInputElement>('[data-utm-field]');
  const endpoint = form.getAttribute('action');

  if (utmField) utmField.value = JSON.stringify(getUtms());

  document.querySelectorAll<HTMLElement>('[data-project-choice]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const choice = trigger.dataset.projectChoice;
      if (!choice) return;
      const option = Array.from(form.elements).find(
        (element) =>
          element instanceof HTMLInputElement &&
          element.name === 'necesidad' &&
          element.value === choice,
      );
      if (option instanceof HTMLInputElement) option.checked = true;
    });
  });

  // Al corregir un campo con error, el mensaje se va solo. No esperamos al submit.
  for (const name of Object.keys(RULES)) {
    const input = form.elements.namedItem(name);
    if (!(input instanceof HTMLInputElement)) continue;
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') setError(form, name, null);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const failed = validate(form);
    if (failed.length > 0) {
      if (status) {
        status.textContent = `Revisá ${failed.length === 1 ? 'el campo marcado' : `los ${failed.length} campos marcados`} y volvé a intentar.`;
      }
      const first = form.elements.namedItem(failed[0]!);
      if (first instanceof HTMLInputElement) first.focus();
      return;
    }

    const data = new FormData(form);

    // Honeypot: si un bot lo completó, fingimos éxito y no hacemos nada.
    if (String(data.get('website') ?? '').length > 0) {
      window.location.assign('/gracias');
      return;
    }

    window.dataLayer?.push({
      event: 'lead_form_submit',
      necesidad: String(data.get('necesidad') ?? ''),
      tiene_web: String(data.get('tieneWeb') ?? ''),
    });

    if (endpoint) {
      if (status) status.textContent = 'Enviando…';
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(String(response.status));
        window.location.assign('/gracias');
        return;
      } catch {
        if (status) {
          status.textContent =
            'No pudimos enviar la consulta. Te abrimos WhatsApp con el mensaje listo.';
        }
        // Sigue al plan B de abajo.
      }
    }

    const text = encodeURIComponent(buildMessage(data));
    const base = WA_NUMBER || 'https://wa.me/';
    window.open(`${base}?text=${text}`, '_blank', 'noopener');
    window.location.assign('/gracias');
  });
}

init();
document.addEventListener('astro:page-load', init);

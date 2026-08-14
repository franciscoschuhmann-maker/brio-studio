/**
 * Lógica del formulario de consulta, sin DOM y sin red.
 *
 * Vive acá y no dentro del script del navegador ni dentro de la función de
 * Cloudflare porque los TRES la necesitan y tienen que coincidir:
 *
 * - `src/scripts/form.ts` valida antes de enviar, para dar el error al lado del
 *   campo;
 * - `functions/api/consulta.ts` vuelve a validar en el servidor, porque la
 *   validación del cliente se saltea con dos líneas en la consola;
 * - `tests/unit/lead.test.js` prueba las reglas de verdad, ejecutándolas.
 *
 * Si las reglas estuvieran duplicadas, en algún momento una diría que sí y la
 * otra que no.
 */

export interface CamposLead {
  nombre: string;
  contacto: string;
  necesidad: string;
  mensaje: string;
  /** Honeypot: un campo escondido que sólo completa un bot. */
  website: string;
  /** Milisegundos desde epoch en que se pintó el formulario. */
  ts: string;
  /** UTMs serializadas, si las hay. */
  origen: string;
}

export type ErroresLead = Partial<Record<'nombre' | 'contacto' | 'mensaje', string>>;

/**
 * Topes de longitud. No son cosmética: sin ellos, cualquiera puede mandar un
 * megabyte de texto y lo reenviamos a nuestro propio mail.
 */
export const LIMITES = {
  nombre: 80,
  contacto: 120,
  necesidad: 120,
  mensaje: 2000,
  origen: 500,
  /** Tamaño total aceptado del cuerpo del pedido. */
  cuerpo: 8 * 1024,
} as const;

/**
 * Un humano no completa y envía un formulario en menos de dos segundos y medio.
 * Un bot sí. Es la defensa antispam más barata que existe y no molesta a nadie.
 */
export const ESPERA_MINIMA_MS = 2500;

/** Más de un día abierto: la pestaña quedó olvidada, el `ts` ya no dice nada. */
export const ESPERA_MAXIMA_MS = 24 * 60 * 60 * 1000;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizar(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

/** Acepta un mail o un teléfono: el campo pide "uno u otro". */
export function contactoValido(valor: string): boolean {
  if (EMAIL.test(valor)) return true;
  const digitos = valor.replace(/\D/g, '');
  return digitos.length >= 8 && digitos.length <= 15;
}

/**
 * Valida los campos que el visitante ve. Devuelve un objeto vacío si está todo
 * bien, así el llamador puede hacer `Object.keys(errores).length === 0`.
 */
export function validarLead(campos: Partial<CamposLead>): ErroresLead {
  const errores: ErroresLead = {};

  const nombre = normalizar(campos.nombre);
  if (nombre.length === 0) {
    errores.nombre = 'Necesitamos tu nombre para poder responderte.';
  } else if (nombre.length < 2) {
    errores.nombre = 'El nombre parece muy corto.';
  } else if (nombre.length > LIMITES.nombre) {
    errores.nombre = `El nombre no puede superar los ${LIMITES.nombre} caracteres.`;
  }

  const contacto = normalizar(campos.contacto);
  if (contacto.length === 0) {
    errores.contacto = 'Dejanos un mail o un teléfono para contestarte.';
  } else if (contacto.length > LIMITES.contacto) {
    errores.contacto = 'Ese dato de contacto es demasiado largo.';
  } else if (!contactoValido(contacto)) {
    errores.contacto =
      'Revisá el dato: tiene que ser un mail válido o un teléfono de 8 a 15 dígitos.';
  }

  if (normalizar(campos.mensaje).length > LIMITES.mensaje) {
    errores.mensaje = `El comentario no puede superar los ${LIMITES.mensaje} caracteres.`;
  }

  return errores;
}

export type MotivoRechazo = 'honeypot' | 'demasiado-rapido' | 'formulario-vencido';

/**
 * Chequeos que el visitante no ve. Se corren SÓLO en el servidor: si el cliente
 * los aplicara, un bot leería el umbral en el JS y lo esquivaría.
 */
export function motivoRechazo(campos: Partial<CamposLead>, ahora: number): MotivoRechazo | null {
  if (normalizar(campos.website).length > 0) return 'honeypot';

  const ts = Number(campos.ts);
  // Sin `ts` no rechazamos: puede ser un navegador sin JS completando el POST.
  if (!Number.isFinite(ts) || ts <= 0) return null;

  const transcurrido = ahora - ts;
  if (transcurrido < ESPERA_MINIMA_MS) return 'demasiado-rapido';
  if (transcurrido > ESPERA_MAXIMA_MS) return 'formulario-vencido';
  return null;
}

/** Recorta a un tope sin cortar a mitad de palabra si se puede evitar. */
export function recortar(valor: string, tope: number): string {
  if (valor.length <= tope) return valor;
  return valor.slice(0, tope - 1).trimEnd() + '…';
}

export interface LeadLimpio {
  nombre: string;
  contacto: string;
  necesidad: string;
  mensaje: string;
  origen: string;
}

/** Deja los campos listos para reenviar: recortados y sin espacios sobrantes. */
export function limpiarLead(campos: Partial<CamposLead>): LeadLimpio {
  return {
    nombre: recortar(normalizar(campos.nombre), LIMITES.nombre),
    contacto: recortar(normalizar(campos.contacto), LIMITES.contacto),
    necesidad: recortar(normalizar(campos.necesidad), LIMITES.necesidad),
    mensaje: recortar(normalizar(campos.mensaje), LIMITES.mensaje),
    origen: recortar(normalizar(campos.origen), LIMITES.origen),
  };
}

/** Texto plano de la consulta. Sirve para el mail y para el webhook. */
export function textoDelLead(lead: LeadLimpio): string {
  const lineas = [
    `Nombre: ${lead.nombre}`,
    `Contacto: ${lead.contacto}`,
    `Proyecto: ${lead.necesidad || '(sin especificar)'}`,
  ];
  if (lead.mensaje) lineas.push('', 'Comentario:', lead.mensaje);
  if (lead.origen && lead.origen !== '{}') lineas.push('', `Origen: ${lead.origen}`);
  return lineas.join('\n');
}

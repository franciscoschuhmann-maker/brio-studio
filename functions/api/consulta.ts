/**
 * Recepción del formulario de consulta.
 *
 * Cloudflare Pages Function: se ejecuta en el borde, en el mismo proyecto, sin
 * servidor propio ni servicio pago. Es la pieza que faltaba: hasta ahora el
 * formulario abría WhatsApp con un `window.open` y redirigía a /gracias
 * SIEMPRE, incluso si el navegador bloqueaba el popup. O sea, el sitio decía
 * "recibimos tu consulta" sin haber recibido nada.
 *
 * Destinos, los dos opcionales y por variable de entorno. Se intentan ambos y
 * alcanza con que uno funcione:
 *
 *   LEAD_WEBHOOK_URL   POST JSON a la URL que sea (Make, Zapier, n8n, lo que
 *                      el estudio prefiera). Cero dependencia de un proveedor.
 *   RESEND_API_KEY     Envío por mail vía Resend. Necesita además
 *   LEAD_TO_EMAIL      la casilla que recibe y
 *   LEAD_FROM_EMAIL    un remitente de un dominio verificado en Resend.
 *
 * Si no hay ninguno configurado devuelve 503 con `code: 'sin-destino'`, y el
 * cliente muestra las vías directas. Nunca finge que envió.
 *
 * Cómo configurarlas está en docs/DEPLOY.md.
 */
import {
  LIMITES,
  limpiarLead,
  motivoRechazo,
  textoDelLead,
  validarLead,
  type CamposLead,
  // Extensión explícita: esta función también se ejecuta con el Node de
  // `scripts/serve-dist.mjs` para las pruebas end-to-end, y el resolvedor de
  // ESM de Node no adivina extensiones.
} from '../../src/lib/lead.ts';

interface Entorno {
  LEAD_WEBHOOK_URL?: string;
  RESEND_API_KEY?: string;
  LEAD_TO_EMAIL?: string;
  LEAD_FROM_EMAIL?: string;
  LEAD_SUBJECT_PREFIX?: string;
}

/**
 * Tipo mínimo del contexto de Pages. Se declara acá para no sumar
 * `@cloudflare/workers-types` como dependencia sólo por un archivo.
 */
interface Contexto {
  request: Request;
  env: Entorno;
}

const json = (cuerpo: unknown, status: number): Response =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      // Es una API de un solo origen: no hay motivo para que la llame nadie más.
      'cache-control': 'no-store',
    },
  });

/**
 * Sin JavaScript el navegador hace el POST por su cuenta y pinta lo que
 * devolvamos. Si le mandáramos JSON, la persona vería `{"ok":true}` en
 * pantalla. Así que cuando el pedido no viene de `fetch` se responde con una
 * redirección, que es lo que un formulario HTML espera.
 */
const esNavegacion = (request: Request): boolean =>
  !(request.headers.get('accept') ?? '').includes('application/json');

const redirigir = (request: Request, destino: string): Response => {
  const url = new URL(destino, request.url);
  // 303: obliga a que la recarga sea un GET y no reenvíe el formulario.
  return new Response(null, { status: 303, headers: { location: url.toString() } });
};

async function leerCampos(request: Request): Promise<Partial<CamposLead> | null> {
  const tipo = request.headers.get('content-type') ?? '';

  if (tipo.includes('application/json')) {
    const texto = await request.text();
    if (texto.length > LIMITES.cuerpo) return null;
    try {
      const dato: unknown = JSON.parse(texto);
      return typeof dato === 'object' && dato !== null ? (dato as Partial<CamposLead>) : null;
    } catch {
      return null;
    }
  }

  if (tipo.includes('form') || tipo.includes('multipart')) {
    const form = await request.formData();
    const campos: Record<string, string> = {};
    for (const [clave, valor] of form.entries()) {
      if (typeof valor === 'string') campos[clave] = valor;
    }
    return campos as Partial<CamposLead>;
  }

  return null;
}

async function porWebhook(env: Entorno, lead: ReturnType<typeof limpiarLead>): Promise<boolean> {
  if (!env.LEAD_WEBHOOK_URL) return false;
  const respuesta = await fetch(env.LEAD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...lead, recibido: new Date().toISOString() }),
  });
  return respuesta.ok;
}

async function porMail(env: Entorno, lead: ReturnType<typeof limpiarLead>): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.LEAD_TO_EMAIL || !env.LEAD_FROM_EMAIL) return false;

  const prefijo = env.LEAD_SUBJECT_PREFIX ?? 'Consulta web';
  const respuesta = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.LEAD_FROM_EMAIL,
      to: [env.LEAD_TO_EMAIL],
      subject: `${prefijo}: ${lead.nombre}`,
      text: textoDelLead(lead),
      // Para contestar directo desde el cliente de mail, si dejó un mail.
      ...(lead.contacto.includes('@') ? { reply_to: lead.contacto } : {}),
    }),
  });
  return respuesta.ok;
}

async function recibir(context: Contexto): Promise<Response> {
  const { request, env } = context;

  const campos = await leerCampos(request);
  if (!campos) {
    return json({ ok: false, code: 'cuerpo-invalido' }, 400);
  }

  const navegacion = esNavegacion(request);

  const errores = validarLead(campos);
  if (Object.keys(errores).length > 0) {
    if (navegacion) return redirigir(request, '/#contacto');
    return json({ ok: false, code: 'invalido', errores }, 400);
  }

  const motivo = motivoRechazo(campos, Date.now());
  if (motivo === 'honeypot') {
    // Al bot se le responde que sí. Si le devolviéramos un error, el que lo
    // escribió lo corregiría. Ningún humano puede completar un campo oculto.
    return navegacion ? redirigir(request, '/gracias?ok=1') : json({ ok: true }, 200);
  }
  if (motivo !== null) {
    if (navegacion) return redirigir(request, '/#contacto');
    return json(
      {
        ok: false,
        code: motivo,
        mensaje:
          motivo === 'demasiado-rapido'
            ? 'Esperá un segundo y volvé a intentar.'
            : 'El formulario estuvo abierto demasiado tiempo. Recargá la página y reintentá.',
      },
      400,
    );
  }

  const lead = limpiarLead(campos);

  // Se intentan los dos destinos: si el webhook está caído pero hay mail
  // configurado, la consulta igual llega.
  const resultados = await Promise.allSettled([porWebhook(env, lead), porMail(env, lead)]);
  const entregado = resultados.some((r) => r.status === 'fulfilled' && r.value === true);

  if (entregado) {
    return navegacion ? redirigir(request, '/gracias?ok=1') : json({ ok: true }, 200);
  }

  const hayDestino = Boolean(
    env.LEAD_WEBHOOK_URL || (env.RESEND_API_KEY && env.LEAD_TO_EMAIL && env.LEAD_FROM_EMAIL),
  );

  // Sin JS no hay dónde mostrar el error, así que se vuelve al formulario con
  // una marca en la URL. Nunca a /gracias: no se envió nada.
  if (navegacion) return redirigir(request, '/?envio=error#contacto');

  // Se distinguen los dos casos a propósito: "no hay a dónde mandarlo" es un
  // problema de configuración y "lo intenté y falló" es una caída. El cliente
  // muestra el mismo mensaje, pero en los logs no es lo mismo.
  return json(
    { ok: false, code: hayDestino ? 'entrega-fallida' : 'sin-destino' },
    hayDestino ? 502 : 503,
  );
}

/**
 * Un solo punto de entrada, con el método resuelto adentro. Exportar
 * `onRequest` y `onRequestPost` a la vez deja la precedencia en manos del
 * router de Pages, y eso es una ambigüedad que no hace falta tener.
 */
export const onRequest = async (context: Contexto): Promise<Response> => {
  if (context.request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, code: 'metodo-no-permitido' }), {
      status: 405,
      headers: { 'content-type': 'application/json; charset=utf-8', allow: 'POST' },
    });
  }
  return recibir(context);
};

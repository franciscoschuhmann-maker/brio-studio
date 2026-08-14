/**
 * Reglas del formulario de consulta.
 *
 * A diferencia de `config.test.js`, que lee archivos como texto, acá se
 * EJECUTA la lógica: es la que decide si una consulta se acepta, se rechaza o
 * se descarta por spam, y eso no se puede verificar leyendo.
 *
 * Node importa TypeScript de forma nativa desde la v22.18, así que no hace
 * falta ningún transpilador para esto.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ESPERA_MAXIMA_MS,
  ESPERA_MINIMA_MS,
  LIMITES,
  contactoValido,
  limpiarLead,
  motivoRechazo,
  recortar,
  textoDelLead,
  validarLead,
} from '../../src/lib/lead.ts';

const base = { nombre: 'Francisco', contacto: 'francisco@example.com' };

test('acepta una consulta mínima válida', () => {
  assert.deepEqual(validarLead(base), {});
});

test('exige nombre y contacto', () => {
  const errores = validarLead({ nombre: '', contacto: '' });
  assert.ok(errores.nombre, 'falta el error de nombre');
  assert.ok(errores.contacto, 'falta el error de contacto');
});

test('el nombre de una sola letra no alcanza', () => {
  assert.ok(validarLead({ ...base, nombre: 'F' }).nombre);
});

test('los espacios no cuentan como contenido', () => {
  assert.ok(validarLead({ ...base, nombre: '   ' }).nombre);
});

test('rechaza nombre y comentario por encima del tope', () => {
  assert.ok(validarLead({ ...base, nombre: 'a'.repeat(LIMITES.nombre + 1) }).nombre);
  assert.ok(validarLead({ ...base, mensaje: 'a'.repeat(LIMITES.mensaje + 1) }).mensaje);
});

test('el contacto acepta mail o teléfono, y nada más', () => {
  for (const valido of [
    'francisco@example.com',
    'a.b+c@sub.example.com.ar',
    '1155554444',
    '+54 9 11 5555-4444',
  ]) {
    assert.equal(contactoValido(valido), true, `debería aceptar ${valido}`);
  }

  for (const invalido of ['francisco', 'francisco@', '@example.com', '12345', 'a'.repeat(30)]) {
    assert.equal(contactoValido(invalido), false, `no debería aceptar ${invalido}`);
  }
});

test('el teléfono corta en 8 y en 15 dígitos', () => {
  assert.equal(contactoValido('1'.repeat(7)), false);
  assert.equal(contactoValido('1'.repeat(8)), true);
  assert.equal(contactoValido('1'.repeat(15)), true);
  assert.equal(contactoValido('1'.repeat(16)), false);
});

test('el honeypot descarta, aunque el resto esté perfecto', () => {
  assert.equal(motivoRechazo({ ...base, website: 'http://spam' }), 'honeypot');
  assert.equal(motivoRechazo({ ...base, website: '' }), null);
});

test('descarta el envío instantáneo y acepta el humano', () => {
  assert.equal(motivoRechazo({ ...base, duracion: '0' }), 'demasiado-rapido');
  assert.equal(
    motivoRechazo({ ...base, duracion: String(ESPERA_MINIMA_MS - 1) }),
    'demasiado-rapido',
  );
  assert.equal(motivoRechazo({ ...base, duracion: String(ESPERA_MINIMA_MS) }), null);
});

/**
 * La regresión que motivó el cambio de instante a duración.
 *
 * Antes viajaba un `Date.now()` del navegador y el servidor lo restaba de SU
 * reloj. Con el reloj del visitante adelantado, la resta daba negativa y el
 * envío se rechazaba SIEMPRE: nadie con la hora corrida podía escribirnos.
 *
 * Al recibir una duración ya medida, `motivoRechazo` no tiene forma de mirar
 * ningún reloj. Esta prueba lo fija: la firma no vuelve a aceptar un "ahora".
 */
test('la decisión no depende de ningún reloj', () => {
  assert.equal(motivoRechazo.length, 1, 'motivoRechazo no debe recibir un segundo argumento');

  const holgado = { ...base, duracion: String(ESPERA_MINIMA_MS + 1000) };
  // Se llama dos veces con horas del sistema muy distintas: mismo resultado.
  const real = Date.now;
  try {
    Date.now = () => 0;
    const conRelojEnCero = motivoRechazo(holgado);
    Date.now = () => 9_999_999_999_999;
    const conRelojEnElFuturo = motivoRechazo(holgado);
    assert.equal(conRelojEnCero, null);
    assert.equal(conRelojEnElFuturo, null);
  } finally {
    Date.now = real;
  }
});

test('descarta un formulario que estuvo más de un día en pantalla', () => {
  assert.equal(
    motivoRechazo({ ...base, duracion: String(ESPERA_MAXIMA_MS + 1) }),
    'formulario-vencido',
  );
});

test('sin duración no rechaza: puede ser un navegador sin JavaScript', () => {
  assert.equal(motivoRechazo(base), null);
  assert.equal(motivoRechazo({ ...base, duracion: '' }), null);
  assert.equal(motivoRechazo({ ...base, duracion: 'no-es-un-numero' }), null);
});

test('recortar respeta el tope y marca que hubo corte', () => {
  assert.equal(recortar('hola', 10), 'hola');
  const cortado = recortar('a'.repeat(50), 10);
  assert.equal(cortado.length, 10);
  assert.ok(cortado.endsWith('…'));
});

test('limpiarLead recorta y saca espacios sobrantes', () => {
  const lead = limpiarLead({
    nombre: '  Francisco  ',
    contacto: ' f@example.com ',
    mensaje: 'x'.repeat(LIMITES.mensaje + 100),
    necesidad: '',
    origen: '',
  });
  assert.equal(lead.nombre, 'Francisco');
  assert.equal(lead.contacto, 'f@example.com');
  assert.equal(lead.mensaje.length, LIMITES.mensaje);
});

test('el texto del lead incluye lo que se necesita para responder', () => {
  const texto = textoDelLead(
    limpiarLead({
      nombre: 'Francisco',
      contacto: 'f@example.com',
      necesidad: 'Web para mi empresa',
      mensaje: 'Quiero una web.',
      origen: '',
    }),
  );
  assert.match(texto, /Francisco/);
  assert.match(texto, /f@example\.com/);
  assert.match(texto, /Web para mi empresa/);
  assert.match(texto, /Quiero una web\./);
});

test('sin proyecto elegido lo dice, en vez de dejar el renglón vacío', () => {
  const texto = textoDelLead(limpiarLead({ ...base, necesidad: '', mensaje: '', origen: '' }));
  assert.match(texto, /\(sin especificar\)/);
});

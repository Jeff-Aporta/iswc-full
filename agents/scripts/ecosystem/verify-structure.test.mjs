// El verificador de estructura comprueba QUE el meta repo tiene sus bases en su pin.
// Si una comprobacion se deja de hacer (porque la clave del JSON cambio de nombre y
// el guard se quedo con la antigua), el gate sigue en VERDE pero sin mirar el nucleo:
// el kit se quedaria sin comprobar con un puntero que el CDN no sirve.
// Estas pruebas fallan solas si el verificador deja de comprobar el pin del nucleo.
// Runbook: dsh-sync/integrar-rama-larga-en-main.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SCRIPT = join(ROOT, 'agents', 'scripts', 'ecosystem', 'verify-structure.mjs');

/**
 * Corre el verificador en modo JSON y sin red (la red se comprueba aparte).
 * @returns {{ok: boolean, informe: any, salida: string}}
 */
const correrVerificador = () => {
  const r = spawnSync('node', [SCRIPT, '--json', '--no-network'], { encoding: 'utf8', cwd: ROOT });
  const salida = String(r.stdout ?? '');
  try {
    return { ok: r.status === 0, informe: JSON.parse(salida), salida };
  } catch {
    return { ok: false, informe: null, salida };
  }
};

test('el verificador comprueba el pin del nucleo (no lo deja de mirar)', () => {
  const corrida = correrVerificador();
  assert.ok(corrida.informe, `el verificador no devolvio informe JSON:\n${corrida.salida}`);
  const comprobaciones = corrida.informe.results.map((r) => r.comprobacion);
  assert.ok(comprobaciones.includes('pin:kit'), `el verificador no comprueba el pin del nucleo: ${comprobaciones.join(', ')}`);
});

test('el pin del nucleo coincide con el puntero que declara el meta repo', () => {
  const corrida = correrVerificador();
  assert.ok(corrida.informe, `el verificador no devolvio informe JSON:\n${corrida.salida}`);
  const pin = corrida.informe.results.find((r) => r.comprobacion === 'pin:kit');
  assert.ok(pin, 'el verificador no tiene resultado para el pin del nucleo');
  assert.ok(pin.ok, `el pin del nucleo no coincide con el puntero declarado: ${pin.detalle}`);
});

test('los tres plugins tienen su pin en el puntero declarado', () => {
  const corrida = correrVerificador();
  assert.ok(corrida.informe, `el verificador no devolvio informe JSON:\n${corrida.salida}`);
  const plugins = corrida.informe.results.filter((r) => r.comprobacion.startsWith('pin-plugin:'));
  assert.equal(plugins.length, 3, `se esperaban tres plugins y hay ${plugins.length}`);
  const malos = plugins.filter((r) => !r.ok).map((r) => `${r.comprobacion}: ${r.detalle}`);
  assert.equal(malos.length, 0, `plugins sin su pin:\n${malos.join('\n')}`);
});

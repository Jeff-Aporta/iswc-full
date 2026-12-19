// La regla de formato del autor (11-dic-2026) falla sola: si alguien rompe
// «una sentencia por línea», «un type por línea» o «type en vez de interface»,
// esta prueba sale en ROJO.
// Runbook: dsh-my-coder/formato-codigo-autor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeRepo } from './check-format.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

test('el repo cumple las tres reglas de formato del autor', () => {
  const resultado = analyzeRepo(ROOT);
  const detalle = resultado.violaciones.map((v) => `${v.archivo}:${v.linea} [${v.regla}] ${v.detalle}`).join('\n');
  assert.equal(resultado.violaciones.length, 0, `violaciones de formato:\n${detalle}`);
});

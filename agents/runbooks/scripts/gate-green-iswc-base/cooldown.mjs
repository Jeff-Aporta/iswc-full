#!/usr/bin/env node
// @contexto INDICE.md · agents/runbooks/README.md
/**
 * cooldown.mjs — FUERZA el cooldown de las pruebas que se quieren volver a correr.
 *
 * QUE HACE:
 *   1. Localiza la base de cooldown (`.tmp/test-cooldown.json`; `$TEST_COOLDOWN_DB` si está puesta).
 *   2. Marca como "para rerun" las entradas pedidas (por id o por patrón) y las que están en rojo
 *      (`until: -1`): en el kit, un rojo NO aplica cooldown, pero forzar el `until` garantiza
 *      que la prueba se vuelva a ejecutar aunque su última entrada fuera verde.
 *   3. NO usa `--sin-cooldown` (el estándar lo prohíbe: quita el control de calidad de todo el gate).
 *
 * USO:  node cooldown.mjs [--repo=<ruta>] [--only=<patrón>] [--all-red] [--all] [--simulate] [--help]
 *   --only=<patrón>  substring del nombre de la prueba (se puede repetir).
 *   --all-red     fuerza TODAS las entradas con `until: -1` o `failAt` (los rojos del último run).
 *   --all           fuerza TODAS las entradas (las verdes también). Es lo que hace falta para
 *                     CERTIFICAR que el gate está verde: si solo se fuerzan los rojos, una prueba
 *                     verde con el cooldown vivo se SALTA sin ejecutarse y tapa un fallo real.
 * SALIDA: JSON por stdout. Codigos: 0 ok · 1 error · 2 datos invalidos.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const arg = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const only = argv.filter((a) => a.startsWith('--only=')).map((a) => a.slice('--only='.length));
const allRed = argv.includes('--all-red');
const all = argv.includes('--all');
const simular = argv.includes('--simulate');
const help = argv.includes('--help');
const repo = arg('repo') ?? process.cwd();

if (help) {
  console.log(
    'cooldown.mjs [--repo=<ruta>] [--only=<patrón>]... [--all-red] [--all] [--simulate]\n' +
      '  Fuerza el cooldown (until: -1) de las pruebas indicadas en .tmp/test-cooldown.json.\n' +
      '  --all: fuerza TODAS (también las verdes) para certificar que el gate está verde.\n' +
      '  NUNCA usa --sin-cooldown: eso desactiva el control de calidad de todo el gate.',
  );
  process.exit(0);
}

const db = process.env.TEST_COOLDOWN_DB ?? join(repo, '.tmp', 'test-cooldown.json');
if (!existsSync(db)) {
  console.log(JSON.stringify({ ok: false, codigo: 2, motivo: `no existe la base de cooldown ${db}` }, null, 2));
  process.exit(2);
}

let data;
try {
  data = JSON.parse(readFileSync(db, 'utf8'));
} catch (e) {
  console.log(JSON.stringify({ ok: false, codigo: 2, motivo: `la base de cooldown no es JSON: ${e.message}` }, null, 2));
  process.exit(2);
}

const forced = [];
for (const [id, entrada] of Object.entries(data)) {
  const coincide = only.some((p) => id.includes(p));
  const rojo = entrada.until === -1 || entrada.failAt !== undefined;
  if (!coincide && !all && !(allRed && rojo)) continue;
  forced.push(id);
  if (!simular) {
    data[id] = { ...entrada, until: -1, okAt: null };
    delete data[id].okAt;
  }
}

if (!simular && forced.length) {
  writeFileSync(db, JSON.stringify(data, null, 2));
}

const out = {
  ok: true,
  codigo: 0,
  base: db,
  forced: forced.length,
  ids: forced,
  patron: only.length ? only : null,
  todos_rojos: allRed,
  all,
  simulado: simular,
  aviso: all
    ? 'Se forzaron TODAS las entradas: el gate ejecuta cada prueba de verdad (sin --sin-cooldown).'
    : 'Nunca se usa --sin-cooldown: con --only= se filtran por id; para lo demás, se força el `until` a -1.',
};

console.log(JSON.stringify(out, null, 2));
process.exit(0);

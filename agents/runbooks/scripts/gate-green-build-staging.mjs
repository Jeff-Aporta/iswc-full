#!/usr/bin/env node
// @contexto INDICE.md · agents/runbooks/README.md
/**
 * gate-green-build-staging.mjs — el estado del build del kit: staging de SCSS, DENO_DIR y builds a la vez.
 *
 * QUE HACE:
 *   1. Comprueba que el staging (`.tmp-scss/src/`) existe y tiene las hojas del core.
 *   2. Comprueba que el `DENO_DIR` se puede escribir (el `localStorage` de Deno es SQLite y
 *      vive ahi: si no, las pruebas que guardan estado salen en rojo).
 *   3. Mira si hay OTRO build corriendo en el mismo repo (el staging es compartido).
 *
 * USO:  node gate-green-build-staging.mjs [--repo=<ruta>] [--simulate] [--help]
 * SALIDA: JSON por stdout. Codigos: 0 ok · 1 error (algo que arreglar) · 2 datos invalidos.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const argv = process.argv.slice(2);
const arg = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const repo = resolve(arg('repo') ?? process.cwd());
const simular = argv.includes('--simulate');

if (argv.includes('--help')) {
  console.log(`gate-green-build-staging.mjs — el estado del build del kit (staging, DENO_DIR, builds a la vez)

  --repo=<ruta>   El repo del kit (por defecto, el directorio actual).
  --simulate       No prepara nada: solo informa (no crea carpetas).
  --help         Esta ayuda.

  Salida: JSON por stdout. Codigo 0 ok · 1 error · 2 datos invalidos.`);
  process.exit(0);
}

const out = {
  ok: false,
  codigo: 1,
  repo,
  staging: { existe: false, hojas_core: [], faltan: [] },
  deno_dir: { actual: null, writable: false, usable: null },
  builds_corriendo: [],
  accion: '',
};

/** ¿Se puede escribir en esta carpeta? (prueba real: un fichero temporal). */
function writable(dir) {
  if (!existsSync(dir)) return false;
  try {
    writeFileSync(join(dir, `.probe-${process.pid}`), 'x');
    return true;
  } catch {
    return false;
  }
}

// ── 1. El staging ──────────────────────────────────────────────────────────────
const staging = join(repo, '.tmp-scss', 'src');
out.staging.existe = existsSync(staging);
const CORE_SHEETS = ['core/scrollbars.css', 'core/host-base.css'];
for (const h of CORE_SHEETS) {
  const hay = existsSync(join(staging, h));
  out.staging.hojas_core.push(h);
  if (!hay) out.staging.faltan.push(h);
}

// ── 2. El DENO_DIR ─────────────────────────────────────────────────────────────
const denoDir = process.env.DENO_DIR?.trim() || join(homedir(), '.cache', 'deno');
out.deno_dir.actual = denoDir;
out.deno_dir.writable = writable(denoDir);
if (out.deno_dir.writable) {
  out.deno_dir.usable = denoDir;
} else if (!simular) {
  // El runner (agents/tests/.audit/run.ts) deja uno escribible solo; aqui se dice cual seria.
  const destino = join(repo, '.tmp', 'deno-dir');
  try {
    mkdirSync(destino, { recursive: true });
    out.deno_dir.usable = writable(destino) ? destino : null;
  } catch {
    out.deno_dir.usable = null;
  }
} else {
  out.deno_dir.usable = join(tmpdir(), 'deno-dir-iswc');
}

// ── 3. Otros builds ────────────────────────────────────────────────────────────
try {
  const salida = execFileSync('ps', ['-eo', 'pid,args'], { encoding: 'utf8' });
  for (const linea of salida.split('\n')) {
    if (!/build(-scss)?\.mjs/.test(linea)) continue;
    if (linea.includes('gate-green-build-staging.mjs')) continue;
    out.builds_corriendo.push(linea.trim().slice(0, 120));
  }
} catch {
  // Sin ps: no se puede mirar; no es motivo para fallar.
}

// ── Veredicto ─────────────────────────────────────────────────────────────────
if (!existsSync(repo) || !existsSync(join(repo, 'deno.json'))) {
  out.codigo = 2;
  out.accion = `«${repo}» no parece el repo del kit (falta deno.json)`;
  console.log(JSON.stringify(out, null, 2));
  process.exit(2);
}
const problems = [];
if (out.staging.faltan.length) problems.push(`el staging no tiene ${out.staging.faltan.join(', ')}`);
if (!out.deno_dir.usable) problems.push('no hay DENO_DIR escribible (las pruebas con localStorage saldrán en rojo)');
if (out.builds_corriendo.length) problems.push(`hay ${out.builds_corriendo.length} build(s) corriendo: el staging está en uso`);
out.ok = problems.length === 0;
out.codigo = out.ok ? 0 : 1;
out.accion = out.ok
  ? 'todo en orden: se puede correr «deno task build» y «deno task test:all»'
  : problems.join(' · ');
console.log(JSON.stringify(out, null, 2));
process.exit(out.codigo);

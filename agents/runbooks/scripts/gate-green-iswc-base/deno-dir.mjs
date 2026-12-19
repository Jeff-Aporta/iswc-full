#!/usr/bin/env node
// @contexto INDICE.md · agents/runbooks/README.md
/**
 * deno-dir.mjs — prepara las cachés que el gate necesita ESCRIBIBLES.
 *
 * QUE HACE:
 *   1. Comprueba si el DENO_DIR actual (`~/.cache/deno` o `$DENO_DIR`) es escribible.
 *   2. Si no lo es, prepara uno escribible en `/tmp` reutilizando las cachés ya descargadas
 *      (npm/remote/gen van por enlace, para no volver a bajar cientos de MB).
 *   3. Verifica que `localStorage.setItem` funciona en ese DENO_DIR (la prueba que falla sin esto).
 *   4. Hace lo mismo con la caché de npm (`~/.npm`): `npm pack` (la prueba `npm-pack`) escribe ahí
 *      y, si no puede, falla con «EACCES … Your cache folder contains root-owned files».
 *
 * USO:  node deno-dir.mjs [--repo=<ruta>] [--simulate]
 * SALIDA: JSON por stdout. Codigos: 0 ok · 1 no se pudo preparar · 2 datos invalidos.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const arg = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const repo = arg('repo') ?? process.cwd();
const simular = argv.includes('--simulate');

/** ¿Se puede escribir en este directorio? (prueba real: un fichero temporal). */
function writable(dir) {
  if (!existsSync(dir)) return false;
  try {
    const sonda = join(dir, `.probe-${process.pid}`);
    writeFileSync(sonda, 'x');
    return true;
  } catch {
    return false;
  }
}

/** `localStorage.setItem` funciona en este DENO_DIR? (sin esto, los tests con storage fallan). */
function storageWritable(denoDir) {
  try {
    execFileSync('deno', ['eval', "localStorage.setItem('__probe__','1'); localStorage.removeItem('__probe__')"], {
      cwd: repo,
      encoding: 'utf8',
      env: { ...process.env, DENO_DIR: denoDir },
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 60_000,
    });
    return true;
  } catch {
    return false;
  }
}

const current = process.env.DENO_DIR ?? join(homedir(), '.cache', 'deno');
const currentNpm = process.env.npm_config_cache ?? join(homedir(), '.npm');
const out = {
  ok: false,
  codigo: 1,
  deno_dir_actual: current,
  deno_dir_actual_escribible: writable(current),
  deno_dir_usar: null,
  npm_cache_actual: currentNpm,
  npm_cache_actual_escribible: writable(currentNpm),
  npm_cache_usar: null,
  avisos: [],
};

if (out.deno_dir_actual_escribible && storageWritable(current)) {
  out.ok = true;
  out.codigo = 0;
  out.deno_dir_usar = current;
  out.npm_cache_usar = out.npm_cache_actual_escribible ? currentNpm : null;
  out.motivo = 'el DENO_DIR actual sirve';
  if (!out.npm_cache_actual_escribible) {
    out.avisos.push(`la caché de npm (${currentNpm}) tampoco es escribible: se usará la de /tmp`);
  }
  console.log(JSON.stringify(out, null, 2));
  process.exit(0);
}

out.avisos.push(
  `el DENO_DIR actual (${current}) no es escribible o su localStorage (SQLite) no puede escribir: ` +
  'las pruebas que usan localStorage fallan con «attempt to write a readonly database» o «Permission denied (os error 13)».',
);

if (simular) {
  out.motivo = 'simular: no se prepara nada';
  console.log(JSON.stringify(out, null, 2));
  process.exit(1);
}

// Prepara uno escribible en /tmp: las cachés pesadas (npm, remote, gen) por enlace; el resto, nuevas.
const target = join('/tmp', 'deno-dir-iswc');
try {
  mkdirSync(target, { recursive: true });
  if (existsSync(current)) {
    for (const nombre of readdirSync(current)) {
      if (['location_data', 'check_cache_v2', 'dep_analysis_cache_v2', 'fast_check_cache_v2', 'latest.txt',
        'lint_incremental_cache_v2', 'node_analysis_cache_v2', 'v8_code_cache_v2'].includes(nombre)) continue;
      const origen = join(current, nombre);
      const enlace = join(target, nombre);
      if (!existsSync(enlace)) {
        try {
          symlinkSync(origen, enlace, 'dir');
        } catch {
          // Si no se puede enlazar (o el origen es un fichero), se copia.
          if (!existsSync(origen)) continue;
        }
      }
    }
  }
} catch (e) {
  out.motivo = `no se pudo preparar ${target}: ${e.message}`;
  console.log(JSON.stringify(out, null, 2));
  process.exit(1);
}

if (!storageWritable(target)) {
  out.deno_dir_usar = target;
  out.motivo = `el localStorage sigue sin poder escribir con DENO_DIR=${target}`;
  console.log(JSON.stringify(out, null, 2));
  process.exit(1);
}

// La caché de npm también tiene que ser escribible (`npm pack` escribe en ella).
const targetNpm = join('/tmp', 'npm-cache-iswc');
if (!out.npm_cache_actual_escribible) {
  try {
    mkdirSync(targetNpm, { recursive: true });
    out.npm_cache_usar = targetNpm;
    out.avisos.push(
      `la caché de npm (${currentNpm}) no es escribible: se usará ${targetNpm} (npm_config_cache).`,
    );
  } catch (e) {
    out.motivo = `no se pudo preparar la caché de npm en ${targetNpm}: ${e.message}`;
    console.log(JSON.stringify(out, null, 2));
    process.exit(1);
  }
}

out.ok = true;
out.codigo = 0;
out.deno_dir_usar = target;
out.motivo = 'DENO_DIR escribible preparado';
out.uso = [
  `DENO_DIR=${target}`,
  out.npm_cache_usar ? `npm_config_cache=${out.npm_cache_usar}` : null,
  'deno task test:all',
].filter(Boolean).join(' ');
console.log(JSON.stringify(out, null, 2));
process.exit(0);

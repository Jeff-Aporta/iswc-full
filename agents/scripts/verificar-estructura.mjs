#!/usr/bin/env node
// verificar-estructura.mjs — comprueba el QUÉ del meta repo ISWC.
//
// QUÉ comprueba (no el CÓMO):
//   1. Las dos bases están presentes: el **kit** como submódulo (con su historial, en el SHA
//      declarado en base/PINES.json) y la **app de diagramas** como subtree (el commit que la
//      absorbió, en el SHA declarado).
//   2. Los repos-plugin (iswc-ui, iswc-datos, iswc-medios, iswc-docs) son submódulos en su SHA declarado
//      y el CDN sirve el registrador de cada plugin registrado en el pin del registro del kit.
//   3. El CDN sigue sirviendo el kit en cada SHA pineado (200). Si esto falla, el kit
//      se ha borrado o el pin no existe: hay que actuar, no avisar.
//   4. Los tipos del meta repo viven en UN solo `schemas.ts` por categoría: ni una carpeta
//      `schemas/` ni un `*.schemas.ts` suelto (la regla del autor, 11-dic-2026).
//
// Uso: node agents/scripts/verificar-estructura.mjs [--json] [--sin-red]
// Códigos: 0 ok · 1 fallo (algo no cumple) · 2 datos inválidos (no se puede ni comprobar).

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const json = flag('--json');
const sinRed = flag('--sin-red');

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PINS = join(RAIZ, 'base', 'PINES.json');

if (!existsSync(PINS)) {
  console.error(`NO EXISTE ${PINS}: no se puede comprobar la estructura`);
  process.exit(2);
}
let pines;
try { pines = JSON.parse(readFileSync(PINS, 'utf8')); } catch (e) {
  console.error(`PINES.json ilegible: ${e.message}`);
  process.exit(2);
}

const git = (dir, ...args) => {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  return { ok: r.status === 0, salida: (r.stdout ?? '') + (r.stderr ?? '') };
};

const resultados = [];
const fallos = [];

/**
 * El puntero de un submódulo vive en el ÍNDICE del meta repo (`git ls-files -s`), no en su
 * directorio de trabajo: si el submódulo no está materializado (carpeta vacía, clon pendiente),
 * `git log` dentro de él sube al repo padre y devuelve la HEAD del meta repo (un SHA que no es
 * de nadie). Por eso el pin se mide contra el puntero declarado, y el checkout local solo se
 * comprueba cuando existe de verdad.
 * @param {string} submodulo ruta del submódulo dentro del meta repo
 * @returns {string} SHA del puntero declarado (vacío si no hay puntero)
 */
const punteroDeclarado = (submodulo) => {
  const ls = git(RAIZ, 'ls-files', '-s', '--', submodulo);
  const m = (ls.salida || '').match(/^160000 ([0-9a-f]{40}) \d+\t/);
  return m ? m[1] : '';
};

/**
 * ¿Está materializado el submódulo (tiene su propio checkout)?
 * Un submódulo materializado tiene un `.git` (fichero con `gitdir:`) en su raíz; si no está
 * materializado la carpeta está vacía y `git log` dentro de ella sube al repo padre.
 * @param {string} dir ruta del submódulo
 * @returns {boolean} true si el directorio es un repo propio
 */
const materializado = (dir) => existsSync(join(dir, '.git'));

/**
 * ¿El checkout del submódulo CONTIENE el commit pineado? Un checkout más adelantado es legítimo
 * (hay trabajo por publicar: el pin sigue dentro), pero un checkout que no lo contiene deja el
 * código pineado fuera del meta repo.
 * @param {string} dir ruta del submódulo
 * @param {string} pin SHA pineado
 * @param {string} checkout SHA del checkout local
 * @returns {boolean} true si el pin es ancestro del checkout
 */
const contienePin = (dir, pin, checkout) => git(dir, 'merge-base', '--is-ancestor', pin, checkout).ok;

// 1 y 2. Las bases están presentes y en el SHA declarado.
for (const [nombre, p] of Object.entries({ kit: pines.kit, diagramas: pines.diagramas })) {
  if (!p?.submodulo) continue;
  const dir = join(RAIZ, p.submodulo);
  if (!existsSync(dir)) {
    resultados.push({ comprobacion: `base:${nombre}`, ok: false, detalle: `no está en el meta repo (${p.submodulo})` });
    fallos.push(`la base ${p.submodulo} no está en el meta repo`);
    continue;
  }
  if (p.modo === 'subtree') {
    // Vive DENTRO del meta repo: el commit que la absorbió dice qué commit del upstream se tragó.
    const log = git(RAIZ, 'log', '--format=%s', '--', p.submodulo);
    const m = (log.salida || '').match(/from commit '([0-9a-f]{40})'/);
    const sha = m ? m[1] : '';
    if (!sha) {
      resultados.push({ comprobacion: `historial:${nombre}`, ok: false, detalle: 'no se ve el commit que la absorbió' });
      fallos.push(`${p.submodulo} no dice qué commit del upstream absorbió`);
      continue;
    }
    resultados.push({ comprobacion: `historial:${nombre}`, ok: true, detalle: sha.slice(0, 12) });
    const okSha = sha === p.sha;
    resultados.push({ comprobacion: `pin:${nombre}`, ok: okSha, detalle: okSha ? sha.slice(0, 12) : `esperado ${p.sha.slice(0, 12)}, hay ${sha.slice(0, 12)}` });
    if (!okSha) fallos.push(`${p.submodulo} absorbió ${sha.slice(0, 12)} y el pin declarado es ${p.sha.slice(0, 12)}`);
    continue;
  }
  const log = git(dir, 'log', '-1', '--format=%H');
  const sha = log.salida.trim();
  if (!log.ok || !sha) {
    resultados.push({ comprobacion: `historial:${nombre}`, ok: false, detalle: 'no se puede leer el historial (¿sin commits?)' });
    fallos.push(`${p.submodulo} no tiene historial`);
    continue;
  }
  resultados.push({ comprobacion: `historial:${nombre}`, ok: true, detalle: sha.slice(0, 12) });
  // El pin se mide contra el PUNTERO declarado (gitlink del índice): es lo que se publica. El
  // checkout local puede estar MÁS ADELANTE (hay trabajo por publicar): lo que no vale es que
  // no contenga el pin, porque entonces el código pineado no estaría presente.
  const puntero = punteroDeclarado(p.submodulo);
  const declarado = puntero || sha;
  const okSha = declarado === p.sha;
  resultados.push({ comprobacion: `pin:${nombre}`, ok: okSha, detalle: okSha ? `${declarado.slice(0, 12)}${puntero ? '' : ' (del checkout)'}` : `esperado ${p.sha.slice(0, 12)}, hay ${declarado.slice(0, 12)}` });
  if (!okSha) fallos.push(`${p.submodulo} declara ${declarado.slice(0, 12)} y el pin declarado es ${p.sha.slice(0, 12)}`);
  if (materializado(dir) && sha !== p.sha && !contienePin(dir, p.sha, sha)) {
    resultados.push({ comprobacion: `checkout:${nombre}`, ok: false, detalle: `esperado ${p.sha.slice(0, 12)} o un commit que lo contenga, checkout en ${sha.slice(0, 12)}` });
    fallos.push(`el checkout local de ${p.submodulo} está en ${sha.slice(0, 12)} y no contiene el pin ${p.sha.slice(0, 12)}`);
  }
}

// 3. El CDN sirve el kit en los SHA pineados.
if (!sinRed && pines.kit?.cdn) {
  for (const sha of pines.kit.pinesCdn ?? []) {
    const url = pines.kit.cdn.replace('{sha}', sha) + '/core/is-base.min.css';
    let code = 0;
    try {
      const r = spawnSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '25', url], { encoding: 'utf8' });
      code = Number((r.stdout ?? '').trim());
    } catch {
      code = 0;
    }
    const ok = code === 200;
    resultados.push({ comprobacion: `cdn:${sha.slice(0, 12)}`, ok, detalle: `HTTP ${code || 'sin respuesta'}` });
    if (!ok) fallos.push(`el CDN no sirve el kit en ${sha.slice(0, 12)} (HTTP ${code || 'sin respuesta'}): el repo Jeff-Aporta/is-webcomponents NO se borra`);
  }
} else if (sinRed) {
  resultados.push({ comprobacion: 'cdn', ok: true, detalle: 'omitido (--sin-red)' });
}

// 4. El CDN de la app de diagramas (también tiene un pin vivo: su repo NO se borra).
if (!sinRed && pines.diagramas?.cdn) {
  for (const sha of pines.diagramas.pinesCdn ?? []) {
    const url = pines.diagramas.cdn.replace('{sha}', sha);
    let code = 0;
    try {
      const r = spawnSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '25', url], { encoding: 'utf8' });
      code = Number((r.stdout ?? '').trim());
    } catch {
      code = 0;
    }
    const ok = code === 200;
    resultados.push({ comprobacion: `cdn-diagramas:${sha.slice(0, 12)}`, ok, detalle: `HTTP ${code || 'sin respuesta'}` });
    if (!ok) fallos.push(`el CDN no sirve la app de diagramas en ${sha.slice(0, 12)} (HTTP ${code || 'sin respuesta'})`);
  }
}

// 5. Los repos-plugin (submódulos): en el SHA declarado, y el CDN sirve el registrador en el pin del registro.
for (const [nombre, p] of Object.entries(pines.plugins ?? {})) {
  const dir = join(RAIZ, p.submodulo);
  if (!existsSync(dir)) {
    resultados.push({ comprobacion: `plugin:${nombre}`, ok: false, detalle: `no está en el meta repo (${p.submodulo})` });
    fallos.push(`el plugin ${p.submodulo} no está en el meta repo`);
    continue;
  }
  // El pin se mide contra el PUNTERO declarado (índice del meta repo): es lo que se publica.
  // El checkout local solo se compara cuando el submódulo está materializado; si no lo está,
  // `git log` dentro de la carpeta sube al repo padre y devuelve un SHA que no es del plugin.
  const puntero = punteroDeclarado(p.submodulo);
  const hayCheckout = materializado(dir);
  const checkout = hayCheckout ? git(dir, 'log', '-1', '--format=%H').salida.trim() : '';
  const sha = puntero || checkout;
  if (!sha) {
    resultados.push({ comprobacion: `pin-plugin:${nombre}`, ok: false, detalle: `no hay puntero declarado para ${p.submodulo}` });
    fallos.push(`${p.submodulo} no tiene puntero declarado en el meta repo`);
    continue;
  }
  const okSha = sha === p.sha;
  const detalle = okSha
    ? `${sha.slice(0, 12)}${hayCheckout ? '' : ' (sin checkout local)'}`
    : `esperado ${p.sha.slice(0, 12)}, hay ${sha.slice(0, 12) || 'nada'}`;
  resultados.push({ comprobacion: `pin-plugin:${nombre}`, ok: okSha, detalle });
  if (!okSha) fallos.push(`${p.submodulo} está en ${sha.slice(0, 12)} y el pin declarado es ${p.sha.slice(0, 12)}`);
  if (hayCheckout && checkout && checkout !== p.sha && !contienePin(dir, p.sha, checkout)) {
    resultados.push({ comprobacion: `checkout-plugin:${nombre}`, ok: false, detalle: `esperado ${p.sha.slice(0, 12)} o un commit que lo contenga, checkout en ${checkout.slice(0, 12)}` });
    fallos.push(`el checkout local de ${p.submodulo} está en ${checkout.slice(0, 12)} y no contiene el pin ${p.sha.slice(0, 12)}`);
  } else if (hayCheckout && checkout && checkout !== p.sha) {
    resultados.push({ comprobacion: `checkout-plugin:${nombre}`, ok: true, detalle: `${checkout.slice(0, 12)} contiene el pin ${p.sha.slice(0, 12)} (hay trabajo por publicar)` });
  }
  if (!sinRed && p.registrado && p.cdn && p.pinRegistro) {
    // El CDN del plugin se sirve en SU SHA (el que declara el meta repo); el
    // `pinRegistro` es el commit del KIT que publica el registro con ese SHA.
    const url = p.cdn.replace('{sha}', p.sha);
    let code = 0;
    try {
      const r = spawnSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '25', url], { encoding: 'utf8' });
      code = Number((r.stdout ?? '').trim());
    } catch {
      code = 0;
    }
    const ok = code === 200;
    resultados.push({ comprobacion: `cdn-plugin:${nombre}:${p.sha.slice(0, 12)}`, ok, detalle: `HTTP ${code || 'sin respuesta'}` });
    if (!ok) fallos.push(`el CDN no sirve el plugin ${nombre} en ${p.sha.slice(0, 12)} (HTTP ${code || 'sin respuesta'}): su repo NO se borra`);
  }
}

// 6. Los tipos viven en UN solo `schemas.ts` por categoría: ni carpetas `schemas/` ni `*.schemas.ts`.
const versionados = git(RAIZ, 'ls-files').salida.split('\n').filter(Boolean);
const carpetasSchemas = new Set();
const sueltosSchemas = [];
for (const fichero of versionados) {
  if (fichero.startsWith('base/')) continue;
  const partes = fichero.split('/');
  const pos = partes.indexOf('schemas');
  if (pos >= 0) carpetasSchemas.add(partes.slice(0, pos + 1).join('/'));
  if (partes[partes.length - 1].endsWith('.schemas.ts')) sueltosSchemas.push(fichero);
}
const okSchemas = carpetasSchemas.size === 0 && sueltosSchemas.length === 0;
resultados.push({
  comprobacion: 'schemas',
  ok: okSchemas,
  detalle: okSchemas ? 'un solo schemas.ts por categoría' : `${carpetasSchemas.size} carpeta(s) schemas/ y ${sueltosSchemas.length} fichero(s) *.schemas.ts`,
});
if (!okSchemas) {
  fallos.push(`hay carpetas schemas/ (${[...carpetasSchemas].join(', ')}) o ficheros *.schemas.ts (${sueltosSchemas.join(', ')}): los tipos van en un solo schemas.ts por categoría`);
}

const ok = fallos.length === 0;
const salida = { ok, total: resultados.length, fallos, resultados };
if (json) console.log(JSON.stringify(salida, null, 2));
else {
  for (const r of resultados) console.log(`${r.ok ? 'OK  ' : 'FALLA'} ${r.comprobacion}: ${r.detalle}`);
  console.log(ok ? 'ESTRUCTURA OK: las bases en su pin (kit y plugins como submódulos, diagramas como subtree) y el CDN sirviendo los pines' : `ESTRUCTURA ROTO (${fallos.length}):\n  - ${fallos.join('\n  - ')}`);
}
process.exit(ok ? 0 : 1);

#!/usr/bin/env node
// verify-structure.mjs — comprueba el QUÉ del meta repo ISWC.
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
// Uso: node agents/scripts/ecosystem/verify-structure.mjs [--json] [--no-network]
// Códigos: 0 ok · 1 fallo (algo no cumple) · 2 datos inválidos (no se puede ni comprobar).

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const json = flag('--json');
const noNetwork = flag('--no-network');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const PINS = join(ROOT, 'base', 'PINES.json');

if (!existsSync(PINS)) {
  console.error(`NO EXISTE ${PINS}: no se puede comprobar la estructura`);
  process.exit(2);
}
let pins;
try { pins = JSON.parse(readFileSync(PINS, 'utf8')); } catch (e) {
  console.error(`PINES.json ilegible: ${e.message}`);
  process.exit(2);
}

const git = (dir, ...args) => {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  return { ok: r.status === 0, output: (r.stdout ?? '') + (r.stderr ?? '') };
};

const results = [];
const failures = [];

/**
 * El puntero de un submódulo vive en el ÍNDICE del meta repo (`git ls-files -s`), no en su
 * directorio de trabajo: si el submódulo no está materializado (carpeta vacía, clon pendiente),
 * `git log` dentro de él sube al repo padre y devuelve la HEAD del meta repo (un SHA que no es
 * de nadie). Por eso el pin se mide contra el puntero declarado, y el checkout local solo se
 * comprueba cuando existe de verdad.
 * @param {string} submodulo ruta del submódulo dentro del meta repo
 * @returns {string} SHA del puntero declarado (vacío si no hay puntero)
 */
const declaredPointer = (submodulo) => {
  const ls = git(ROOT, 'ls-files', '-s', '--', submodulo);
  const m = (ls.output || '').match(/^160000 ([0-9a-f]{40}) \d+\t/);
  return m ? m[1] : '';
};

/**
 * ¿Está materializado el submódulo (tiene su propio checkout)?
 * Un submódulo materializado tiene un `.git` (fichero con `gitdir:`) en su raíz; si no está
 * materializado la carpeta está vacía y `git log` dentro de ella sube al repo padre.
 * @param {string} dir ruta del submódulo
 * @returns {boolean} true si el directorio es un repo propio
 */
const materialized = (dir) => existsSync(join(dir, '.git'));

/**
 * ¿El checkout del submódulo CONTIENE el commit pineado? Un checkout más adelantado es legítimo
 * (hay trabajo por publicar: el pin sigue dentro), pero un checkout que no lo contiene deja el
 * código pineado fuera del meta repo.
 * @param {string} dir ruta del submódulo
 * @param {string} pin SHA pineado
 * @param {string} checkout SHA del checkout local
 * @returns {boolean} true si el pin es ancestro del checkout
 */
const hasPin = (dir, pin, checkout) => git(dir, 'merge-base', '--is-ancestor', pin, checkout).ok;

// 1 y 2. Las bases están presentes y en el SHA declarado.
for (const [nombre, p] of Object.entries({ kit: pins.kit, diagramas: pins.diagramas })) {
  // La clave del JSON de pines es la INGLESA ("submodule"): si el guard se queda con la
  // antigua ("submodulo"), la comprobacion se salta en silencio y el gate no comprueba
  // nada. La prueba verify-structure.test.mjs falla sola si vuelve a pasar.
  if (!p?.submodule) continue;
  const dir = join(ROOT, p.submodule);
  if (!existsSync(dir)) {
    results.push({ comprobacion: `base:${nombre}`, ok: false, detalle: `no está en el meta repo (${p.submodule})` });
    failures.push(`la base ${p.submodule} no está en el meta repo`);
    continue;
  }
  if (p.mode === 'subtree') {
    // Vive DENTRO del meta repo: el commit que la absorbió dice qué commit del upstream se tragó.
    const log = git(ROOT, 'log', '--format=%s', '--', p.submodule);
    const m = (log.output || '').match(/from commit '([0-9a-f]{40})'/);
    const sha = m ? m[1] : '';
    if (!sha) {
      results.push({ comprobacion: `historial:${nombre}`, ok: false, detalle: 'no se ve el commit que la absorbió' });
      failures.push(`${p.submodule} no dice qué commit del upstream absorbió`);
      continue;
    }
    results.push({ comprobacion: `historial:${nombre}`, ok: true, detalle: sha.slice(0, 12) });
    const okSha = sha === p.sha;
    results.push({ comprobacion: `pin:${nombre}`, ok: okSha, detalle: okSha ? sha.slice(0, 12) : `esperado ${p.sha.slice(0, 12)}, hay ${sha.slice(0, 12)}` });
    if (!okSha) failures.push(`${p.submodule} absorbió ${sha.slice(0, 12)} y el pin declarado es ${p.sha.slice(0, 12)}`);
    continue;
  }
  const log = git(dir, 'log', '-1', '--format=%H');
  const sha = log.output.trim();
  if (!log.ok || !sha) {
    results.push({ comprobacion: `historial:${nombre}`, ok: false, detalle: 'no se puede leer el historial (¿sin commits?)' });
    failures.push(`${p.submodule} no tiene historial`);
    continue;
  }
  results.push({ comprobacion: `historial:${nombre}`, ok: true, detalle: sha.slice(0, 12) });
  // El pin se mide contra el PUNTERO declarado (gitlink del índice): es lo que se publica. El
  // checkout local puede estar MÁS ADELANTE (hay trabajo por publicar): lo que no vale es que
  // no contenga el pin, porque entonces el código pineado no estaría presente.
  const puntero = declaredPointer(p.submodule);
  const declarado = puntero || sha;
  const okSha = declarado === p.sha;
  results.push({ comprobacion: `pin:${nombre}`, ok: okSha, detalle: okSha ? `${declarado.slice(0, 12)}${puntero ? '' : ' (del checkout)'}` : `esperado ${p.sha.slice(0, 12)}, hay ${declarado.slice(0, 12)}` });
  if (!okSha) failures.push(`${p.submodule} declara ${declarado.slice(0, 12)} y el pin declarado es ${p.sha.slice(0, 12)}`);
  if (materialized(dir) && sha !== p.sha && !hasPin(dir, p.sha, sha)) {
    results.push({ comprobacion: `checkout:${nombre}`, ok: false, detalle: `esperado ${p.sha.slice(0, 12)} o un commit que lo contenga, checkout en ${sha.slice(0, 12)}` });
    failures.push(`el checkout local de ${p.submodule} está en ${sha.slice(0, 12)} y no contiene el pin ${p.sha.slice(0, 12)}`);
  }
}

// 3. El CDN sirve el kit en los SHA pineados.
if (!noNetwork && pins.kit?.cdn) {
  for (const sha of pins.kit.cdnPins ?? []) {
    const url = pins.kit.cdn.replace('{sha}', sha) + '/core/is-base.min.css';
    let code = 0;
    try {
      const r = spawnSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '25', url], { encoding: 'utf8' });
      code = Number((r.stdout ?? '').trim());
    } catch {
      code = 0;
    }
    const ok = code === 200;
    results.push({ comprobacion: `cdn:${sha.slice(0, 12)}`, ok, detalle: `HTTP ${code || 'sin respuesta'}` });
    if (!ok) failures.push(`el CDN no sirve el kit en ${sha.slice(0, 12)} (HTTP ${code || 'sin respuesta'}): el repo Jeff-Aporta/is-webcomponents NO se borra`);
  }
} else if (noNetwork) {
  results.push({ comprobacion: 'cdn', ok: true, detalle: 'omitido (--no-network)' });
}

// 4. El CDN de la app de diagramas (también tiene un pin vivo: su repo NO se borra).
if (!noNetwork && pins.diagramas?.cdn) {
  for (const sha of pins.diagramas.cdnPins ?? []) {
    const url = pins.diagramas.cdn.replace('{sha}', sha);
    let code = 0;
    try {
      const r = spawnSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '25', url], { encoding: 'utf8' });
      code = Number((r.stdout ?? '').trim());
    } catch {
      code = 0;
    }
    const ok = code === 200;
    results.push({ comprobacion: `cdn-diagramas:${sha.slice(0, 12)}`, ok, detalle: `HTTP ${code || 'sin respuesta'}` });
    if (!ok) failures.push(`el CDN no sirve la app de diagramas en ${sha.slice(0, 12)} (HTTP ${code || 'sin respuesta'})`);
  }
}

// 5. Los repos-plugin (submódulos): en el SHA declarado, y el CDN sirve el registrador en el pin del registro.
for (const [nombre, p] of Object.entries(pins.plugins ?? {})) {
  const dir = join(ROOT, p.submodule);
  if (!existsSync(dir)) {
    results.push({ comprobacion: `plugin:${nombre}`, ok: false, detalle: `no está en el meta repo (${p.submodule})` });
    failures.push(`el plugin ${p.submodule} no está en el meta repo`);
    continue;
  }
  // El pin se mide contra el PUNTERO declarado (índice del meta repo): es lo que se publica.
  // El checkout local solo se compara cuando el submódulo está materializado; si no lo está,
  // `git log` dentro de la carpeta sube al repo padre y devuelve un SHA que no es del plugin.
  const puntero = declaredPointer(p.submodule);
  const hayCheckout = materialized(dir);
  const checkout = hayCheckout ? git(dir, 'log', '-1', '--format=%H').output.trim() : '';
  const sha = puntero || checkout;
  if (!sha) {
    results.push({ comprobacion: `pin-plugin:${nombre}`, ok: false, detalle: `no hay puntero declarado para ${p.submodule}` });
    failures.push(`${p.submodule} no tiene puntero declarado en el meta repo`);
    continue;
  }
  const okSha = sha === p.sha;
  const detalle = okSha
    ? `${sha.slice(0, 12)}${hayCheckout ? '' : ' (sin checkout local)'}`
    : `esperado ${p.sha.slice(0, 12)}, hay ${sha.slice(0, 12) || 'nada'}`;
  results.push({ comprobacion: `pin-plugin:${nombre}`, ok: okSha, detalle });
  if (!okSha) failures.push(`${p.submodule} está en ${sha.slice(0, 12)} y el pin declarado es ${p.sha.slice(0, 12)}`);
  if (hayCheckout && checkout && checkout !== p.sha && !hasPin(dir, p.sha, checkout)) {
    results.push({ comprobacion: `checkout-plugin:${nombre}`, ok: false, detalle: `esperado ${p.sha.slice(0, 12)} o un commit que lo contenga, checkout en ${checkout.slice(0, 12)}` });
    failures.push(`el checkout local de ${p.submodule} está en ${checkout.slice(0, 12)} y no contiene el pin ${p.sha.slice(0, 12)}`);
  } else if (hayCheckout && checkout && checkout !== p.sha) {
    results.push({ comprobacion: `checkout-plugin:${nombre}`, ok: true, detalle: `${checkout.slice(0, 12)} contiene el pin ${p.sha.slice(0, 12)} (hay trabajo por publicar)` });
  }
  if (!noNetwork && p.registered && p.cdn && p.registryPin) {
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
    results.push({ comprobacion: `cdn-plugin:${nombre}:${p.sha.slice(0, 12)}`, ok, detalle: `HTTP ${code || 'sin respuesta'}` });
    if (!ok) failures.push(`el CDN no sirve el plugin ${nombre} en ${p.sha.slice(0, 12)} (HTTP ${code || 'sin respuesta'}): su repo NO se borra`);
  }
}

// 6. Los tipos viven en UN solo `schemas.ts` por categoría: ni carpetas `schemas/` ni `*.schemas.ts`.
const versioned = git(ROOT, 'ls-files').output.split('\n').filter(Boolean);
const schemaFolders = new Set();
const looseSchemas = [];
for (const fichero of versioned) {
  if (fichero.startsWith('base/')) continue;
  const partes = fichero.split('/');
  const pos = partes.indexOf('schemas');
  if (pos >= 0) schemaFolders.add(partes.slice(0, pos + 1).join('/'));
  if (partes[partes.length - 1].endsWith('.schemas.ts')) looseSchemas.push(fichero);
}
const schemasOk = schemaFolders.size === 0 && looseSchemas.length === 0;
results.push({
  comprobacion: 'schemas',
  ok: schemasOk,
  detalle: schemasOk ? 'un solo schemas.ts por categoría' : `${schemaFolders.size} carpeta(s) schemas/ y ${looseSchemas.length} fichero(s) *.schemas.ts`,
});
if (!schemasOk) {
  failures.push(`hay carpetas schemas/ (${[...schemaFolders].join(', ')}) o ficheros *.schemas.ts (${looseSchemas.join(', ')}): los tipos van en un solo schemas.ts por categoría`);
}

const ok = failures.length === 0;
const output = { ok, total: results.length, failures, results };
if (json) console.log(JSON.stringify(output, null, 2));
else {
  for (const r of results) console.log(`${r.ok ? 'OK  ' : 'FALLA'} ${r.comprobacion}: ${r.detalle}`);
  console.log(ok ? 'ESTRUCTURA OK: las bases en su pin (kit y plugins como submódulos, diagramas como subtree) y el CDN sirviendo los pines' : `ESTRUCTURA ROTO (${failures.length}):\n  - ${failures.join('\n  - ')}`);
}
process.exit(ok ? 0 : 1);

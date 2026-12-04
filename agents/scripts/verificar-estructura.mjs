#!/usr/bin/env node
// verificar-estructura.mjs — comprueba el QUÉ del meta repo ISWC.
//
// QUÉ comprueba (no el CÓMO):
//   1. Los dos repos base están clonados (con su historial) como submódulos.
//   2. Cada submódulo está en el SHA declarado en base/PINES.json.
//   3. El CDN sigue sirviendo el kit en cada SHA pineado (200). Si esto falla, el kit
//      se ha borrado o el pin no existe: hay que actuar, no avisar.
//
// Uso: node agents/scripts/verificar-estructura.mjs [--json] [--sin-red]
// Códigos: 0 ok · 1 fallo (algo no cumple) · 2 datos inválidos (no se puede ni comprobar).

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const json = flag('--json');
const sinRed = flag('--sin-red');

const RAIZ = join(dirname(new URL(import.meta.url).pathname), '..', '..');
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

// 1 y 2. Submódulos clonados y en el SHA declarado.
for (const [nombre, p] of Object.entries({ kit: pines.kit, diagramas: pines.diagramas })) {
  if (!p?.submodulo) continue;
  const dir = join(RAIZ, p.submodulo);
  if (!existsSync(dir)) {
    resultados.push({ comprobacion: `submodulo:${nombre}`, ok: false, detalle: `no está clonado (${p.submodulo})` });
    fallos.push(`el submódulo ${p.submodulo} no está clonado`);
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
  const okSha = sha === p.sha;
  resultados.push({ comprobacion: `pin:${nombre}`, ok: okSha, detalle: okSha ? sha.slice(0, 12) : `esperado ${p.sha.slice(0, 12)}, hay ${sha.slice(0, 12)}` });
  if (!okSha) fallos.push(`${p.submodulo} está en ${sha.slice(0, 12)} y el pin declarado es ${p.sha.slice(0, 12)}`);
}

// 3. El CDN sirve el kit en los SHA pineados.
if (!sinRed && pines.kit?.cdn) {
  for (const sha of pines.kit.pinesCdn ?? []) {
    const url = pines.kit.cdn.replace('{sha}', sha) + '/core/is-base.min.css';
    let code = 0;
    try {
      const r = spawnSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '25', url], { encoding: 'utf8' });
      code = Number((r.stdout ?? '').trim());
    } catch { code = 0; }
    const ok = code === 200;
    resultados.push({ comprobacion: `cdn:${sha.slice(0, 12)}`, ok, detalle: `HTTP ${code || 'sin respuesta'}` });
    if (!ok) fallos.push(`el CDN no sirve el kit en ${sha.slice(0, 12)} (HTTP ${code || 'sin respuesta'}): el repo Jeff-Aporta/is-webcomponents NO se borra`);
  }
} else if (sinRed) {
  resultados.push({ comprobacion: 'cdn', ok: true, detalle: 'omitido (--sin-red)' });
}

const ok = fallos.length === 0;
const salida = { ok, total: resultados.length, fallos, resultados };
if (json) console.log(JSON.stringify(salida, null, 2));
else {
  for (const r of resultados) console.log(`${r.ok ? 'OK  ' : 'FALLA'} ${r.comprobacion}: ${r.detalle}`);
  console.log(ok ? 'ESTRUCTURA OK: submódulos en su pin y el CDN sirviendo el kit' : `ESTRUCTURA ROTO (${fallos.length}):\n  - ${fallos.join('\n  - ')}`);
}
process.exit(ok ? 0 : 1);

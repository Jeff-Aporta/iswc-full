#!/usr/bin/env node
// @contexto INDICE.md · agents/runbooks/README.md
// crossings.mjs — los CRUCES del núcleo: qué archivos del núcleo importan un dominio que se va a un plugin.
// (Protocolo 17, sección 2: el núcleo nunca importa un plugin; el cruce se pide por tag al loader.)
//
//   node crossings.mjs --base <iswc-base> [--dominios charts,data-viz,data,files,media]
//
// Salida: JSON { ok, dominios, cruces: [{archivo, dominio, import}], excepciones }.
// Códigos: 0 = no hay cruces (listo para el plugin) · 1 = quedan cruces · 2 = datos inválidos.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).join(' ').split(/\s*--/).filter(Boolean).map((s) => { const [k, ...v] = s.split(/\s+/); return [k, v.join(' ')]; }));
if (!args.base) {
  console.error('uso: crossings.mjs --base <iswc-base> [--dominios charts,data-viz,data,files,media]');
  process.exit(2);
}
const BASE = args.base.replace(/\\/g, '/');
const COMPONENTS = join(BASE, 'src', 'components');
if (!existsSync(COMPONENTS)) {
  console.error(JSON.stringify({ ok: false, error: `no existe ${COMPONENTS}` }));
  process.exit(2);
}
const DOMAINS = (args.dominios ?? 'charts,data-viz,data,files,media').split(',').map((s) => s.trim()).filter(Boolean);
/** Lo que se queda en el núcleo de `media`: el ícono. */
const STAY = ['media/icon'];
/** Archivos que se van ENTEROS a un plugin (con el dominio que usan): no son frontera del núcleo. */
const GO_WHOLE = ['overlays/pdf-viewer'];

const files = [];
const visit = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(dir, e.name);
    if (e.isDirectory()) visit(p);
    else if (p.endsWith('.ts')) files.push(p);
  }
};
visit(COMPONENTS);

const crossings = [];
const exceptions = [];
for (const abs of files) {
  const rel = relative(COMPONENTS, abs).split('\\').join('/');
  const dominioArchivo = rel.split('/')[0];
  if (DOMAINS.includes(dominioArchivo)) continue; // el dominio entero se va
  const txt = readFileSync(abs, 'utf8');
  for (const m of txt.matchAll(/@jeff-aporta\/iswc-base\/components\/([^'"\s]+)/g)) {
    const destino = m[1].replace(/\.js$/, '');
    const dominio = destino.split('/')[0];
    if (!DOMAINS.includes(dominio)) continue;
    if (STAY.some((s) => destino === s || destino.startsWith(`${s}/`))) { exceptions.push({ archivo: rel, import: destino, motivo: 'se queda en el núcleo' }); continue; }
    if (GO_WHOLE.some((s) => rel.startsWith(s))) { exceptions.push({ archivo: rel, import: destino, motivo: 'se va entero con su dominio' }); continue; }
    crossings.push({ archivo: rel, dominio, import: destino });
  }
}

console.log(JSON.stringify({ ok: crossings.length === 0, dominios: DOMAINS, crossings, exceptions }, null, 2));
process.exit(crossings.length ? 1 : 0);

#!/usr/bin/env node
// repath-links.mjs — re-ancla los enlaces de la capa de agentes consolidada a las rutas del repo maestro.
//
// QUÉ hace (y por qué): la capa de agentes de `iswc-full` se compone de la de `iswc-base` (el kit) y la de
// `iswc-diagrams`. Al copiarla, sus enlaces siguen apuntando a rutas del repo de origen:
//
//   transversales/iswc-full/base/is-webcomponents/agents/specs/cdn.md   -> agents/specs/cdn.md          (vive en la capa consolidada)
//   transversales/iswc-full/base/is-webcomponents/src/iswc.ts            -> base/is-webcomponents/src/iswc.ts   (vive en el submódulo)
//   ../../scripts/build/build-scss.mjs              -> base/iswc-diagrams/scripts/build/build-scss.mjs
//   agents/specs/cdn.md                                   -> agents/specs/cdn.md
//
// Este script hace ese remapeo de forma determinista y auditable. NO mueve ficheros ni reescribe el índice:
// de eso se encarga `migrar-agents.mjs` (el estándar de agentes).
//
// Uso:
//   node agents/scripts/ecosystem/repath-links.mjs --kit <ruta> --diagrams <ruta> [--apply] [--json]
//
// Códigos: 0 ok · 1 error · 2 datos inválidos.

import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';

const args = process.argv.slice(2);
const value = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const flag = (n) => args.includes(n);
const kit = value('--kit');
const diagrams = value('--diagrams');
const apply = flag('--apply');
const json = flag('--json');

if (!kit || !diagrams) {
  console.error('FALTAN --kit y/o --diagrams (rutas de los repos de origen)');
  process.exit(2);
}
for (const r of [kit, diagrams]) {
  if (!existsSync(join(r, 'agents'))) { console.error(`NO EXISTE la capa de agentes en: ${r}`); process.exit(2); }
}

const REPO = join(dirname(new URL(import.meta.url).pathname), '..', '..', '..'); // agents/scripts/ecosystem/ -> repo
const ORIGINS = { kit, diagrams };

// Carpetas que NO se remapean: la skill `iswc-foundation` es un SUBPROYECTO (tiene su propio AGENTS.md)
// y sus rutas son las de la app que crea, no las de este repo. También se salta `templates/`, que son
// semillas de una app nueva.
const EXEMPT = [
  'agents/skills/iswc-foundation/',
];

// Segmentos iniciales que son rutas del PRODUCTO del repo de origen (viven en el submódulo).
const PRODUCT = new Set([
  'src', 'assets', 'dist', 'docs', 'tests', 'view', 'labs', 'demos', 'vendor', 'deploy', 'config', 'infra',
  'plugin', 'public', 'packages', 'specs-plantilla', '.audit', '.github', '.cache', '.shots', '.tmp',
  '.tmp-scss', '.nojekyll', '.agents.json', '.dsh-agentes.json', '.gitignore', 'index.html', 'deno.json',
  'deno.lock', 'package.json', 'manifest.js', 'PIN', 'robots.txt', 'tsconfig.json', 'dev-token.example.json',
]);

const AGENT_FOLDERS = new Set(['specs', 'skills', 'runbooks', 'herramientas']);

const list = (d, o = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) list(p, o);
    else o.push(p);
  }
  return o;
};

const normalize = (p) => p.split('\\').join('/');

/** ¿De qué repo de origen viene este fichero de la capa consolidada? */
function originOf(rel) {
  // `rel` es la ruta dentro del repo maestro (agents/...); dentro del repo de origen es agents/<resto>.
  const dentro = rel.replace(/^agents\//, '');
  // La filosofía de cada repo se copia a agents/filosofia/<repo>/<fichero>: viene de la RAÍZ del repo de origen.
  const filosofia = rel.match(/^agents\/filosofia\/(iswc-base|iswc-diagrams)\/(.+)$/);
  if (filosofia) {
    const origen = filosofia[1] === 'iswc-base' ? 'kit' : 'diagrams';
    const ruta = filosofia[2];
    return existsSync(join(ORIGINS[origen], ruta)) ? { origen, ruta } : null;
  }
  const candidatos = Object.entries(ORIGINS).filter(([, r]) => existsSync(join(r, 'agents', dentro)));
  if (!candidatos.length) return null;
  const contenido = readFileSync(join(REPO, rel), 'utf8');
  const iguales = candidatos.filter(([, r]) => {
    try { return readFileSync(join(r, 'agents', dentro), 'utf8') === contenido; } catch { return false; }
  });
  if (iguales.length === 1) return { origen: iguales[0][0], ruta: join('agents', dentro) };
  if (iguales.length > 1) return { origen: 'kit', ruta: join('agents', dentro) }; // idéntico en los dos
  // Difiere de los dos: es un fichero unificado o ya reescrito a mano → no se toca.
  if (candidatos.length > 1) return null;
  return { origen: candidatos[0][0], ruta: join('agents', dentro) };
}

/** Resuelve un enlace relativo contra la ruta del fichero en su repo de origen. */
function resolve(repoOrigen, rutaEnOrigen, destino) {
  if (destino.startsWith('/')) return null; // ruta absoluta del filesystem: no se toca
  const base = dirname(join(repoOrigen, rutaEnOrigen));
  const p = join(base, destino);
  const r = relative(repoOrigen, p);
  if (r.startsWith('..')) return null; // sale del repo: no se toca
  return normalize(r);
}

const baseOf = (origen) => (origen === 'kit' ? 'is-webcomponents' : 'iswc-diagrams');

/** ¿Existe la ruta candidata en el repo maestro? (con o sin extensión .md) */
function pathExists(p) {
  if (existsSync(join(REPO, p))) return true;
  if (!/\.[a-z0-9]+$/i.test(p) && existsSync(join(REPO, p + '.md'))) return true;
  return false;
}

/** Devuelve la ruta nueva de un destino, o null si no hay que tocarlo. */
function remap(origen, rutaEnOrigen, destino) {
  if (!destino || /^[a-z]+:/i.test(destino) || destino.startsWith('#') || destino.startsWith('//')) return null;
  const partes = destino.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
  const limpia = partes[1];
  const cola = (partes[2] ?? '') + (partes[3] ?? '');
  if (!limpia) return null;

  let nueva = null;
  // 1) Ruta absoluta del repo de origen: transversales/<repo>/...
  const m = limpia.match(/^transversales\/([^/]+)\/(.*)$/);
  if (m) {
    const [, repo, rest] = m;
    const base = repo === 'iswc-base' ? 'is-webcomponents' : repo;
    nueva = rest.startsWith('agents/') ? rest : `base/${base}/${rest}`;
  } else if (limpia.startsWith('agents/')) {
    // 2) Ya es una ruta de la capa consolidada: se respeta.
    nueva = limpia;
  } else if (limpia.startsWith('../') || limpia.startsWith('./')) {
    // 3) Relativa al fichero: se resuelve contra el repo de origen y se remapea.
    const res = resolve(ORIGINS[origen], rutaEnOrigen, limpia);
    if (res === null) return null;
    nueva = res.startsWith('agents/') ? res : `base/${baseOf(origen)}/${res}`;
  } else {
    const primero = limpia.split('/')[0];
    if (AGENT_FOLDERS.has(primero)) {
      // 4) Carpeta de la capa de agentes: vive en agents/ (si existe allí).
      nueva = pathExists(`agents/${limpia}`) ? `agents/${limpia}` : null;
    } else if (PRODUCT.has(primero)) {
      // 5) Ruta del producto: vive en el submódulo del repo de origen.
      nueva = pathExists(`base/${baseOf(origen)}/${limpia}`) ? `base/${baseOf(origen)}/${limpia}` : null;
    } else {
      return null; // enlace hermano dentro de la misma carpeta: sigue siendo válido
    }
  }
  if (!nueva || nueva === limpia) return null;
  // La ruta nueva tiene que existir de verdad: si no, el enlace apuntaba a otra cosa y se deja como estaba.
  if (!pathExists(nueva)) return null;
  return nueva + cola;
}

// --- Aplicación sobre el texto ---
const RE_MD = /\]\(([^)\s]+)(\s+"[^"]*")?\)/g;
const RE_WIKI = /\[\[([^\]|]+)(\|[^\]]*)?\]\]/g;
const RE_TICK = /`([^`\s]+\/[^`\s]*)`/g;

function processText(texto, origen, rutaEnOrigen) {
  const cambios = [];
  let salida = texto;

  const cambia = (m, pre, destino, sufijo) => {
    const nueva = remap(origen, rutaEnOrigen, destino);
    if (!nueva) return m;
    cambios.push({ de: destino, a: nueva });
    return `${pre}${nueva}${sufijo}`;
  };

  salida = salida.replace(RE_MD, (m, destino, extra = '') => cambia(m, '](', destino, `${extra})`));
  salida = salida.replace(RE_WIKI, (m, destino, alias = '') => {
    const nueva = remap(origen, rutaEnOrigen, destino);
    if (!nueva) return m;
    cambios.push({ de: destino, a: nueva });
    return `[[${nueva}${alias}]]`;
  });
  salida = salida.replace(RE_TICK, (m, destino) => {
    // Solo rutas con extensión de fichero o carpeta con barra final: no se toca la prosa.
    if (!/[\w.\-]+\/[\w./\-]*$/.test(destino)) return m;
    const nueva = remap(origen, rutaEnOrigen, destino);
    if (!nueva) return m;
    cambios.push({ de: destino, a: nueva });
    return `\`${nueva}\``;
  });

  return { salida, cambios };
}

// --- Recorrido ---
const agentsRoot = join(REPO, 'agents');
const files = list(agentsRoot).filter((f) => f.endsWith('.md'));
const report = [];
let touched = 0;

for (const f of files) {
  const rel = normalize(relative(REPO, f));
  if (EXEMPT.some((e) => rel.startsWith(e))) continue;
  const det = originOf(rel);
  if (!det) continue; // fichero nuevo (unificado, stub): se escribe a mano
  const texto = readFileSync(f, 'utf8');
  const { salida, cambios } = processText(texto, det.origen, det.ruta);
  if (!cambios.length) continue;
  touched++;
  report.push({ fichero: rel, origen: det.origen, cambios: cambios.length, detalle: cambios.slice(0, 6) });
  if (apply) writeFileSync(f, salida);
}

const summary = { modo: apply ? 'aplicar' : 'dry-run', files: report.length, touched, detalle: report };
if (json) { console.log(JSON.stringify(summary, null, 2)); process.exit(0); }
console.log(`${apply ? 'APLICADO' : 'DRY-RUN'}  ${REPO}`);
console.log(`Ficheros con enlaces re-anclados: ${report.length}`);
for (const i of report.slice(0, 60)) {
  console.log(`  ${i.fichero} (${i.origen}): ${i.cambios} cambios — p. ej. ${i.detalle[0].de} → ${i.detalle[0].a}`);
}
if (report.length > 60) console.log(`  … y ${report.length - 60} ficheros más`);

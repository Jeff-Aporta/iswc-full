// @contexto INDICE.md · agents/scripts/README.md
/**
 * repinnar.mjs — deja los pines del kit al día en el código vivo (sin reescribir la historia).
 *
 *   node agents/scripts/repinnar.mjs --raiz D:/VPS/transversales [--aplicar]
 *
 * Qué hace: sustituye los SHA viejos del núcleo y de los plugins por los publicados (arranque-pins.json)
 * en los ficheros de código y de página (.ts .js .mjs .html .json .scss .css).
 *
 * Qué NO toca: los historiales (versionados/, briefs/), los artefactos de medición (medir-*.json),
 * las carpetas publicadas (dist/) y los SHA de mentira de las pruebas (aaaaaaaa).
 *
 * Código de salida: 0 si no queda ningún pin viejo; 1 si queda alguno.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i === -1 ? d : (args[i + 1] ?? d); };
const flag = (n) => args.includes('--' + n);
const PINS = JSON.parse(readFileSync(resolve(HERE, 'arranque-pins.json'), 'utf8'));
const RAIZ = resolve(arg('raiz', process.cwd()));
const APLICAR = flag('aplicar');

const IGNORAR = new Set(['node_modules', 'dist', 'build', '.git', 'vendor', '.deno', 'coverage', '.tmp', 'out', 'versionados', 'entregables']);
const EXT = /\.(ts|js|mjs|html|json|md|scss|css)$/;
const SALTAR = /(^|\/)(versionados|briefs)\//;
const NO_PINES = new Set(['aaaaaaaa']);
/** La base del vendor del nucleo: el registro de plugins y sus imports de dev son lo que el nucleo vendoriza. Cambian al re-vendorizar el nucleo, no con un re-pin. */
const BASE_VENDOR = ['base/is-webcomponents/agents/scripts/plugins.json', 'base/is-webcomponents/deno.json'];
/** El repo dueno de un fichero: un kit que se apunta a si mismo por CDN no se re-pinea (seria un bucle). */
const duenoDe = (rel) => (rel.match(/(is-webcomponents|iswc-ui-kit|iswc-data-kit|iswc-docs-kit)\//) ?? [])[1] ?? '';
/** La constante que guarda el pin de cada repo (forma "ISWC_UI_SHA = '...'"). */
const CONST_POR_REPO = {
  'is-webcomponents': 'ISWC_SHA',
  'iswc-ui-kit': 'ISWC_UI_SHA',
  'iswc-data-kit': 'ISWC_DATA_SHA',
  'iswc-docs-kit': 'ISWC_DOCS_SHA',
};

/** Los pines publicados: repo -> SHA. */
export function pinesPublicados() {
  const out = new Map([['is-webcomponents', PINS.nucleo]]);
  for (const [repo, info] of Object.entries(PINS.kits ?? {})) out.set(repo, info.sha);
  return out;
}

/** Recorre el árbol y devuelve los ficheros con pines viejos. */
export function recorrer(dir, acc = []) {
  let entradas = [];
  try { entradas = readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of entradas) {
    if (e.name.startsWith('.')) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!IGNORAR.has(e.name) && !/wt-/.test(e.name)) recorrer(p, acc); continue; }
    if (!EXT.test(e.name)) continue;
    const rel = relative(RAIZ, p).replaceAll('\\', '/');
    if (SALTAR.test(rel)) continue;
    if (/medir-.*\.json$/.test(rel)) continue;
    acc.push(p);
  }
  return acc;
}

/** Sustituye los pines viejos de un texto. Devuelve { texto, cambios }. */
export function repinnar(texto, dueno = '') {
  const cambios = [];
  // Las lineas que apuntan a historiales (resultados de una medicion, snapshots) NO se re-pinean:
  // Alli el SHA es el que se midio, no el que hay que usar hoy.
  const lineas = texto.split(/\r?\n/);
  const protegido = (l) => /(resultados|versionados|briefs|historia)\//i.test(l);
  const esProtegida = lineas.map(protegido);
  // 1) La linea suelta: la forma de URL y la forma constante.
  const usaNucleo = texto.includes('is-webcomponents');
  let t = lineas.map((l, i) => (esProtegida[i] ? l : pinearLinea(l, cambios, dueno, usaNucleo))).join('\n');
  // 2) El bloque declarativo: la forma {"repo":"...","sha":"..."} puede ocupar varias lineas.
  t = pinearDeclarativo(t, cambios, dueno, esProtegida);
  return { texto: t, cambios };
}

/** Re-pinea la forma declarativa, que puede ocupar varias lineas. */
function pinearDeclarativo(texto, cambios, dueno, esProtegida) {
  let t = texto;
  for (const [repo, sha] of pinesPublicados()) {
    if (repo === dueno) continue;
    const re = new RegExp('("repo"\\s*:\\s*"(?:[^"\\n]*\\/)?' + repo + '"\\s*,\\s*"sha"\\s*:\\s*")([0-9a-f]{40})(")', 'g');
    t = t.replace(re, (todo, a, v, c, pos) => {
      if (v === sha || [...NO_PINES].some((d) => v.startsWith(d))) return todo;
      const linea = t.slice(0, pos).split(/\r?\n/).length - 1;
      if (esProtegida[linea]) return todo;
      cambios.push(repo + '@' + v.slice(0, 8) + ' -> ' + sha.slice(0, 8) + ' (declarativo)');
      return a + sha + c;
    });
  }
  return t;
}

/** Re-pinea una linea suelta. Devuelve la linea ya pineada. */
function pinearLinea(linea, cambios, dueno = '', usaNucleo = false) {
  let t = linea;
  for (const [repo, sha] of pinesPublicados()) {
    if (repo === dueno) continue;
    // 1) la forma de URL: repo@<sha40>
    const re = new RegExp(repo + '@([0-9a-f]{40})', 'g');
    t = t.replace(re, (todo, viejo) => {
      if (viejo === sha || [...NO_PINES].some((d) => viejo.startsWith(d))) return todo;
      cambios.push(repo + '@' + viejo.slice(0, 8) + ' -> ' + sha.slice(0, 8));
      return repo + '@' + sha;
    });
    // 2b) la forma del pin de una app: const PIN_KIT = '<sha40>' (el repo lo dice el propio fichero)
    if (usaNucleo) {
      const rePin = new RegExp('((?:PIN_KIT|PIN_ISWC|PIN_CORE|ISWC_PIN)\\s*=\\s*)(["\'`])([0-9a-f]{40})\\2', 'g');
      t = t.replace(rePin, (todo, sep, q, v) => {
        const sha = pinesPublicados().get('is-webcomponents');
        if (v === sha || [...NO_PINES].some((d) => v.startsWith(d))) return todo;
        cambios.push('is-webcomponents@' + v.slice(0, 8) + ' -> ' + sha.slice(0, 8) + ' (pin de la app)');
        return sep + q + sha + q;
      });
    }
    // 2) la forma constante: ISWC_SHA = '<sha40>' (el nombre del repo en mayusculas)
    const nombre = CONST_POR_REPO[repo];
    if (nombre) {
      const reConst = new RegExp('(' + nombre + '\\s*=\\s*["\'`])([0-9a-f]{40})(["\'`])', 'g');
      t = t.replace(reConst, (todo, a, v, c) => {
        if (v === sha || [...NO_PINES].some((d) => v.startsWith(d))) return todo;
        cambios.push(repo + '@' + v.slice(0, 8) + ' -> ' + sha.slice(0, 8) + ' (constante)');
        return a + sha + c;
      });
    }
  }
  return t;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pineados = [];
  for (const f of recorrer(RAIZ)) {
    const rel = relative(RAIZ, f).replaceAll('\\', '/');
    if (BASE_VENDOR.some((b) => rel.endsWith(b))) continue;
    const texto = readFileSync(f, 'utf8');
    const { texto: nuevo, cambios } = repinnar(texto, duenoDe(rel));
    if (!cambios.length) continue;
    pineados.push({ fichero: relative(RAIZ, f).replaceAll('\\', '/'), cambios: [...new Set(cambios)] });
    if (APLICAR) writeFileSync(f, nuevo, 'utf8');
  }
  for (const p of pineados) console.error(p.fichero + '  ' + p.cambios.join(' · '));
  console.error('---');
  console.error('ficheros con pines viejos: ' + pineados.length + (APLICAR ? ' (escritos)' : ' (simulacion)'));
  process.exit(pineados.length ? 1 : 0);
}

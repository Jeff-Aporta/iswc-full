// @contexto INDICE.md · agents/scripts/README.md
/**
 * auditar-arranque.mjs — auditor (y migrador) del ARRANQUE MÍNIMO del kit ISWC.
 *
 * El estándar (forma DER): la página NO carga componentes a mano. Declara los plugins que
 * necesita y arranca por el loader:
 *
 *   CDN    <script type="application/json" data-iswc-plugin>[{usuario,repo,sha,tipo:componentes,tags}]</script>
 *          <script type="module">
 *          const { iswcLoader: L } = await import('…/is-webcomponents@<sha>/dist/cdn/core/loader.min.mjs');
 *          await Promise.all([L.loadPageStyles(['iswc-palettes-default']), L.cargarDeclarativos()]);
 *          await L.observar();
 *          </script>
 *
 *   LOCAL  <script type="module">
 *          const { iswcLoader: L } = await import('./dist/cdn/core/loader.min.mjs');
 *          await Promise.all([L.loadPageStyles([...]), L.load(...tagsArranque())]);
 *          await L.observar();   // NO load(...KIT_TAGS): eso baja el kit entero
 *          </script>
 *
 * INCUMPLIMIENTOS (uno o varios por página):
 *   carga-manual      L.load('iswc-x') o imports estáticos de componentes: baja tags que nadie usa.
 *   estilos-sueltos   <link> a is-base.min.css / palettes.min.css: el loader los pone solo.
 *   sin-observador    la página no carga los tags que aparecen después del arranque.
 *   sin-declarativo   el plugin no está declarado: sus tags no llegan.
 *   pin-viejo         el loader apunta a un SHA que ya no es el publicado.
 *   kit-entero        L.load(...KIT_TAGS): baja los ~180 tags del kit en cada arranque.
 *
 * Uso:
 *   node agents/scripts/auditar-arranque.mjs --raiz D:/VPS/transversales
 *   node agents/scripts/auditar-arranque.mjs --raiz <dir> --json
 *   node agents/scripts/auditar-arranque.mjs --raiz <dir> --aplicar    (reescribe las páginas CDN)
 *
 * Salida: informe por repo en stderr; con --json, el detalle crudo en stdout.
 * Código de salida: 1 si queda alguna página fuera del estándar.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i === -1 ? d : (args[i + 1] ?? d); };
const flag = (n) => args.includes('--' + n);

const RAIZ = resolve(arg('raiz', process.cwd()));
const APLICAR = flag('aplicar');
const COMO_JSON = flag('json');
const AYUDA = [
  'auditar-arranque.mjs — auditor del ARRANQUE MÍNIMO del kit ISWC.',
  '',
  'Uso:',
  '  node agents/scripts/auditar-arranque.mjs --raiz <dir> [--json] [--aplicar]',
  '',
  '  --raiz <dir>   raíz donde se buscan las páginas HTML (por defecto, el directorio actual).',
  '  --json         escribe el detalle crudo en stdout (el informe por repo va a stderr).',
  '  --aplicar      reescribe las páginas CDN al estándar (solo las migrables).',
  '  --ayuda        esta ayuda.',
  '',
  'Salida: informe por repo en stderr; con --json el detalle crudo en stdout.',
  'Código de salida: 0 si todo cumple; 1 si queda alguna página fuera del estándar; 2 si los datos no son válidos.',
].join('\n');
if (flag('ayuda')) { console.log(AYUDA); process.exit(0); }
const PINS = JSON.parse(readFileSync(resolve(HERE, arg('pins', 'arranque-pins.json')), 'utf8'));

const IGNORAR = new Set([
  'node_modules', 'dist', 'build', '.git', 'vendor', '.deno', 'coverage', '.tmp', 'out',
  '.next', 'entregables', '.cache', 'target', 'bin', 'obj',
]);

/** Catálogo de tags del kit: núcleo (fijo) + los de cada plugin (del manifiesto local si existe). */
const CATALOGO = new Map();
for (const t of PINS.nucleoTags ?? []) CATALOGO.set(t, 'nucleo');
for (const [repo, info] of Object.entries(PINS.kits ?? {})) {
  for (const ruta of info.manifiestos ?? []) {
    if (!existsSync(ruta)) continue;
    try {
      const manifiesto = JSON.parse(readFileSync(ruta, 'utf8'));
      for (const tag of Object.keys(manifiesto.tags ?? {})) if (!CATALOGO.has(tag)) CATALOGO.set(tag, repo);
    } catch {
      /* manifiesto roto: se ignora */
    }
  }
}

/** Token con guion del HTML (elemento, atributo o cadena). El catálogo filtra los del kit. */
const RE_TOKEN = /[a-z][a-z0-9]*(?:-[a-z0-9]+)+/g;

function tagsUsados(texto) {
  const vistos = new Set();
  for (const m of texto.matchAll(RE_TOKEN)) if (CATALOGO.has(m[0])) vistos.add(m[0]);
  return [...vistos].sort();
}

/** Plugins que la página necesita (por los tags que usa). */
function pluginsDe(tags) {
  const out = new Map();
  for (const t of tags) {
    const repo = CATALOGO.get(t);
    if (!repo || repo === 'nucleo') continue;
    if (!out.has(repo)) out.set(repo, []);
    out.get(repo).push(t);
  }
  return out;
}

/** ¿Hay un <link rel=stylesheet> (no preload, no dentro de noscript) a ese archivo? */
export function tieneLinkEstilo(texto, archivo) {
  return texto.split('\n').some((l) => l.includes(archivo) && /<link\b/i.test(l) && !/rel=["']preload["']/i.test(l) && !/noscript/i.test(l));
}

/** Cómo arranca la página. */
function clasificar(texto) {
  const info = {
    declarativo: /data-iswc-plugin/.test(texto),
    observador: /\.observar\s*\(\s*\)/.test(texto),
    declarativos: /cargarDeclarativos\s*\(/.test(texto),
    estilosPagina: /loadPageStyles\s*\(/.test(texto),
    // Carga manual = pedir tags a mano (L.load('iswc-x')). Una lista de tags del kit NO lo es.
    cargaManualTags: [...texto.matchAll(/\b(?:L|iswcLoader|loader)\.(?:load|ensure)\s*\(([^)]*)\)/g)]
      .flatMap((m) => [...m[1].matchAll(/['"\x60]([a-z][a-z0-9-]+)['"\x60]/g)].map((x) => x[1])),
    // Kit entero = cargar TODAS las vistas; una vista concreta no lo es.
    kitEntero: /Object\.values\s*\(\s*VIEW_TAGS\s*\)/.test(texto),
    importsComponentes: /^[ \t]*import\s+['"][^'"\n]*\.min\.mjs['"]/m.test(texto),
    linkBase: tieneLinkEstilo(texto, 'is-base.min.css'),
    linkPalettes: tieneLinkEstilo(texto, 'palettes.min.css'),
    importmap: /type\s*=\s*["']importmap["']/.test(texto),
    preloads: (texto.match(/rel\s*=\s*["']modulepreload["']/g) ?? []).length,
    sha: /is-webcomponents@([0-9a-f]{40})\/dist\/cdn\/core\/loader\.min\.mjs/.exec(texto)?.[1] ?? null,
    // El loader local es el dist del repo; el de CDN no cuenta.
    loaderLocal: [...texto.matchAll(/['"]([^'"\n]*dist\/cdn\/core\/loader\.min\.mjs)['"]/g)].some((m) => !/^https?:/.test(m[1])),
    // La pagina que carga su propio dist es de forma LOCAL aunque el loader venga del CDN.
    distLocal: [...texto.matchAll(/['"]([^'"\n]*dist\/cdn\/[^'"\n]*)['"]/g)].some((m) => !/^https?:/.test(m[1])),
    precarga: /iswc:precarga/.test(texto),
    // Usa el loader de verdad: nombra el identificador `iswcLoader` (no basta con un <script src=...loader.min.mjs>).
    usaLoader: /\biswcLoader\b/.test(texto),
    boot: /dist\/cdn\/boot\.js/.test(texto),
    // El arranque puede vivir en el bundle de la app (dist/app.js): entonces la pagina no lo repite
    // y hay que mirar dentro del bundle para juzgarla.
    srcBundle: (texto.match(/<script[^>]*type\s*=\s*["']module["'][^>]*src\s*=\s*["'](?!https?:)([^"']*dist\/[^"']*)["']/) ?? [])[1] ?? null,
  };
  if (info.declarativo && info.observador) info.forma = 'declarativa';
  else if (info.loaderLocal || info.precarga || info.boot || info.distLocal) info.forma = 'local-vendor';
  else if (info.sha) info.forma = 'cdn-manual';
  else if (info.declarativo) info.forma = 'declarativa-incompleta';
  else info.forma = 'sin-loader';
  return info;
}

/** El kit dueño de la página (por su ruta). */
function duenoDe(ruta) {
  const m = /(iswc-ui-kit|iswc-data-kit|iswc-docs-kit|is-webcomponents)\//.exec(ruta);
  return m ? m[1] : null;
}

/** Incumplimientos del estándar. */
function incumplimientos(info, tags, ruta = '', rutaAbs = '') {
  const fallos = [];
  // El arranque puede vivir en el bundle de la app (dist/app.js): se lee ese bundle y se cuenta.
  const bundle = bundleDe(info, rutaAbs);
  const plugins = pluginsDe(tags);
  // Una página que NO usa el loader (un demo suelto, una redirección) no tiene por qué observar ni
  // dejar los estilos al loader: enlazar el CSS base a mano es lo correcto ahí.
  const usaLoader = info.usaLoader === true;
  // Pedir a mano los tags de TU propio kit es normal (una vista carga su componente); pedir los de
  // OTRO plugin a mano es rehacer a mano lo que hace el bloque declarativo.
  const dueno = duenoDe(ruta);
  const externos = (info.cargaManualTags ?? []).filter((t) => {
    const o = CATALOGO.get(t);
    return o && o !== 'nucleo' && o !== dueno;
  });
  if (externos.length) fallos.push('carga-manual');
  if (info.importsComponentes) fallos.push('imports-componentes');
  if (usaLoader && (info.linkBase || info.linkPalettes)) fallos.push('estilos-sueltos');
  const conDeclarativos = info.declarativos || /cargarDeclarativos\s*\(/.test(bundle);
  const conObservador = info.observador || /\.observar\s*\(/.test(bundle);
  const arranqueEnBundle = info.srcBundle !== null && bundle !== '';
  if (info.forma === 'cdn-manual' && plugins.size && !info.declarativo && !arranqueEnBundle) fallos.push('sin-declarativo');
  if (info.forma === 'cdn-manual' && !conDeclarativos && !arranqueEnBundle) fallos.push('sin-cargar-declarativos');
  if (usaLoader && !conObservador) fallos.push('sin-observador');
  if (info.kitEntero) fallos.push('kit-entero');
  if (info.sha && info.sha !== PINS.nucleo) fallos.push('pin-viejo');
  return [...new Set(fallos)];
}

/** Recorre el árbol y devuelve las páginas HTML que usan el kit. */
export function recorrer(dir, acc = []) {
  let entradas = [];
  try {
    entradas = readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const e of entradas) {
    if (e.name.startsWith('.')) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (!IGNORAR.has(e.name)) recorrer(p, acc);
      continue;
    }
    if (!e.name.endsWith('.html')) continue;
    let texto = '';
    try {
      texto = readFileSync(p, 'utf8');
    } catch {
      continue;
    }
    if (!/iswc-|iswdt-|iswd-|iswu-|docs-[a-z]|iswcLoader|is-webcomponents@/.test(texto)) continue;
    acc.push({ ruta: p, texto });
  }
  return acc;
}

/** El bundle local que puede llevar el arranque (dist/app.js). '' si no hay o no se puede leer. */
function bundleDe(info, rutaAbs) {
  if (!info.srcBundle || !rutaAbs) return '';
  try {
    return readFileSync(resolve(dirname(rutaAbs), info.srcBundle), 'utf8');
  } catch {
    return '';
  }
}

/** Detalle por página. */
export function auditar(raiz = RAIZ) {
  const base = resolve(raiz);
  return recorrer(base).map(({ ruta, texto }) => {
   const info = clasificar(texto);
   const tags = tagsUsados(texto);
    if (!info.sha && !info.loaderLocal && !info.precarga && !info.boot && !info.declarativo && !tags.length) {
      info.forma = 'no-kit';
    }
   const rel = relative(base, ruta).replaceAll('\\', '/');
   return {
     ruta: rel,
     forma: info.forma,
      ambito: /(^|\/)base\/(iswc-|is-webcomponents)/.test(relative(base, ruta).replaceAll('\\', '/')) ? 'kit' : 'app',
      tags,
      plugins: [...pluginsDe(tags).entries()].map(([repo, ts]) => ({ repo, tags: ts })),
      fallos: incumplimientos(info, tags, rel, ruta),
      sha: info.sha,
      preloads: info.preloads,
      importmap: info.importmap,
    };
  });
}

/* ─────────────────────────── migración ─────────────────────────── */

const CDN_NUCLEO = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@' + PINS.nucleo + '/dist/cdn/core/loader.min.mjs';

/** El import estático del loader (con sus comentarios de encima): lo sustituye el arranque canónico. */
const RE_BLOQUE_LOADER = /(?:^[ \t]*\/\/[^\n]*\n)*[ \t]*import\s*\{[^}]*\}\s*from\s*['"][^'"]*loader\.min\.mjs['"];?[ \t]*\n/m;

/** Bloque declarativo con los plugins que la página usa. */
function bloqueDeclarativo(plugins) {
  const entradas = [...plugins.entries()].map(([repo, ts]) => {
    const info = PINS.kits[repo];
    return { usuario: info.usuario, repo, sha: info.sha, tipo: 'componentes', tags: ts };
  });
  if (!entradas.length) return '';
  return '  <script type="application/json" data-iswc-plugin>\n    ' +
    JSON.stringify(entradas, null, 2).split('\n').join('\n    ') + '\n  </script>\n\n';
}

/** Quita los <link rel=stylesheet> a los estilos que el loader inyecta solo (respeta preload y noscript). */
export function quitarEstilosSueltos(texto) {
  const lineas = texto.split('\n');
  let enNoscript = 0;
  const fuera = [];
  for (const l of lineas) {
    const abre = /<noscript\b/i.test(l);
    const cierra = /<\/noscript>/i.test(l);
    const dentro = enNoscript > 0 || (abre && cierra);
    if (!dentro && /<link\b[^>]*\b(is-base\.min\.css|palettes\.min\.css)/i.test(l) && !/rel=["']preload["']/i.test(l)) continue;
    if (abre && !cierra) enNoscript++;
    if (cierra && !abre) enNoscript = Math.max(0, enNoscript - 1);
    fuera.push(l);
  }
  return fuera.join('\n');
}

/** Quita imports estáticos de componentes y llamadas manuales a load/ensure. */
function quitarCargaManual(texto) {
  let t = texto.replace(/^[ \t]*import\s+['"][^'"\n]*\.min\.mjs['"];?\s*\n/gm, '');
  t = t.replace(/^[ \t]*(?:await\s+)?(?:L|iswcLoader|loader)\.load\s*\([^;]*?\);?\s*\n/gm, '');
  t = t.replace(/^[ \t]*(?:await\s+)?(?:L|iswcLoader|loader)\.ensure\s*\([^;]*?\);?\s*\n/gm, '');
  return t;
}

/** Arranque canónico (el bloque de tres líneas). */
const ARRANQUE = [
  "    // Arranque mínimo del kit: el loader (trae is-base.min.css y las paletas), los plugins declarados",
  "    // arriba y el autoloader, que define cada tag del kit o de sus plugins en cuanto aparece en la",
  "    // página. Sin listas de tags y sin cargas manuales: lo que se usa, se descarga; lo demás, no.",
  "    const { iswcLoader: L } = await import('" + CDN_NUCLEO + "');",
  "    await Promise.all([L.loadPageStyles(['iswc-palettes-default']), L.cargarDeclarativos()]);",
  "    await L.observar();",
].join('\n');

/** Reescribe una página CDN al arranque mínimo. Devuelve el texto nuevo o null si no aplica. */
export function migrar(ruta, texto, tags) {
  const info = clasificar(texto);
  if (info.forma !== 'cdn-manual') return null;
  const plugins = pluginsDe(tags);
  let t = quitarEstilosSueltos(texto);
  t = quitarCargaManual(t);
  // el loader, al sha publicado
  t = t.replace(/https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\/dist\/cdn\/core\/loader\.min\.mjs/g, CDN_NUCLEO);
  // el arranque canónico sustituye al import estático del loader (y a su comentario)
  if (!RE_BLOQUE_LOADER.test(t)) return null;
  t = t.replace(RE_BLOQUE_LOADER, () => ARRANQUE + '\n');
  // el bloque declarativo, antes del primer script de módulo
  const declarativo = bloqueDeclarativo(plugins);
  if (declarativo && !/data-iswc-plugin/.test(t)) {
    t = t.replace(/([ \t]*<script type="module">)/, declarativo + '$1');
  }
  return t;
}

/* ─────────────────────────── salida ─────────────────────────── */

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const detalle = auditar();
  if (APLICAR) {
    let aplicadas = 0;
    for (const d of detalle) {
      if (d.forma !== 'cdn-manual') continue;
      const ruta = join(RAIZ, d.ruta);
      const texto = readFileSync(ruta, 'utf8');
      const nuevo = migrar(ruta, texto, d.tags);
      if (!nuevo || nuevo === texto) continue;
      writeFileSync(ruta, nuevo, 'utf8');
      aplicadas++;
      console.error('migrada: ' + d.ruta);
    }
    console.error('paginas migradas: ' + aplicadas);
  }
  if (COMO_JSON) {
    console.log(JSON.stringify(detalle, null, 2));
  } else {
    const porRepo = new Map();
    for (const d of detalle) {
      const repo = d.ruta.split('/')[0] ?? '.';
      if (!porRepo.has(repo)) porRepo.set(repo, []);
      porRepo.get(repo).push(d);
    }
    for (const [repo, lista] of [...porRepo].sort()) {
      const formas = {};
      for (const d of lista) formas[d.forma] = (formas[d.forma] ?? 0) + 1;
      const rojos = lista.filter((d) => d.fallos.length).length;
      console.error(repo.padEnd(30) + String(lista.length).padStart(4) + ' paginas  ' + String(rojos).padStart(4) + ' fuera  ' + JSON.stringify(formas));
    }
    console.error('---');
    console.error('total ' + detalle.length + ' paginas con el kit; ' + detalle.filter((d) => d.fallos.length).length + ' fuera del estandar');
  }
  process.exit(detalle.some((d) => d.fallos.length) ? 1 : 0);
}

export { clasificar, tagsUsados, pluginsDe, incumplimientos, PINS, CATALOGO };

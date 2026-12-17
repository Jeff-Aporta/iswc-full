// @contexto INDICE.md · agents/scripts/README.md
/**
 * migrar-arranque.mjs — pasa una página al ARRANQUE MÍNIMO del kit ISWC.
 *
 * El estándar vive en agents/runbooks/arranque-minimo.md. Este script es el que lo aplica:
 * quita los <link> sueltos a las hojas base, quita la carga manual de tags sueltos,
 * asegura loadPageStyles + cargarDeclarativos + observar en el arranque, y (en las páginas
 * CDN) declara los plugins en vez de importarlos a mano.
 *
 * Uso:
 *   node agents/scripts/migrar-arranque.mjs --raiz <dir> [--aplicar] [--fichero <html>]
 *
 * Sin --aplicar (o con --fichero) muestra el diff por página y NO escribe nada.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';

import { clasificar, tagsUsados, pluginsDe, PINS, CATALOGO, quitarEstilosSueltos } from './auditar-arranque.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i === -1 ? d : (args[i + 1] ?? d); };
const flag = (n) => args.includes('--' + n);

const RAIZ = resolve(arg('raiz', process.cwd()));
const APLICAR = flag('aplicar');
const FICHERO = arg('fichero', null);
const AYUDA = [
  'migrar-arranque.mjs — pasa una página al ARRANQUE MÍNIMO del kit ISWC.',
  '',
  'Uso:',
  '  node agents/scripts/migrar-arranque.mjs --raiz <dir> [--aplicar]',
  '  node agents/scripts/migrar-arranque.mjs --fichero <html>',
  '',
  '  --raiz <dir>    raíz donde se buscan las páginas HTML (por defecto, el directorio actual).',
  '  --fichero <html>  una sola página; muestra el diff y NO escribe.',
  '  --aplicar       escribe los cambios en disco.',
  '  --ayuda         esta ayuda.',
  '',
  'Sin --aplicar (o con --fichero) muestra el diff por página y NO escribe nada.',
  'Código de salida: 0 si terminó; 2 si los datos no son válidos.',
].join('\n');
if (flag('ayuda')) { console.log(AYUDA); process.exit(0); }

const CDN_NUCLEO = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@' + PINS.nucleo + '/dist/cdn/core/loader.min.mjs';

/** Quita la carga manual de tags sueltos: L.load('iswc-x') y L.ensure('iswc-x'). */
export function quitarCargaManual(texto) {
  return texto
    .replace(/^[ \t]*await\s+(?:L|iswcLoader|loader)\.load\(\s*['"][^'"]+['"]\s*\);?\s*\n/gm, '')
    .replace(/^[ \t]*await\s+(?:L|iswcLoader|loader)\.ensure\(\s*['"][^'"]+['"]\s*\);?\s*\n/gm, '');
}

/** Primer índice de un 'await L.' en el bloque; -1 si no hay. */
function primerAwaitL(cuerpo) {
  const i = cuerpo.search(/await\s+(?:L|iswcLoader|loader)\./);
  return i;
}

const LINEA_ESTILOS = "await Promise.all([L.loadPageStyles(['iswc-palettes-default']), L.cargarDeclarativos()]);";
const LINEA_DECLARATIVOS = 'await L.cargarDeclarativos();';
const LINEA_OBSERVAR = 'await L.observar();';

/** La sangria de la linea donde empieza la coincidencia. */
function sangriaDe(cuerpo, indice) {
  const ini = cuerpo.lastIndexOf('\n', indice) + 1;
  const m = cuerpo.slice(ini, indice).match(/^[ \t]*/);
  return m ? m[0] : '';
}

/** La sangria de la ultima linea con contenido del bloque. */
function sangriaDeUltimaLinea(cuerpo) {
  const lineas = cuerpo.split('\n');
  for (let i = lineas.length - 1; i >= 0; i--) {
    if (lineas[i].trim()) {
      const m = lineas[i].match(/^[ \t]*/);
      return m ? m[0] : '';
    }
  }
  return '';
}

/** Inserta una sentencia justo ANTES de la primera coincidencia, heredando su sangria. */
function insertarAntes(cuerpo, re, sentencia) {
  const m = cuerpo.match(re);
  if (!m) return cuerpo;
  const ini = cuerpo.lastIndexOf('\n', m.index) + 1;
  const sangria = sangriaDe(cuerpo, m.index);
  return cuerpo.slice(0, ini) + sangria + sentencia + '\n' + cuerpo.slice(ini);
}

/** El indice justo despues de la sentencia que empieza en la coincidencia (fin de linea con ';'). */
function finDeSentencia(cuerpo, re) {
  const m = cuerpo.match(re);
  if (!m) return -1;
  const p = cuerpo.indexOf(';', m.index);
  if (p === -1) return -1;
  const fin = cuerpo.indexOf('\n', p);
  return fin === -1 ? cuerpo.length : fin + 1;
}

/** Asegura en cada arranque: estilos+declarativos, y el observador DESPUES de la carga. */
export function arrancarCanonico(texto) {
  return texto.replace(/<script type="module">([\s\S]*?)<\/script>/g, (m, cuerpo) => {
    if (!/iswcLoader|globalThis\.iswcLoader/.test(cuerpo)) return m;
    let c = cuerpo;
    const lineaEstilos = /palettes\.min\.css/.test(texto) ? LINEA_DECLARATIVOS : LINEA_ESTILOS;
    if (!/loadPageStyles/.test(c) && !/cargarDeclarativos/.test(c)) {
      c = insertarAntes(c, /await\s+(?:L|iswcLoader|loader)\./, lineaEstilos);
    } else if (!/loadPageStyles/.test(c)) {
      c = insertarAntes(c, /await\s+(?:L|iswcLoader|loader)\./, LINEA_ESTILOS);
    } else if (!/cargarDeclarativos/.test(c)) {
      c = c.replace(/loadPageStyles\(\s*(\[[^\]]*\])\s*\)/, (mm, arr) => 'loadPageStyles(' + arr + '), L.cargarDeclarativos()');
    }
    if (!/\.observar\s*\(/.test(c)) {
      const carga = /await\s+(?:L|iswcLoader|loader)\.(?:load|ensure)\s*\(/;
      const fin = finDeSentencia(c, carga);
      if (fin === -1) {
        const sangria = sangriaDeUltimaLinea(c);
        c = c.replace(/\s*$/, '\n') + sangria + LINEA_OBSERVAR + '\n';
      } else {
        const sangria = sangriaDe(c, c.search(carga));
        c = c.slice(0, fin) + sangria + LINEA_OBSERVAR + '\n' + c.slice(fin);
      }
    }
    return '<script type="module">' + c + '</script>';
  });
}

/** Bloque declarativo con los plugins que la página usa. */
export function bloqueDeclarativo(plugins) {
  const entradas = [...plugins.entries()].map(([repo, ts]) => {
    const info = PINS.kits[repo];
    return { usuario: info.usuario, repo, sha: info.sha, tipo: 'componentes', tags: ts };
  });
  if (!entradas.length) return '';
  return '  <script type="application/json" data-iswc-plugin>\n    ' +
    JSON.stringify(entradas, null, 2).split('\n').join('\n    ') + '\n  </script>\n\n';
}

/** El import estático del loader: lo sustituye el arranque canónico. */
const RE_BLOQUE_LOADER = /(?:^[ \t]*\/\/[^\n]*\n)*[ \t]*import\s*\{[^}]*\}\s*from\s*['"][^'"]*loader\.min\.mjs['"];?[ \t]*\n/m;

const ARRANQUE = [
  '    // Arranque mínimo del kit: el loader (trae is-base.min.css y las paletas), los plugins declarados',
  '    // arriba y el autoloader, que define cada tag del kit o de sus plugins en cuanto aparece en la',
  '    // página. Sin listas de tags y sin cargas manuales: lo que se usa, se descarga; lo demás, no.',
  "    const { iswcLoader: L } = await import('" + CDN_NUCLEO + "');",
  "    await Promise.all([L.loadPageStyles(['iswc-palettes-default']), L.cargarDeclarativos()]);",
  '    await L.observar();',
].join('\n');

/** Pasa una página al arranque mínimo. Devuelve el texto nuevo (o el mismo si no cambia). */
export function migrar(texto, ruta = '') {
  const info = clasificar(texto);
  let t = texto;
  t = quitarEstilosSueltos(t);
  if (info.forma === 'cdn-manual' && RE_BLOQUE_LOADER.test(t)) {
    const tags = tagsUsados(t);
    const plugins = pluginsDe(tags);
    t = t.replace(/https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\/dist\/cdn\/core\/loader\.min\.mjs/g, CDN_NUCLEO);
    t = t.replace(/^[ \t]*import\s+['"][^'"\n]*\.min\.mjs['"];?[ \t]*\n/gm, '');
    t = quitarCargaManual(t);
    if (RE_BLOQUE_LOADER.test(t)) t = t.replace(RE_BLOQUE_LOADER, () => ARRANQUE + '\n');
    const declarativo = bloqueDeclarativo(plugins);
    if (declarativo && !/data-iswc-plugin/.test(t)) {
      t = t.replace(/([ \t]*<script type="module">)/, declarativo + '$1');
    }
  } else {
    t = arrancarCanonico(t);
  }
  return t;
}

/* ─────────────────────────── CLI ─────────────────────────── */

function diff(antes, despues, ruta) {
  const a = antes.split('\n');
  const b = despues.split('\n');
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (a[i] !== undefined && !b.slice(j).includes(a[i])) { out.push('- ' + a[i]); i++; continue; }
    if (b[j] !== undefined) { out.push('+ ' + b[j]); j++; continue; }
    break;
  }
  return out.length ? ruta + '\n' + out.join('\n') : '';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rutas = [];
  if (FICHERO) {
    rutas.push(resolve(FICHERO));
  } else {
    const { recorrer } = await import('./auditar-arranque.mjs');
    for (const { ruta } of recorrer(RAIZ)) rutas.push(ruta);
  }
  let cambios = 0;
  for (const ruta of rutas) {
    const antes = readFileSync(ruta, 'utf8');
    if (!existsSync(ruta)) continue;
    const despues = migrar(antes, ruta);
    if (despues === antes) continue;
    cambios++;
    if (APLICAR) {
      writeFileSync(ruta, despues, 'utf8');
      console.error('migrada: ' + relative(RAIZ, ruta));
    } else {
      console.error(diff(antes, despues, relative(RAIZ, ruta)));
    }
  }
  console.error('paginas a migrar: ' + cambios + (APLICAR ? ' (escritas)' : ' (simulado)'));
  process.exit(0);
}

// declarar-plugins.mjs
// Declara en cada pagina los plugins de OTRO kit que usa (bloque data-iswc-plugin) y quita
// las peticiones a mano de esos tags: el observador y el bloque declarativo los resuelven.
//
// Uso: node agents/scripts/declarar-plugins.mjs --raiz <dir del kit o app> [--aplicar]
//
// Que resuelve:
//   1. Los tags que la pagina usa de verdad: los que aparecen como elemento, los que pide
//      a L.load(...) y los que viven en la lista que la pagina importa ('kit-tags').
//   2. De cada tag, quien lo dueño es (nucleo, ui-kit, data-kit, docs-kit).
//   3. El bloque declarativo con el pin ACTUAL de cada kit usado (arranque-pins.json).
//
// Por que importa: si la pagina NO declara el plugin, el loader lo resuelve por el CATALOGO
// del nucleo, que va una ronda por detras; ese kit viejo trae un nucleo viejo en su
// plugin.json y la pagina termina cargando DOS nucleos (y dos veces zod).
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';

const args = process.argv.slice(2);
const valor = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const aplicar = args.includes('--aplicar');
const raiz = valor('--raiz', '');
const transversal = valor('--transversal', 'D:/VPS/transversales/iswc-full');
if (!raiz) { console.error('uso: node declarar-plugins.mjs --raiz <dir> [--aplicar]'); process.exit(2); }

const pins = JSON.parse(readFileSync(join(transversal, 'agents/scripts/arranque-pins.json'), 'utf8'));

// Dueno de cada tag: el nucleo (deps.json) y cada kit (su plugin.json).
const dueno = new Map();
const poner = (repo, tags) => { for (const t of tags) if (!dueno.has(t)) dueno.set(t, repo); };
const deps = join(transversal, 'base/is-webcomponents/dist/cdn/deps.json');
if (existsSync(deps)) {
  const d = JSON.parse(readFileSync(deps, 'utf8'));
  poner('is-webcomponents', Object.keys(d.categorias ?? {}));
}
for (const repo of Object.keys(pins.kits ?? {})) {
  const m = join(transversal, 'base', repo, 'dist/cdn/plugin.json');
  if (!existsSync(m)) continue;
  const j = JSON.parse(readFileSync(m, 'utf8'));
  poner(repo, Object.keys(j.tags ?? {}));
}

/** Las listas de tags de un 'src/js/kit-tags.ts': 'export const NOMBRE = [...]' y 'VIEW_TAGS = { vista: [...] }'. */
const listasDe = (dir) => {
  const out = {};
  const f = join(dir, 'src/js/kit-tags.ts');
  if (!existsSync(f)) return out;
  const t = readFileSync(f, 'utf8');
  let i = 0;
  while (true) {
    const at = t.indexOf('export const ', i);
    if (at < 0) break;
    const eq = t.indexOf('=', at);
    if (eq < 0) break;
    const nombre = t.slice(at + 13, eq).trim();
    const abre = t.indexOf('[', eq);
    if (abre < 0) { i = eq + 1; continue; }
    const cierra = t.indexOf(']', abre);
    if (cierra < 0) break;
    const cuerpo = t.slice(abre + 1, cierra);
    const tags = cuerpo.split(',').map((x) => x.trim().replace(/^'|'$/g, '')).filter((x) => x.length > 1 && x.indexOf('-') > 0);
    if (nombre && !nombre.startsWith('VIEW_TAGS')) out[nombre] = tags;
    i = cierra + 1;
  }
  const atv = t.indexOf('VIEW_TAGS');
  if (atv >= 0) {
    const abre = t.indexOf('{', atv);
    const cierra = t.indexOf('};', abre);
    if (abre > 0 && cierra > abre) {
      const cuerpo = t.slice(abre + 1, cierra);
      let p = 0;
      while (true) {
        const dos = cuerpo.indexOf(':', p);
        if (dos < 0) break;
        const llave = cuerpo.slice(p, dos).match(/([A-Za-z0-9_]+)\s*$/);
        const ab = cuerpo.indexOf('[', dos);
        const ci = cuerpo.indexOf(']', ab);
        if (ab < 0 || ci < 0) break;
        const tags = cuerpo.slice(ab + 1, ci).split(',').map((x) => x.trim().replace(/^'|'$/g, '')).filter((x) => x.length > 1 && x.indexOf('-') > 0);
        if (llave) out['VIEW_TAGS.' + llave[1]] = tags;
        p = ci + 1;
      }
    }
  }
  return out;
};

/** Las listas de la app de la pagina: se buscan hacia arriba hasta la raiz del barrido. */
const listasDeLaPagina = (f) => {
  const out = {};
  let dir = dirname(f);
  const cadena = dir.split(/[\\/]/);
  while (cadena.length) {
    const suyas = listasDe(dir);
    for (const [k, v] of Object.entries(suyas)) if (!out[k]) out[k] = v;
    if (dir.replace(/[\\/]+$/, '').toLowerCase() === raiz.replace(/[\\/]+$/, '').toLowerCase()) break;
    dir = dirname(dir);
    if (dir === dirname(dir)) break;
  }
  return out;
};

// Tags que aparecen como elemento en el HTML.
const tagsDelHtml = (t) => {
  const out = new Set();
  let i = 0;
  while (true) {
    const at = t.indexOf('<is', i);
    if (at < 0) break;
    let fin = at + 3;
    while (fin < t.length && /[a-z0-9-]/.test(t[fin])) fin++;
    const tag = t.slice(at + 1, fin);
    if (tag.indexOf('-') > 0 && !t.slice(Math.max(0, at - 2), at).includes('!--')) out.add(tag);
    i = fin;
  }
  return [...out];
};

// Las listas que la pagina pide al loader ('L.load(...LISTA)' / 'L.ensure(...)').
const peticionesDe = (t) => {
  const out = [];
  let i = 0;
  while (true) {
    const cands = ['L.load(', 'L.ensure(', 'iswcLoader.load(', 'iswcLoader.ensure(']
      .map((p) => t.indexOf(p, i)).filter((x) => x >= 0);
    if (!cands.length) break;
    const pos = Math.min(...cands);
    const abre = t.indexOf('(', pos);
    let nivel = 1;
    let j = abre + 1;
    while (j < t.length && nivel > 0) {
      if (t[j] === '(') nivel++;
      else if (t[j] === ')') nivel--;
      j++;
    }
    out.push(t.slice(abre + 1, j - 1).trim());
    i = j;
  }
  return out;
};

const tagsDeUnaPeticion = (p, listas) => {
  const out = [];
  if (!p) return out;
  const limpio = p.replace(/\.\.\./g, '').trim();
  if (limpio.startsWith("'") || limpio.startsWith('"')) {
    const q = limpio[0];
    const fin = limpio.indexOf(q, 1);
    if (fin > 0) out.push(limpio.slice(1, fin));
    return out;
  }
  for (const parte of limpio.split(',')) {
    let nombre = parte.trim().replace(/\(\)$/, '');
    if (!nombre) continue;
    if (listas[nombre]) out.push(...listas[nombre]);
  }
  return out;
};

const htmls = (dir, acc) => {
  let e = [];
  try { e = readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const x of e) {
    if (['.git', 'node_modules', 'dist', 'build', '.tmp', 'vendor', '.cache'].includes(x.name)) continue;
    const p = join(dir, x.name);
    if (x.isDirectory()) htmls(p, acc);
    else if (x.name.endsWith('.html')) acc.push(p);
  }
  return acc;
};

/** El bloque declarativo que ya tiene la pagina (null si no tiene). */
const bloqueDe = (t) => {
  const at = t.indexOf('data-iswc-plugin');
  if (at < 0) return null;
  const abre = t.indexOf('>', at);
  if (abre < 0) return null;
  const cierra = t.indexOf('</script>', abre);
  if (cierra < 0) return null;
  const cuerpo = t.slice(abre + 1, cierra);
  try { return { cuerpo, entradas: JSON.parse(cuerpo) }; } catch { return { cuerpo, entradas: [] }; }
};

const formatear = (entradas, sangria) => {
  const lineas = entradas.map((e) => sangria + '    ' + JSON.stringify(e));
  return sangria + '<script type="application/json" data-iswc-plugin>\n' +
    sangria + '  [\n' + lineas.join(',\n') + '\n' + sangria + '  ]\n' +
    sangria + '</script>';
};

const listas = listasDe(raiz);
const repoPropio = Object.keys(pins.kits ?? {}).find((k) => raiz.replace(/\\/g, '/').endsWith('/' + k)) ?? '';
const salida = [];
let cambios = 0;

for (const f of htmls(raiz, [])) {
  const t0 = readFileSync(f, 'utf8');
  const rel = relative(raiz, f);
  if (t0.indexOf('iswcLoader') < 0) { salida.push('sin loader: ' + rel); continue; }
  const propias = { ...listasDeLaPagina(f), ...listas };
  const usados = new Set();
  for (const tag of tagsDelHtml(t0)) usados.add(tag);
  for (const p of peticionesDe(t0)) for (const tag of tagsDeUnaPeticion(p, propias)) usados.add(tag);
  const porPlugin = new Map();
  for (const tag of usados) {
    const duenio = dueno.get(tag);
    if (!duenio || duenio === 'is-webcomponents' || duenio === repoPropio) continue;
    if (!porPlugin.has(duenio)) porPlugin.set(duenio, new Set());
    porPlugin.get(duenio).add(tag);
  }
  const bloque = bloqueDe(t0);
  const anteriores = new Map();
  for (const e of (bloque?.entradas ?? [])) anteriores.set(e.repo, new Set(e.tags ?? []));
  for (const [repo, tags] of porPlugin) {
    if (!anteriores.has(repo)) anteriores.set(repo, new Set());
    for (const tag of tags) anteriores.get(repo).add(tag);
  }
  const entradas = [];
  for (const [repo, tags] of anteriores) {
    const info = pins.kits[repo];
    if (!info) { salida.push('sin pin para ' + repo + ' en ' + rel); continue; }
    entradas.push({ usuario: info.usuario, repo, sha: info.sha, tipo: 'componentes', tags: [...tags].sort() });
  }
  entradas.sort((a, b) => (a.repo < b.repo ? -1 : a.repo > b.repo ? 1 : 0));
  if (!entradas.length) { salida.push('nada que declarar: ' + rel); continue; }
  const antes = JSON.stringify(bloque?.entradas ?? []);
  const despues = JSON.stringify(entradas);
  if (antes === despues) { salida.push('sin cambios: ' + rel); continue; }
  cambios++;
  salida.push((aplicar ? 'actualizada: ' : 'cambiaria: ') + rel + ' -> ' + entradas.map((e) => e.repo + '[' + e.tags.length + ']').join(' + '));
  if (!aplicar) continue;
  let t = t0;
  if (bloque) {
    const at = t.indexOf('data-iswc-plugin');
    const abre = t.indexOf('>', at);
    const linea = t.lastIndexOf('\n', at) + 1;
    const sangria = /^\s*$/.test(t.slice(linea, at)) ? t.slice(linea, at) : '';
    t = t.slice(0, linea) + formatear(entradas, sangria) + t.slice(t.indexOf('</script>', abre) + '</script>'.length);
  } else {
    const ancla = t.indexOf('<script type="module">');
    if (ancla >= 0) {
      const linea = t.lastIndexOf('\n', ancla) + 1;
      const sangria = /^\s*$/.test(t.slice(linea, ancla)) ? t.slice(linea, ancla) : '';
      t = t.slice(0, linea) + formatear(entradas, sangria) + '\n' + t.slice(linea);
    } else {
      const cierre = t.lastIndexOf('</body>');
      t = t.slice(0, cierre) + formatear(entradas, '  ') + '\n' + t.slice(cierre);
    }
  }
  writeFileSync(f, t, 'utf8');
}

for (const l of salida) console.log(l);
console.log((aplicar ? 'aplicado: ' : 'simulacion: ') + cambios + ' paginas');

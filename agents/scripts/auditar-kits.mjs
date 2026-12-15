// @contexto INDICE.md · agents/scripts/README.md
/**
 * auditar-kits.mjs — auditoria visual y de accesibilidad de los kits ISWC en Chromium headless.
 *
 * Recorre cada componente del manifiesto de un kit, abre su demo en tres estados
 * (abierto, angosto y oscuro) y recoge defectos OBJETIVOS:
 *
 *   - errores de consola y `pageerror` (lo que el componente rompe al montarse);
 *   - desbordamiento horizontal (el contenido se sale del viewport: estado angosto);
 *   - demo vacia (altura ~0: el componente no pinta nada);
 *   - violateciones de axe-core (contraste, roles, etiquetas) en cada estado.
 *
 * Cada violatecion de axe se separa en dos familias: `shell` (el armazon de la galeria, que es del
 * kit) y `componente` (el nodo vive dentro del preview del componente, que es del plugin dueno).
 *
 * Uso:
 *   deno run -A agents/scripts/auditar-kits.mjs --kit iswc-ui-kit \
 *     --root base/iswc-ui-kit --page demo/index.html --manifest demo/manifest.json
 *
 * Salida: JSON por stdout (`--json` lo imprime crudo) y un resumen por stderr.
 * Codigo de salida: 0 si no hay defectos, 1 si hay.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';
import { chromium } from 'npm:playwright@1.64.1';
import axeSource from 'npm:axe-core@4.10.3/axe.min.js' with { type: 'text' };

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return args[i + 1] ?? fallback;
};
const has = (name) => args.includes(`--${name}`);

const KIT = arg('kit', 'kit');
const ROOT = resolve(arg('root', '.'));
const PAGE = arg('page', 'index.html');
const MANIFEST_ARG = arg('manifest', '');
const MANIFEST = MANIFEST_ARG ? resolve(ROOT, MANIFEST_ARG) : '';
const PUERTO = Number(arg('puerto', '4399'));
const LIMITE = Number(arg('limite', '0')) || 0;
const SOLO = (arg('solo', '') || '').split(',').map((s) => s.trim()).filter(Boolean);

/** Los tres estados que audita el encargo: abierto, angosto y oscuro. */
const ESTADOS = [
  { id: 'abierto', ancho: 1280, alto: 900, tema: 'light' },
  { id: 'angosto', ancho: 390, alto: 844, tema: 'light' },
  { id: 'oscuro', ancho: 1280, alto: 900, tema: 'dark' },
];

/** Ruido esperado: red externa (favicon, ejemplo, CDN de terceros) que no es del kit. */
const esRuido = (texto) => {
  if (/favicon/i.test(texto)) return true;
  if (/net::ERR_/i.test(texto)) return true;
  if (/Failed to load resource/i.test(texto)) return true;
  if (/pravatar|invalid\.example/i.test(texto)) return true;
  return false;
};

let componentes = [];
if (MANIFEST) {
  const manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  componentes = manifest.map((m) => m.tag).filter(Boolean);
}
componentes = componentes.filter((t) => !SOLO.length || SOLO.includes(t));
let aAuditar = LIMITE > 0 ? componentes.slice(0, LIMITE) : componentes;

const { spawn } = await import('node:child_process');
const servidor = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], {
  cwd: ROOT,
  stdio: ['ignore', 'ignore', 'ignore'],
});
const base = `http://127.0.0.1:${PUERTO}`;
for (let i = 0; i < 60; i += 1) {
  try {
    const r = await fetch(`${base}/${PAGE}`, { signal: AbortSignal.timeout(1000) });
    if (r.ok || r.status === 404) break;
  } catch {
    await new Promise((r) => setTimeout(r, 200));
  }
}

const navegador = await chromium.launch({ headless: true });
const TRABAJADORES = Math.max(1, Number(arg('trabajadores', '4')) || 4);

/** Una pagina por trabajador: cada uno carga la galeria una vez y navega por su nav (SPA). */
const paginas = [];
for (let i = 0; i < TRABAJADORES; i += 1) {
  const ctx = await navegador.newContext({ deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  await pg.goto(`${base}/${PAGE}`, { waitUntil: 'load', timeout: 60000 });
  // El armazon compartido marca `data-app-ready`; las paginas propias del plugin no lo hacen.
  await pg.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), { timeout: 12000 }).catch(() => {});
  await pg.addScriptTag({ content: axeSource });
  paginas.push(pg);
}
if (!aAuditar.length) {
  // El nav de la galeria se monta despues de `data-app-ready`: sin esperar, la lista sale vacia
  // y la auditoria se reportaria en verde sin haber mirado nada.
  await paginas[0].waitForFunction(() => document.querySelectorAll('.shell-nav__item[data-tag]').length > 0, { timeout: 30000 }).catch(() => {});
  aAuditar = await paginas[0].evaluate(() => [...document.querySelectorAll('.shell-nav__item[data-tag]')].map((b) => b.dataset.tag));
  if (!aAuditar.length) {
    console.error(`[auditar] la pagina ${PAGE} no montó el nav de la galeria: no hay nada que auditar`);
    process.exit(2);
  }
  if (LIMITE > 0) aAuditar = aAuditar.slice(0, LIMITE);
}

/** Reparte los componentes entre los trabajadores (cada uno con su pagina). */
const reparto = paginas.map(() => []);
aAuditar.forEach((etiqueta, i) => reparto[i % TRABAJADORES].push(etiqueta));

const filas = [];
const trabajos = paginas.map(async (pagina, i) => {
  for (const etiqueta of reparto[i]) {
  const eventos = [];
  const errores = [];
  const onConsola = (m) => {
    if (m.type() === 'error' && !esRuido(m.text())) errores.push(m.text().slice(0, 300));
  };
  const onError = (e) => errores.push(`pageerror: ${String(e?.message ?? e).slice(0, 300)}`);
  pagina.on('console', onConsola);
  pagina.on('pageerror', onError);
  const elegido = await pagina.evaluate((tag) => {
    const boton = document.querySelector(`.shell-nav__item[data-tag="${tag}"]`);
    if (boton) {
      boton.click();
      return true;
    }
    // Playground propio del plugin: la ficha vive en el DOM (`#ficha-<tag>`).
    const ficha = document.getElementById(`ficha-${tag}`);
    if (ficha) {
      ficha.scrollIntoView({ block: 'start' });
      return true;
    }
    return false;
  }, etiqueta);
  await pagina.waitForTimeout(500);
  for (const estado of ESTADOS) {
    await pagina.setViewportSize({ width: estado.ancho, height: estado.alto });
    await pagina.evaluate((tema) => {
      document.documentElement.dataset.theme = tema;
      // Recalculo de estilos: la transicion de fondo arranca ya (sin esto se mide
      // el instante en que el texto es del tema nuevo y el fondo del viejo).
      void document.body.getBoundingClientRect();
    }, estado.tema);
    await pagina.waitForTimeout(180);
    // Esperar a que terminen las transiciones: el contraste se mide sobre el
    // estado estable, no a mitad del fundido del cambio de tema.
    await pagina.evaluate(() => Promise.race([
      Promise.all(document.getAnimations()
        .filter((a) => {
          const t = a.effect?.getComputedTiming?.();
          if (!t) return false;
          return Number.isFinite(t.duration) && t.duration > 0 && t.iterations !== Infinity;
        })
        .map((a) => a.finished.catch(() => {}))),
      new Promise((r) => setTimeout(r, 800)),
    ]));
    const medidas = await pagina.evaluate(() => {
      const raiz = document.documentElement;
      const desborde = Math.max(0, raiz.scrollWidth - window.innerWidth);
      const demosVacias = [...document.querySelectorAll('iswc-demo, iswc-playground')]
        .filter((d) => d.getBoundingClientRect().height < 8)
        .map((d) => d.getAttribute('label') || d.id || d.tagName)
        .slice(0, 5);
      return { desborde, demosVacias };
    });
    const axe = await pagina.evaluate(async (tag) => {
      const host = document.getElementById('previewHost')
        ?? document.querySelector('iswc-preview-component')
        ?? document.getElementById(`ficha-${tag}`)
        ?? document.body;
      const r = await globalThis.axe.run(host ?? document, { resultTypes: ['violations'] });
      /** El dueno del nodo: el custom element mas cercano (subiendo por shadow roots). */
      const dueno = (el) => {
        let nodo = el;
        while (nodo) {
          const tag = nodo.tagName?.toLowerCase?.() ?? '';
          if (tag.includes('-')) return tag;
          nodo = nodo.parentNode ?? nodo.getRootNode()?.host ?? null;
        }
        return 'documento';
      };
      /** ¿El nodo vive dentro del preview? (hay que subir por los shadow roots). */
      const dentroDe = (el, raiz) => {
        let nodo = el;
        while (nodo) {
          if (nodo === raiz) return true;
          const sr = nodo.getRootNode?.();
          nodo = nodo.parentNode ?? (sr && sr.host ? sr.host : null);
        }
        return false;
      };
      return r.violations.map((v) => {
        const nodos = v.nodes.map((n) => {
          const sel = n.target.join(' ');
          const html = String(n.html ?? '').slice(0, 160);
          const motivos = [...(n.any ?? []), ...(n.all ?? []), ...(n.none ?? [])].map((c) => c.message).filter(Boolean).slice(0, 2);
          const el = n.element?.[0] ?? null;
          let enHost = false;
          try {
            enHost = Boolean(el && host && dentroDe(el, host));
          } catch {
            enHost = false;
          }
          return { sel, html, motivos, enHost, dueno: el ? dueno(el) : 'desconocido' };
        });
        return {
          id: v.id,
          impacto: v.impact,
          nodos,
          enHost: nodos.some((n) => n.enHost),
          duenos: [...new Set(nodos.map((n) => n.dueno))].slice(0, 4),
          resumen: (v.nodes[0]?.failureSummary ?? '').split('\n').filter(Boolean).slice(0, 2),
        };
      });
    }, etiqueta);
    const defectos = [];
    if (errores.length) defectos.push({ tipo: 'consola', familia: 'componente', detalle: [...new Set(errores)].slice(0, 4) });
    if (medidas.desborde > 2) defectos.push({ tipo: 'desborde', familia: 'componente', detalle: [`${medidas.desborde}px de scroll horizontal`] });
    if (medidas.demosVacias.length) defectos.push({ tipo: 'demo-vacia', familia: 'componente', detalle: medidas.demosVacias });
    for (const v of axe) {
      if (v.impacto === 'minor' || v.impacto === 'moderate') continue;
      const familia = v.enHost ? 'componente' : 'shell';
      const ejemplos = v.nodos.filter((n) => (familia === 'componente' ? n.enHost : !n.enHost)).slice(0, 2).map((n) => `${n.html || n.sel} :: ${(n.motivos ?? []).join(' | ')}`);
      defectos.push({ tipo: `axe:${v.id}`, familia, duenos: v.duenos, detalle: [`${v.nodos.length} nodo(s)`, ...ejemplos, ...(v.resumen ?? [])] });
    }
    filas.push({ kit: KIT, etiqueta, estado: estado.id, elegido, defectos });
    eventos.push(`${estado.id}:${defectos.length}`);
  }
    pagina.off('console', onConsola);
    pagina.off('pageerror', onError);
    process.stderr.write(`[${filas.length}/${aAuditar.length * ESTADOS.length}] ${etiqueta} ${eventos.join(' ')}\n`);
  }
});
await Promise.all(trabajos);

await navegador.close();
servidor.kill('SIGTERM');

const conDefectos = filas.filter((f) => f.defectos.length);
const resumen = {};
for (const f of filas) {
  for (const d of f.defectos) {
    const clave = `${f.kit}|${d.familia}|${d.tipo}`;
    resumen[clave] = (resumen[clave] ?? 0) + 1;
  }
}
const salida = { kit: KIT, total: filas.length, conDefectos: conDefectos.length, resumen, filas };
if (has('json')) console.log(JSON.stringify(salida, null, 2));
else {
  console.log(`KIT ${KIT}: ${filas.length} visitas, ${conDefectos.length} con defectos`);
  for (const [clave, n] of Object.entries(resumen).sort((a, b) => b[1] - a[1])) console.log(`  ${n}  ${clave}`);
}
process.exit(conDefectos.length ? 1 : 0);

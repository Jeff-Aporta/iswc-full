// medir-arranque.mjs — AUDITORIA DE PERFORMANCE: cuanto pesa y cuanto tarda cada pagina del ecosistema.
//
//   Se corre con Deno (necesita Playwright):
//     deno run -A --node-modules-dir=auto agents/scripts/medir-arranque.mjs --base http://127.0.0.1:5510/transversales --salida auditoria.json
//
//   Mide por pagina: peticiones, bytes transferidos, reparto por origen, DOMContentLoaded/load,
//   FCP, long tasks, el instante en que se define cada custom element (los componentes lentos),
//   los errores de consola y las respuestas >= 400.
//
//   Las paginas se miden en frio (contexto nuevo por pagina): el cache del navegador no falsea el reparto.
import { chromium } from 'npm:playwright@1.64.1';

const BASE = 'http://127.0.0.1:5510/transversales';

/** Paginas representativas de cada app front y de cada kit. */
export const PAGINAS = [
  { nombre: 'der/visor', ruta: '/der/docs/index.html' },
  { nombre: 'cola-agentes/panel', ruta: '/cola-agentes/view/panel/index.html' },
  { nombre: 'monitor-app', ruta: '/dsh-full/agents/dsh-agentes/monitor-app/index.html' },
  { nombre: 'monitor-app/vista', ruta: '/dsh-full/agents/dsh-agentes/monitor-app/view/hola/index.html' },
  { nombre: 'muestralo-cli', ruta: '/muestralo-full/base/muestralo-cli/index.html' },
  { nombre: 'muestralo-crm/front', ruta: '/muestralo-full/base/muestralo-crm/front-crm/index.html' },
  { nombre: 'muestralo-crm/chat', ruta: '/muestralo-full/base/muestralo-crm/front-crm/view/chat/index.html' },
  { nombre: 'muestralo-api/visor', ruta: '/muestralo-full/base/muestralo-api/docs/index.html' },
  { nombre: 'ui-kit/galeria', ruta: '/iswc-full/base/iswc-ui-kit/view/index.html' },
  { nombre: 'ui-kit/estudio', ruta: '/iswc-full/base/iswc-ui-kit/view/estudio/index.html' },
  { nombre: 'data-kit/galeria', ruta: '/iswc-full/base/iswc-data-kit/view/index.html' },
  { nombre: 'docs-kit/preview', ruta: '/iswc-full/base/iswc-docs-kit/docs/previews/shell/docs-app.html' },
  { nombre: 'core/galeria', ruta: '/iswc-full/base/is-webcomponents/index.html' },
];

/** El script que se inyecta ANTES de la pagina: mide definiciones, long tasks y errores. */
const INSTRUMENTO = `
(() => {
  const defs = {};
  const original = customElements.define.bind(customElements);
  customElements.define = (nombre, ctor, opciones) => {
    try { original(nombre, ctor, opciones); } catch (e) { throw e; }
    if (!defs[nombre]) defs[nombre] = Math.round(performance.now());
  };
  window.__defs = defs;
  window.__longTasks = [];
  try {
    new PerformanceObserver((lista) => {
      for (const e of lista.getEntries()) window.__longTasks.push({ inicio: Math.round(e.startTime), dur: Math.round(e.duration) });
    }).observe({ entryTypes: ['longtask'] });
  } catch (e) { /* el navegador no lo soporta */ }
})();
`;

/** Una pagina medida. */
async function medir(browser, base, pagina) {
  const url = base + pagina.ruta;
  const contexto = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const paginaPlay = await contexto.newPage();
  await paginaPlay.addInitScript(INSTRUMENTO);
  const errores = [];
  const fallos = [];
  const peticiones = [];
  paginaPlay.on('console', (msg) => { if (msg.type() === 'error') errores.push(msg.text().slice(0, 300)); });
  paginaPlay.on('pageerror', (err) => { errores.push('pageerror: ' + String(err).slice(0, 300)); });
  paginaPlay.on('response', (resp) => {
    const p = resp.url();
    peticiones.push({ url: p, status: resp.status(), tipo: resp.request().resourceType() });
    if (resp.status() >= 400) fallos.push({ status: resp.status(), url: p.slice(0, 200) });
  });
  const inicio = Date.now();
  let navegacion = null;
  let error = null;
  try {
    const resp = await paginaPlay.goto(url, { waitUntil: 'load', timeout: 45000 });
    navegacion = resp ? resp.status() : 0;
    await paginaPlay.waitForTimeout(4000);
  } catch (e) {
    error = String(e).slice(0, 300);
  }
  const metricas = await paginaPlay.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paints = performance.getEntriesByType('paint');
    const recursos = performance.getEntriesByType('resource');
    const fcp = paints.find((p) => p.name === 'first-contentful-paint');
    const origen = (u) => {
      try { return new URL(u).host; } catch { return '?'; }
    };
    const porOrigen = {};
    const bytes = {};
    let total = 0;
    for (const r of recursos) {
      const o = origen(r.name);
      porOrigen[o] = (porOrigen[o] ?? 0) + 1;
      const b = r.transferSize || r.encodedBodySize || 0;
      bytes[o] = (bytes[o] ?? 0) + b;
      total += b;
    }
    const pesados = recursos.map((r) => ({ url: r.name.slice(0, 160), bytes: r.transferSize || r.encodedBodySize || 0, ms: Math.round(r.duration) }))
      .sort((a, b) => b.bytes - a.bytes).slice(0, 8);
    const todos = recursos.map((r) => ({ url: r.name, bytes: r.transferSize || r.encodedBodySize || 0, ms: Math.round(r.duration), tipo: r.initiatorType }));
    // El mismo fichero pedido dos veces (la query rompe la identidad): bytes y RTT de sobra.
    const rutas = {};
    for (const r of todos) {
      const ruta = r.url.split('?')[0];
      rutas[ruta] = (rutas[ruta] ?? 0) + 1;
    }
    const duplicados = Object.entries(rutas).filter(([, n]) => n > 1).map(([ruta, n]) => ({ ruta, veces: n, bytes: todos.filter((r) => r.url.split('?')[0] === ruta).reduce((a, r) => a + r.bytes, 0) })).sort((a, b) => b.bytes - a.bytes);
    const defs = Object.entries(window.__defs ?? {}).map(([tag, ms]) => ({ tag, ms })).sort((a, b) => b.ms - a.ms);
    return {
      dcl: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
      load: nav ? Math.round(nav.loadEventEnd) : 0,
      fcp: fcp ? Math.round(fcp.startTime) : 0,
      peticiones: recursos.length,
      bytes: total,
      porOrigen,
      bytesPorOrigen: bytes,
      pesados,
      todos,
      duplicados,
      definiciones: defs,
      longTasks: window.__longTasks ?? [],
    };
  }).catch((e) => ({ errorEval: String(e).slice(0, 200) }));
  await contexto.close();
  const definiciones = metricas.definiciones ?? [];
  return {
    nombre: pagina.nombre,
    url,
    http: navegacion,
    error,
    ms: Date.now() - inicio,
    dcl: metricas.dcl ?? 0,
    load: metricas.load ?? 0,
    fcp: metricas.fcp ?? 0,
    peticiones: metricas.peticiones ?? 0,
    bytes: metricas.bytes ?? 0,
    porOrigen: metricas.porOrigen ?? {},
    bytesPorOrigen: metricas.bytesPorOrigen ?? {},
    pesados: metricas.pesados ?? [],
    recursos: metricas.todos ?? [],
    duplicados: metricas.duplicados ?? [],
    errorEval: metricas.errorEval ?? null,
    componentes: definiciones.slice(0, 10),
    componentesTardios: definiciones.filter((d) => d.ms > 1500).slice(0, 12),
    longTasks: metricas.longTasks ?? [],
    errores: errores.slice(0, 12),
    fallos: fallos.slice(0, 40),
  };
}

function resumen(resultado) {
  const kb = (n) => Math.round(n / 1024) + ' KB';
  const lineas = [];
  lineas.push('nombre'.padEnd(22) + 'http'.padEnd(5) + 'peticiones'.padEnd(11) + 'peso'.padEnd(10) + 'dcl'.padEnd(7) + 'load'.padEnd(7) + 'fcp'.padEnd(7) + 'errores');
  for (const p of resultado.paginas) {
    lineas.push(
      p.nombre.padEnd(22) +
      String(p.http).padEnd(5) +
      String(p.peticiones).padEnd(11) +
      kb(p.bytes).padEnd(10) +
      (p.dcl + 'ms').padEnd(7) +
      (p.load + 'ms').padEnd(7) +
      (p.fcp + 'ms').padEnd(7) +
      String(p.errores.length) + (p.fallos.length ? ' (+' + p.fallos.length + ' 404)' : ''),
    );
  }
  return lineas.join('\n');
}

async function principal() {
  const args = process.argv.slice(2);
  const leerArg = (nombre, porDefecto) => {
    const i = args.indexOf(nombre);
    if (i >= 0 && args[i + 1]) return args[i + 1];
    const conIgual = args.find((a) => a.startsWith(nombre + '='));
    return conIgual ? conIgual.slice(nombre.length + 1) : porDefecto;
  };
  const base = leerArg('--base', BASE);
  const salida = leerArg('--salida', '');
  const solo = leerArg('--solo', '');
  const paginas = solo ? PAGINAS.filter((p) => solo.split(',').some((s) => p.nombre.includes(s))) : PAGINAS;
  const navegador = await chromium.launch({ args: ['--no-sandbox'] });
  const resultado = { generado: new Date().toISOString(), base, paginas: [] };
  for (const pagina of paginas) {
    const medido = await medir(navegador, base, pagina);
    resultado.paginas.push(medido);
    console.log('· ' + medido.nombre + ' -> ' + medido.peticiones + ' peticiones, ' + Math.round(medido.bytes / 1024) + ' KB, dcl ' + medido.dcl + 'ms, load ' + medido.load + 'ms, fcp ' + medido.fcp + 'ms, errores ' + medido.errores.length);
  }
  await navegador.close();
  console.log('');
  console.log(resumen(resultado));
  if (salida) {
    const fs = await import('node:fs');
    fs.writeFileSync(salida, JSON.stringify(resultado, null, 2), 'utf8');
    console.log('\ninforme: ' + salida);
  }
}

if (import.meta.main) {
  await principal();
}

export { medir, resumen };

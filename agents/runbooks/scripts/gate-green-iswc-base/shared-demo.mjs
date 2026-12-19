#!/usr/bin/env node
// @contexto INDICE.md · agents/runbooks/README.md
/**
 * shared-demo.mjs — comprueba que la demo de una app ISWC está armada con el armazón COMPARTIDO del kit.
 *
 * QUE HACE:
 *   1. Corre el guardián del kit (`src/vendor-distributions/shared/tools/demo-compartida.ts`) sobre un repo.
 *   2. Traduce sus fallas (W-DEMO-01..04) a una lista legible.
 *   3. Dice si la plantilla del kit (`agents/skills/iswc-foundation/templates`) pasa el guardián.
 *
 * USO:  node shared-demo.mjs [--repo=<ruta>] [--template] [--simulate]
 *   --repo=<ruta>   app (o template) a comprobar. Por defecto, la plantilla del kit.
 *   --template     comprueba la plantilla de `agents/skills/iswc-foundation/templates`.
 * SALIDA: JSON por stdout. Codigos: 0 ok · 1 el guardián falla · 2 datos invalidos.
 */
import { existsSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const arg = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const repo = arg('repo');
const template = argv.includes('--template');
const simular = argv.includes('--simulate');

const ROOT = process.cwd();
const target = template || !repo
  ? join(ROOT, 'agents', 'skills', 'iswc-foundation', 'templates')
  : (isAbsolute(repo) ? repo : join(ROOT, repo));

if (!existsSync(target)) {
  console.log(JSON.stringify({ ok: false, codigo: 2, motivo: `no existe ${target}` }, null, 2));
  process.exit(2);
}

const tool = join(ROOT, 'src', 'vendor-distributions', 'shared', 'tools', 'demo-compartida.ts');
if (!existsSync(tool)) {
  console.log(JSON.stringify({ ok: false, codigo: 2, motivo: `no existe el guardián ${tool}` }, null, 2));
  process.exit(2);
}

// El módulo del kit arranca su CLI si `process.argv[1]` parece él (este script se llama igual) y
// toma `argv[2]` como raíz: se falsea ANTES de importarlo (la comprobación es al evaluarse el
// módulo) y se restaura después, para que solo salga el JSON de este script.
const originalArgv = process.argv.slice();
process.argv = [originalArgv[0] ?? 'node', 'runbook-demo.mjs'];
const { verificarDemoCompartida } = await import(pathToFileURL(tool).href);
process.argv = originalArgv;
const r = await verificarDemoCompartida({ raiz: target });

const out = {
  ok: r.ok,
  codigo: r.ok ? 0 : 1,
  raiz: target,
  es_plantilla: target.endsWith(join('iswc-foundation', 'templates')),
  fallas: r.fallas,
  avisos: r.avisos,
  motivo: r.ok ? 'la demo está armada con el armazón compartido' : r.fallas.join(' | '),
  como_arreglar: r.ok ? [] : [
    'W-DEMO-01: la página de la demo (view/demo/index.html) debe llevar el shell <iswc-doc-demo> y cargar el módulo compartido del kit (demo-compartida). Nada de galería propia.',
    'W-DEMO-02: view/demo/manifest.json debe existir y ser una lista [{ tag, file }].',
    'W-DEMO-03: cada componente registrado (src/js/kit-tags.ts) tiene su línea en el catálogo.',
    'W-DEMO-04: cada entrada apunta a una definición iswc-preview/v1 con al menos un bloque "demo".',
  ],
  simulado: simular,
};

console.log(JSON.stringify(out, null, 2));
process.exit(out.codigo);

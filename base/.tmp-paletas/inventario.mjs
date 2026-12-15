import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
const KIT = 'D:/VPS/transversales/iswc-full/base/is-webcomponents-wt-paletas/dist/cdn';
const repos = ['iswc-ui-kit-wt-paletas','iswc-data-kit','iswc-docs-kit'];
const BASE = 'D:/VPS/transversales/iswc-full/base';
const rutas = new Map();
for (const repo of repos) {
  const root = join(BASE, repo);
  const walk = (d) => {
    let out = [];
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === 'dist' || e.name === '.git' || e.name === 'docs' || e.name === 'vendor') continue;
      const p = join(d, e.name);
      if (e.isDirectory()) out = out.concat(walk(p));
      else if (/\.(ts|js|mjs|html)$/.test(e.name)) out.push(p);
    }
    return out;
  };
  for (const f of walk(root)) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(/@jeff-aporta\/iswc-base\/([A-Za-z0-9_\-./]+)/g)) {
      const ruta = m[1];
      if (!rutas.has(ruta)) rutas.set(ruta, new Set());
      rutas.get(ruta).add(`${repo}/${relative(root, f)}`);
    }
  }
}
const faltan = [];
for (const [ruta, usos] of [...rutas.entries()].sort()) {
  const existe = existsSync(join(KIT, ruta));
  if (!existe) faltan.push([ruta, [...usos].slice(0,3)]);
}
console.log('rutas distintas:', rutas.size, '· NO publicadas:', faltan.length);
for (const [ruta, usos] of faltan) console.log('  FALTA', ruta, '<-', usos.join(', '));


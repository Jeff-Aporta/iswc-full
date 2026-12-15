import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
const BASE = 'D:/VPS/transversales/iswc-full/base';
const repos = ['iswc-ui-kit','iswc-data-kit','iswc-docs-kit'];
const PAT = /https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@([0-9a-f]{40})\/dist\/cdn\/([^"'\s)]+)/g;
const urls = new Map();
for (const repo of repos) {
  const dist = join(BASE, repo, 'dist');
  if (!existsSync(dist)) { console.log('(sin dist)', repo); continue; }
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(mjs|js|css|html)$/.test(e.name)) {
        const t = readFileSync(p, 'utf8');
        for (const m of t.matchAll(PAT)) {
          const k = `${m[1]}|${m[2]}`;
          if (!urls.has(k)) urls.set(k, new Set());
          urls.get(k).add(`${repo}/${relative(dist, p)}`);
        }
      }
    }
  };
  walk(dist);
}
const rutas = [...urls.keys()].sort();
console.log('URLs del kit en los dist:', rutas.length);
const out = [];
for (const k of rutas) {
  const [sha, ruta] = k.split('|');
  const u = `https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${sha}/dist/cdn/${ruta}`;
  const r = await fetch(u, { method: 'HEAD' }).catch((e) => ({ status: 0, err: String(e) }));
  if (!(r.status >= 200 && r.status < 400)) out.push([r.status, ruta, [...urls.get(k)].slice(0,2)]);
}
console.log('ROTO:', out.length);
for (const [s, ruta, usos] of out) console.log(`  ${s} ${ruta} <- ${usos.join(', ')}`);

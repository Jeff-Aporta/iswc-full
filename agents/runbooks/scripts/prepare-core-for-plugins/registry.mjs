#!/usr/bin/env node
// @contexto INDICE.md · agents/runbooks/README.md
// registry.mjs — el REGISTRO de plugins del kit (`scripts/plugins.json`): lo que hace que
// `L.load('<tag de plugin>')` sepa de qué repo y SHA sale el tag.
//
//   node registry.mjs --base <iswc-base> [--plugin <carpeta del plugin>] [--repo <nombre del repo>]
//
// Comprueba: (a) todo plugin con `sha` declara tags (y el SHA es de 40 hex); (b) lo publicado en
// `dist/cdn/plugins.json` (si existe) sale del registro; (c) si se pasa `--plugin`, sus tags están
// en el registro y coinciden con los de su `plugin.json`.
//
// Salida: JSON { ok, plugins: [...], publicados, falta: [...] }. Códigos: 0 ok · 1 falta algo · 2 datos inválidos.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).join(' ').split(/\s*--/).filter(Boolean).map((s) => { const [k, ...v] = s.split(/\s+/); return [k, v.join(' ')]; }));
if (!args.base) {
  console.error('uso: registry.mjs --base <iswc-base> [--plugin <carpeta>] [--repo <nombre>]');
  process.exit(2);
}
const BASE = args.base.replace(/\\/g, '/');
const REG_PATH = join(BASE, 'scripts', 'plugins.json');
if (!existsSync(REG_PATH)) {
  console.error(JSON.stringify({ ok: false, error: `no existe ${REG_PATH}` }));
  process.exit(2);
}
const reg = JSON.parse(readFileSync(REG_PATH, 'utf8'));
const plugins = Array.isArray(reg.plugins) ? reg.plugins : [];
const missing = [];
for (const p of plugins) {
  if (!p.sha) continue;
  if (!/^[0-9a-f]{40}$/.test(p.sha)) missing.push(`${p.app}: el sha «${p.sha}» no es de 40 hex`);
  if (!Array.isArray(p.tags) || !p.tags.length) missing.push(`${p.app}: no declara sus tags (el loader los necesita para saber a qué plugin pide el tag)`);
  if (!/^[a-z][a-z0-9]*-$/.test(p.prefijo ?? '')) missing.push(`${p.app}: el prefijo «${p.prefijo}» no lleva guion final`);
}

// Lo publicado (dist/cdn/plugins.json) tiene que salir del registro.
let published = null;
const publicPath = join(BASE, 'dist', 'cdn', 'plugins.json');
if (existsSync(publicPath)) {
  published = JSON.parse(readFileSync(publicPath, 'utf8'));
  for (const p of published.plugins ?? []) {
    const origen = plugins.find((x) => x.app === p.app);
    if (!origen) { missing.push(`${p.app}: está publicado pero no en scripts/plugins.json`); continue; }
    if (p.sha !== origen.sha) missing.push(`${p.app}: el sha publicado no es el del registro`);
    if (JSON.stringify(p.tags) !== JSON.stringify(origen.tags)) missing.push(`${p.app}: los tags publicados no son los del registro`);
  }
}

// El plugin que se está creando: sus tags (los de su plugin.json) tienen que estar en el registro.
const requested = [];
if (args.plugin) {
  const app = (args.repo ?? '').toLowerCase();
  const entrada = plugins.find((p) => p.app === app || (args.repo ?? '').toLowerCase() === String(p.repo).split('/')[1].toLowerCase());
  if (!entrada) missing.push(`${args.repo ?? args.plugin}: no está en scripts/plugins.json (añade app, repo, rama, prefijo, sha y tags)`);
  else {
    const manifiesto = join(args.plugin, 'dist', 'cdn', 'plugin.json');
    if (existsSync(manifiesto)) {
      const m = JSON.parse(readFileSync(manifiesto, 'utf8'));
      const tags = Object.keys(m.tags ?? {});
      requested.push({ app: entrada.app, tags: tags.length, enRegistro: tags.filter((t) => (entrada.tags ?? []).includes(t)).length });
      for (const t of tags) if (!(entrada.tags ?? []).includes(t)) missing.push(`${entrada.app}: el tag «${t}» no está en el registro (el loader no lo encontraría)`);
    }
  }
}

console.log(JSON.stringify({ ok: missing.length === 0, plugins: plugins.map((p) => ({ app: p.app, repo: p.repo, sha: p.sha ?? null, prefijo: p.prefijo ?? null, tags: (p.tags ?? []).length })), published: published ? published.plugins.length : null, requested, missing }, null, 2));
process.exit(missing.length ? 1 : 0);

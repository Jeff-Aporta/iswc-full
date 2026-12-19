// @vendor 2026-10-14T16:13:19.844Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-foundation/templates/src/utils/build.ts
// @contexto INDICE.md · agents/skills/README.md
/**
 * build.ts — `deno task build` (después de `build:scss`): el conversor del kit `construirApp`, al MISMO SHA que el pin
 * (`deno task pin` mueve esta URL con el resto). `src/js/**` y `view/**` → `dist/cdn/*.min.mjs` con splitting, `boot.ts`
 * en IIFE, `?v=`, `deps.json`, registrador `__PREFIJO__Loader.min.mjs` y bloque `iswc:precarga` de cada HTML.
 * `plugin` publica `dist/cdn/plugin.json` (`iswc-plugin/v1`) y copia `src/palettes/*.json` a `dist/cdn/palettes/`: otra app
 * carga esta con `iswcLoader.cargarPlugin({ usuario, repo, sha })` (rutas fijas; ver references/15-spa-y-paginas-sueltas.md §3).
 * Guía: skills/iswc-foundation/references/02-deno-y-build.md del kit.
 */
import { join } from 'node:path';
import { stop } from 'esbuild';
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/__REPO__@__SHA__/dist/cdn/build/construir-app.ts';
import { KIT_TAGS, routeMap, PREFIX, CRITICAL_SHELL, startupTags, VIEW_TAGS } from '../js/kit-tags.ts';

const fuente = (rel: string) => (rel.startsWith('js/') ? `src/${rel}` : rel).replace(/\.js$/, '.ts');
// El módulo que el HTML importa al arrancar (`import('./dist/cdn/js/kit-tags.min.mjs')`). Si la página lo precarga
// (aquí, con `app`), ese import() deja de ser un nivel de red: el módulo ya está en vuelo.
const STARTUP_MODULE = 'src/js/kit-tags.ts';
const hola = { kit: [...CRITICAL_SHELL], app: [...VIEW_TAGS.hola, STARTUP_MODULE] };
const raiz = join(import.meta.dirname!, '..', '..');
const version = (JSON.parse(Deno.readTextFileSync(join(raiz, 'deno.json'))) as { version?: string }).version ?? '0.1.0';
const opts = {
  raiz,
  prefijo: PREFIX,
  plugin: { app: '__APP__', repo: '__APP_REPO__', titulo: '__TITULO__', version, paletas: 'src/palettes' },
  planos: ['src/js/boot.ts'],
  tags: Object.fromEntries(Object.entries(routeMap()).map(([t, r]) => [t, fuente(r)])),
  html: [
    { archivo: 'index.html', kit: [...CRITICAL_SHELL], app: [...startupTags(), STARTUP_MODULE] },
    { archivo: 'view/hola/index.html', ...hola },
    { archivo: 'view/hola/demo/index.html', ...hola },
    // La demo: el shell compartido del kit (`iswc-doc-demo`) + el catálogo de la app.
    { archivo: 'view/demo/index.html', kit: ['iswc-doc-demo', ...KIT_TAGS], app: ['view/demo/components/__PREFIJO__-gallery.ts', STARTUP_MODULE] },
  ],
};
await construirApp(opts);
if (Deno.args.includes('--watch')) await vigilarApp(opts, () => new Deno.Command(Deno.execPath(), { args: ['task', 'build:scss'], cwd: opts.raiz }).output());
else await stop();

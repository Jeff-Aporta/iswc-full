// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// assets/dl.js — íconos de la app: SOLO configuración de rutas (`deno task icons`, corre dentro de `build`).
// Baja a assets/iconify/<set>/<nombre>.svg los íconos que usa la app (sin mapa) y poda los que ya nadie usa.
// En ejecución <iswc-icon> busca: localStorage → <html data-icons> (la web PUBLICADA de la app: deno.json →
// iswc.host + assets/iconify/, lo declara el registrador) → API de Iconify. Si un ícono no estaba publicado,
// la consola dice `[iswc-icon] falta en local: <set>:<nombre>`: ese id va en `extra` y se corre `deno task icons`.
// Herramienta ONLINE del kit, siempre @main (la tarea `icons` lleva --reload del origen: Deno cachea los módulos remotos).
import { descargarIconos } from 'https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/dist/cdn/vendor-distributions/client/tools/download-iconify.mjs';

await descargarIconos({
  raiz: new URL('..', import.meta.url),
  roots: ['index.html', 'src', 'view'],
  // ids que el barrido no ve: armados en ejecución, escapados dentro de JSON o pintados por los componentes del kit
  extra: [
    'mdi:close',               // iswc-lightbox / iswc-dialog / iswc-select (kit)
    'mdi:weather-sunny',       // iswc-theme-toggle (kit)
    'mdi:chevron-down',        // iswc-select (kit)
    'mdi:chevron-left',        // iswc-tab-group (kit)
    'mdi:chevron-right',       // iswc-tab-group (kit)
    'mdi:check',               // iswc-select con checkmarks (kit)
    'mdi:share-variant-outline', // iswc-share-button (kit)
    'mdi:thumb-up',            // sequence-spec: atajo {{thumb-up}}
    'mdi:thumb-down',          // sequence-spec: atajo {{thumb-down}}
    'mdi:store',               // iswd-sequence-diagram.json (escapado)
    'mdi:file-document-outline',
    'mdi:bank-outline',
  ],
});

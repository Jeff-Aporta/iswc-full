# Consolidación de plugins ISWC: 6 repos → 3 repos

Fecha: 2026-12-10. Repos nuevos (públicos, Jeff-Aporta): `iswc-ui-kit`, `iswc-data-kit`, `iswc-docs-kit`.
Los tags NO cambian de nombre (ni los `iswc-*` ni `iswu-/iswm-/iswv-/iswdt-/iswd-/docs-`).

## 1. Inventario de los repos viejos

| Repo viejo | Prefijo | Tags (APP+VIEW) | Vistas (view/) | Tests | Tareas deno |
|---|---|---|---|---|---|
| iswc-ui | iswu- | 131 (131 transversales) | demo | 3 archivos | 15 |
| iswc-medios | iswm- | 24 (23 transversales, vistas: estudio=1) | demo, estudio | 5 archivos | 15 |
| iswc-views | iswv- | 0 (0 transversales) | demo | 4 archivos | 16 |
| iswc-datos | iswdt- | 15 (14 transversales, vistas: panel=1) | demo, panel | 4 archivos | 15 |
| iswc-diagrams | iswd- | 35 (16 transversales, vistas: vistas=18, editores=1) | demo, editores, estudio, vistas | 50 archivos | 15 |
| iswc-docs | docs- | 25 (DOCS_TAGS=15, vistas app+minidoc=10) | app, minidoc | 22 archivos | 9 |

Carpetas de componentes por repo (`src/js/components/<prefijo>/<dominio>`): iswc-ui → iswu/{actions,code,feedback,forms,isp,layout,navigation,overlays}; iswc-medios → iswm/{media,files,overlays}; iswc-datos → iswdt/data; iswc-diagrams → iswd/{charts,data-viz} + view/{vistas,editores,estudio} + src/js/{diagrams,helpers,demo}; iswc-views → views/admin-agentes.template.html (+schemas.ts, demo/mock-admin.mjs); iswc-docs → src/js/components/docs (+ view app/minidoc).

Tareas deno (iguales en todos los repos create-iswc-lib): vendor:scss, build:scss, icons, build, dev, serve, check, pin, vendor:ISWC, test, test:health, test:e2e, test:all, test:all:halt, sync:entregable. iswc-views añadía `test:vistas`. iswc-docs tiene su propio juego: build, dev, serve, check, test, test:all, pin, vendor:iswc, test:e2e.

Nota de origen: iswc-diagrams NO era un repo git independiente en local (es subtree del meta repo iswc-full); su historial público está en GitHub `Jeff-Aporta/iswc-diagrams`.

## 2. Resultado

| Repo nuevo | SHA publicado (main) | Absorbe | Tags | Loader | Alias de loader | Build | Pruebas |
|---|---|---|---|---|---|---|---|
| `Jeff-Aporta/iswc-ui-kit` | `357fe0ef0875a7abe897ae426c24b16cabde23ed` | iswc-ui (base) + iswc-medios + iswc-views | 155 = 131 + 24 (+0 views) | iswuLoader.min.mjs | iswmLoader, iswvLoader | OK | test:health 18/18 |
| `Jeff-Aporta/iswc-data-kit` | `62b2da5dbea1669ac33e7e69bb921f85a83c713f` | iswc-datos (base) + iswc-diagrams | 50 = 15 + 35 | iswdtLoader.min.mjs | iswdLoader | OK | test:health 193/193 |
| `Jeff-Aporta/iswc-docs-kit` | `9671a2a96863ead9646c62d9a2b6d4df3095aa5a` | iswc-docs (renombre) | 25 | boot/all.min.js (sin registrador de plugin) | no aplica | OK | deno task test 225/225 |

Total de tags: 155 + 50 + 25 = 230 = (131 + 24 + 0) + (15 + 35) + 25, la suma de los repos viejos.

GitHub Pages desde main activado en los tres (los viejos ui, medios, datos, diagrams y docs lo tenían; views no).
Historial: ui-kit conserva el de iswc-ui y añade el de medios y views por merge `-s ours`; data-kit conserva el de datos y añade el de diagrams (traído de GitHub); docs-kit conserva el de iswc-docs.

Cambios de fondo respecto a los repos de origen:

- kit-tags.ts fusionado (APP_TAGS, VIEW_TAGS, RUTAS, KIT_TAGS) con un script; build.ts con las páginas de las vistas absorbidas (estudio) y alias de loader generados tras construir.
- ui-kit: manifiesto de galería unificado (más la ficha de iswc-time-range-dial que faltaba), vista admin-agentes por template con su prueba convertida al formato del kit (test:health), medios.test.ts acotado a los tags iswm, contrato-componentes resuelve las vistas en la raíz. Se quitó la tarea test:vistas (la cubre test:health).
- data-kit: deno.json con los alias de pruebas de diagrams (claves por URL al pin del kit 692a88bd), imports del kit `core/*.js` pasados a `.min.mjs` (el kit ya no publica .js; esas URLs daban 404 en el CDN), recursos() del build combinado, index con el interruptor de estilo de diagramas, duplicado `_mixins.scss` descartado.
- Originales de README, AGENTS, deno.json e index de los absorbidos: `docs/absorbidos/<repo-viejo>/`.

## 3. is-webcomponents (commit 1fe4d8c7cb2b1d491f392e7173be57a4165de1ed, push a main)

manifest.ts (130+23 tags -> iswc-ui-kit, 14+16 -> iswc-data-kit), scripts/plugins.json (4 entradas viejas -> 2 nuevas con el SHA publicado), scripts/ecosistema.json, scripts/verificar-ecosistema.mjs, skills iswc-server e iswc-diagramas-enriquecidos (bloque eco), deno.json (alias), src/components/index.ts, src/core/pan-zoom.ts, src/cdn/loader.ts y loader.md, scripts/build.mjs y otros comentarios, y el dist reconstruido. PINES.json (este directorio) actualizado.

Nota de entorno: el build del kit necesitó copiar onnxruntime-web, onnxruntime-common, paddleocr y phonemizer a node_modules (solo local, no versionado) y el build borró chunks previos de dist (se restauraron desde HEAD antes de commitear).

## 4. HECHO (11-dic-2026): los clones viejos quedan APARTADOS (no se borran)

Ver [`agents/specs/APARTADOS.md`](../agents/specs/APARTADOS.md) para el detalle.

- GitHub: iswc-ui, iswc-medios, iswc-views, iswc-datos e iswc-diagrams se renombraron a `zz-vacio-iswc-*`, quedaron privados y archivados, con la descripcion de la convencion del equipo. El nombre viejo sigue funcionando (GitHub redirige) y sus pines CDN siguen sirviendo.
- Disco: los clones se movieron a `transversales/_apartados/zz-vacio-iswc-*` con su `AVISO-APARTADO.md`. Las carpetas `base/` del meta repo ya solo tienen los repos nuevos (submodulos `iswc-ui-kit`, `iswc-data-kit`, `iswc-docs-kit`).
- Consumidores: el consumo vivo se migro a los plugins nuevos antes de poner los repos privados (la plantilla `admin-agentes` al `iswc-ui-kit`, los diagramas `iswd-*` al `iswc-data-kit`).
- El registro del kit (`iswc-base/agents/scripts/plugins.json`) ya no lista estos repos como consumidores.
- El checkout duplicado del CRM (el `muestralo-crm` de `muestralo-full/base/`) se aparto tambien: el checkout vivo es `projs/crm`.

## Rescate del 15-dic-2026 (encargo rescate-iswc, PROFUNDA.md §3 y §7)

- `iswc-ui-kit`: las consolidaciones huerfanas vuelven a main por cherry-pick del codigo (sin el dist viejo): `iswc-progress-bar` es alias de `iswc-progress-ring` (`shape="bar"`), `iswc-pager` es alias de `iswc-pagination` (`mode="prev-next"`) e `iswc-person` se monta sobre `iswc-avatar`. El e2e `agents/tests/e2e/consolidaciones.test.ts` (pagina `view/consolidaciones/`) las prueba en Chromium.
- `iswc-data-kit` y `iswc-docs-kit`: un salto es ROJO. `deno-test.ts` (datos) solo deja saltar con la lista blanca de entorno `MOTIVOS_DE_ENTORNO`; docs prueba las piezas con una fixture hermetica y `sin-saltos.test.ts` vigila que no vuelvan los `skip`. El e2e del visor de docs es Playwright (fuera Stagehand).
- Ramas descartadas (respaldo en `/root/auditoria/respaldos/*.bundle` del VPS): `is-webcomponents` `dsh/carpetas-de-uno` y `feat/iswc-ui` (de 5 a 11-dic, superadas: `agents/` ya es el estandar y `iswc-ui` se absorbio en `iswc-ui-kit`); `iswc-ui-kit` `feat/consolidar-schemas*` (rehecha en main como 084a96d) y `backup/stale-rebase` (solo config de serena y un sello del dist).

---
title: runbooks — tareas aprendidas de este repo
tags: [iswc-full, runbooks]
aliases: [README, readme]
---

# runbooks — tareas aprendidas de este repo

Runbooks = encargos repetibles ya resueltos, escritos para que **cualquier modelo** los ejecute igual
(estándar de agentes, `dsh-agentes` → `agents/specs/estandar-agentes.md` §5). Cada uno: pasos numerados, un
script por acción, verificación explícita, qué hacer si falla, rutas PC/VPS e informe de formato fijo.

Esta es la **capa de runbooks consolidada** de los dos repos base: el kit (`iswc-base`) y los diagramas
(`iswc-diagrams`). Cada runbook se mantiene en su repo de origen (columna «Origen»), que es donde se
actualiza; aquí se indexan todos juntos para que un agente del meta repo los encuentre.

| Runbook | Cuándo usarlo | Scripts | Origen |
| --- | --- | --- | --- |
| [[gate-verde-build-staging|gate-verde-build-staging.md]] | El **build** se cae con «Could not resolve .tmp-scss/src/<hoja>.css» o con «build-scss: FAIL» (el staging de SCSS a medias: dos builds del mismo repo), o las pruebas salen en rojo con «attempt to write a readonly database» (el `DENO_DIR` no es escribible). | [`agents/runbooks/scripts/gate-green-build-staging.mjs`](agents/runbooks/scripts/gate-green-build-staging.mjs) | kit |
| [[gate-verde-iswc-base|gate-verde-iswc-base.md]] | El gate del kit sale rojo: **W54** marca `type`/`interface` top-level en `base/is-webcomponents/src/`, la **demo compartida** no se arma (W-DEMO-02), **W-HERM-01** encuentra una ruta local en lo versionado o el **cooldown** esconde un rojo. También resuelve el `localStorage` de Deno cuando su caché no es escribible. | [`agents/runbooks/scripts/gate-green-iswc-base/w54.mjs`](agents/runbooks/scripts/gate-green-iswc-base/w54.mjs) · [`agents/runbooks/scripts/gate-green-iswc-base/shared-demo.mjs`](agents/runbooks/scripts/gate-green-iswc-base/shared-demo.mjs) · [`agents/runbooks/scripts/gate-green-iswc-base/hermeticity.mjs`](agents/runbooks/scripts/gate-green-iswc-base/hermeticity.mjs) · [`agents/runbooks/scripts/gate-green-iswc-base/cooldown.mjs`](agents/runbooks/scripts/gate-green-iswc-base/cooldown.mjs) · [`agents/runbooks/scripts/gate-green-iswc-base/deno-dir.mjs`](agents/runbooks/scripts/gate-green-iswc-base/deno-dir.mjs) | kit |
| [[gate-verde-iswc|gate-verde-iswc.md]] | El gate de una **app ISWC** sale rojo: el typecheck ve el kit `iswc-base` **sin tipos** (el import map no resuelve los `.ts`) o las cajas negras de navegador fallan porque **no hay Edge** en la máquina. | [`agents/runbooks/scripts/gate-green-iswc/import-map.mjs`](agents/runbooks/scripts/gate-green-iswc/import-map.mjs) · [`agents/runbooks/scripts/gate-green-iswc/browser.mjs`](agents/runbooks/scripts/gate-green-iswc/browser.mjs) | diagrams |
| [[crear-lib-iswc|crear-lib-iswc.md]] | Crear una LIB (plugin) ISWC: `create-iswc-lib` la siembra, `migrar-a-plugin` le mueve dominios del núcleo (con `--simular` primero) y `comparar-estructura` la calibra contra la referencia. Incluye las diferencias lib vs app y los fallos por entorno (DENO_DIR, Stagehand, msedge). | — | kit |
| [[gate-verde-fixtures-aislados|gate-verde-fixtures-aislados.md]] | El gate sale rojo porque las pruebas de **fixture se pisan entre sí** (`ENOTEMPTY: directory not empty, rm`, `ENOENT`, `Unexpected end of JSON input`, `npm error code ENOENT` al instalar el tarball), porque el **`localStorage` falso no sustituye el real** en Deno (`globalThis.localStorage = fake` lo ignora → fallos intermitentes: «900 !== 0», «Cannot read properties of null») o porque **`npm pack` falla con EACCES** en la caché. Complemento de `gate-verde-iswc-base`. | [`agents/runbooks/scripts/gate-green-fixtures-isolated/isolated-fixtures.mjs`](agents/runbooks/scripts/gate-green-fixtures-isolated/isolated-fixtures.mjs) · [`agents/runbooks/scripts/gate-green-fixtures-isolated/fake-store.mjs`](agents/runbooks/scripts/gate-green-fixtures-isolated/fake-store.mjs) | kit |
| [[gate-verde-tras-avance-del-autor|gate-verde-tras-avance-del-autor.md]] | El gate sale rojo **y el repo avanzó durante la sesión** (el autor commiteó): el reporte que te pasaron ya no describe el estado real. Diagnostica qué rojos siguen vivos, qué md no están indexados (`indice-md` I1), qué md nombran carpetas locales (`W-HERM-01`), cómo usar un `DENO_DIR` con `npm/` de verdad y cómo entregar un repo hermano (el plugin) que es de solo lectura. | [`agents/runbooks/scripts/gate-green-after-author-advance.mjs`](agents/runbooks/scripts/gate-green-after-author-advance.mjs) | kit |
| [[preparar-nucleo-para-plugins|preparar-nucleo-para-plugins.md]] | Preparar el núcleo para el reparto en plugins (protocolo 17, sección 2): que el núcleo deje de importar los dominios que se van (los pide por tag con `static deps`), registrar el plugin en el registro del kit (`base/is-webcomponents/agents/scripts/plugins.json` → `base/is-webcomponents/dist/cdn/plugins.json`) y comprobar que el loader trae un tag de plugin con `L.load`. Incluye **el push sin proxy** (el proxy del entorno bloquea GitHub: «CONNECT tunnel failed, response 403») y **el gate en el checkout principal** (el trabajo solo en la rama no lo ve). | [`agents/runbooks/scripts/prepare-core-for-plugins/crossings.mjs`](agents/runbooks/scripts/prepare-core-for-plugins/crossings.mjs) · [`agents/runbooks/scripts/prepare-core-for-plugins/registry.mjs`](agents/runbooks/scripts/prepare-core-for-plugins/registry.mjs) | kit |
| [[indices-ecosistema-iswc|indices-ecosistema-iswc.md]] | Poner al día los **índices del ecosistema**: `INDICE.md` (componentes con su md, la skill que los cubre y su demo; libs y apps con sus md y demos) y el bloque «Los md que cubre» de cada `SKILL.md`. Todo sale de una sola fuente (`base/is-webcomponents/agents/scripts/ecosistema.json`). Incluye el truco de los `.md` bajo `agents/specs/` (están en `.gitignore`: `git add -f`) y el verificador que avisa de los repos hermanos que no están en la máquina. | `deno task verificar:ecosistema` | kit |
| [[modulo-compartido-deno-utils|modulo-compartido-deno-utils.md]] | Consumir el **módulo compartido** del repo público `Jeff-Aporta/deno-utils` (el reintento con espera creciente y `Retry-After`, la escritura atómica) en vez de una copia propia: vendorizar con el **pin por SHA**, cambiar el código, borrar la copia y dejar el pin registrado. Incluye los tipos `.d.mts` que el typecheck estricto necesita, la excepción del guardián de perfiles y el ALTA que el consumidor tiene que declarar en su `vendor.json`. | `node <repo-publico>/agents/scripts/vendorizar.mjs <repo> <sha40> <modulo>` | kit |
| [[arranque-minimo|arranque-minimo.md]] | Poner **todas las páginas del ecosistema** en el arranque mínimo del kit: declarar los plugins (bloque `data-iswc-plugin`) y arrancar por el loader (`loadPageStyles` + `cargarDeclarativos()` + `observar()`) en vez de importar componentes a mano, bajar el kit entero o pedir las hojas base con `<link>`. Explica las tres piezas, las ocho reglas duras, la forma local (vendor) y quién audita y quién migra. | [`agents/scripts/startup/audit-startup.mjs`](../scripts/startup/audit-startup.mjs) · [`agents/scripts/startup/migrate-startup.mjs`](../scripts/startup/migrate-startup.mjs) | meta repo |
| [[entorno-pruebas|entorno-pruebas.md]] | El gate sale rojo por el **juez semántico local** (embeddings e5): «no está el modelo Xenova/multilingual-e5-base», «Cannot read properties of undefined (reading output)» en `sharp/lib/utility.js`, o la caché de HuggingFace que no existe porque es una **unión** a otro disco. Prepara el modelo y el binario nativo de sharp, y dice qué hacer cuando algo falla (sin maquillar rojos). | [`agents/scripts/service/prepare-e5.mjs`](../scripts/service/prepare-e5.mjs) | meta repo |

## Reglas de todos los runbooks

- Un script por acción, con salida JSON y códigos `0 ok / 1 error / 2 datos inválidos`.
- Cada paso dice cómo se **verifica** y **qué hacer si falla**.
- Rutas por equipo (PC / VPS) en una tabla.
- Informe final con formato fijo y la última línea `[[ENCARGO TERMINADO]]`.
- Limpieza al terminar: los temporales se borran; nunca se abren ventanas, el explorador ni carpetas.

## Nota sobre la ubicación

Cada runbook **se mantiene en el repo al que pertenece** (el kit en `base/is-webcomponents/agents/runbooks/`,
los diagramas en `base/iswc-diagrams/agents/runbooks/`) y su copia vive aquí, en la capa consolidada del
meta repo, para que un agente encuentre los nueve en un solo sitio. Si cambia el original, se vuelve a
copiar aquí (o se aplica el mismo criterio de unificación: un solo documento, con enlaces, no dos copias).
El perfil `dsh-iswc` los enlaza desde `perfiles/dsh-iswc/runbooks/`.

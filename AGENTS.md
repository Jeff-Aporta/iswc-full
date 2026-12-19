# AGENTS.md — iswc-full (repo maestro de ISWC)

Este repo **no tiene código de producto**: es el meta repo del ecosistema ISWC. Aquí están:

- **Las bases** (`base/`): el kit ([`is-webcomponents`](base/is-webcomponents/), el **núcleo + enrutador de
  plugins**) como **submódulo git**; los **repos-plugin** como submódulos (`iswc-ui`, `iswc-datos`,
  `iswc-medios`, y `iswc-docs`, que aún no es plugin registrado); y la app de diagramas
  ([`iswc-diagrams`](base/iswc-diagrams/)) como **subtree** (desde el 4-dic-2026: su código y su historial
  están en este repo; su repo de GitHub no se borra, tiene un pin CDN vivo).
- **La capa de agentes** (`agents/`): las `specs/`, `skills/`, `runbooks/` y `scripts/` de los dos repos base,
  **consolidadas y unificadas**, más la filosofía de cada repo (`agents/filosofia/`).
- Los **pines** ([`base/PINES.json`](base/PINES.json)) y la estructura ([`agents/specs/iswc-full-estructura.md`](agents/specs/iswc-full-estructura.md)).

## Reglas duras (no negociables)

1. **NO commit ni push.** Los hace el orquestador después de verificar el gate. Si te piden cerrar, entrega el
   informe y deja el árbol como está.
2. **NO se borra ni se archiva ningún repo base.** El kit se sirve por CDN desde
   `https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha>/dist/cdn/...` y el monitor y las apps lo
   consumen por **SHA exacto**: borrarlo rompe el CDN, el monitor y todas las apps. Se actualiza **subiendo el
   pin**, no borrando. Detalle: [`agents/specs/iswc-full-estructura.md`](agents/specs/iswc-full-estructura.md) §2.
3. **`base/` es de solo lectura desde aquí.** El código se trabaja en su repo; aquí solo se actualiza el
   puntero (el submódulo) y se copia la capa de agentes.
4. **La capa de agentes es única.** Si un `.md` ya está en `agents/`, no se copia dos veces: se **unifica**
   (un documento con las dos versiones y enlaces al otro). El canónico de la skill del kit es
   `agents/skills/iswc-base/`.
5. **El índice es el gate.** Este `AGENTS.md` enlaza **todos** los `.md` del repo (cero huérfanos). Se
   comprueba con `migrar-agents.mjs --verificar-indice` (está en `.dsh-agentes.json`).
6. **Los enlaces apuntan a las rutas de aquí**: `agents/...` para la capa de agentes y `base/<repo>/...` para el
   código de cada submódulo. Lo mantiene `agents/scripts/reencaminar-enlaces.mjs`.

## Cómo se trabaja aquí

| Acción | Cómo |
| --- | --- |
| Comprobar la estructura (submódulos + CDN) | `node agents/scripts/verificar-estructura.mjs` |
| Copiar la capa de agentes de un base | `cp -a <base>/agents/. agents/` y unificar (criterio en la regla 4) |
| Re-anclar los enlaces | `node agents/scripts/reencaminar-enlaces.mjs --kit <ruta> --diagrams <ruta> --aplicar` |
| Regenerar este índice | `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta-de-iswc-full> --aplicar` |
| Verificar que no quedan huérfanos | `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta-de-iswc-full> --verificar-indice` |

> Al mover el puntero de un submódulo, **se regenera este índice**: la sección «Subproyectos» lista los `.md` de
> los repos base y cambia con ellos.

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Runbooks

- [runbooks](agents/runbooks/.md) — runbooks — tareas aprendidas de este repo
- [arranque-minimo](agents/runbooks/arranque-minimo.md) — Objetivo: que CUALQUIER página que use el kit tenga el arranque más simple posible:
- [crear-lib-iswc](agents/runbooks/crear-lib-iswc.md) — Runbook para crear una LIB (plugin) ISWC con create-iswc-lib, moverle dominios del núcleo con migrar-a-plugin y calibrar con comparar-estructura. A prueba de Nemotron: pasos numerados, un comando por acción, verificación y qué hacer si falla.
- [entorno-pruebas](agents/runbooks/entorno-pruebas.md) — Dejar el ENTORNO listo para que la prueba semantica del kit ISWC (embeddings e5 locales) pueda correr en esta maquina: bajar el modelo a la cache de HuggingFace, instalar sharp con su binario nativo y crear la junction @img. Sin maquillar rojos: si el modelo no esta, se arregla el entorno o se reporta el rojo.
- [gate-verde-build-staging](agents/runbooks/gate-verde-build-staging.md) — Dejar el gate de iswc-base en verde cuando el build se cae con «Could not resolve .tmp-scss/src/<hoja>.css» (el staging de SCSS a medias), cuando «build-scss: FAIL» aparece sin motivo, o cuando las pruebas salen en rojo con «attempt to write a readonly database» (el DENO_DIR no es escribible).
- [gate-verde-fixtures-aislados](agents/runbooks/gate-verde-fixtures-aislados.md) — Dejar el gate de iswc-base (o de una app ISWC) en verde cuando las pruebas de fixture se pisan entre sí (ENOTEMPTY, ENOENT, Unexpected end of JSON input), cuando el localStorage falso no sustituye el real en Deno (fallos intermitentes de lectura) o cuando npm pack falla con EACCES en la caché.
- [gate-verde-iswc-base](agents/runbooks/gate-verde-iswc-base.md) — Dejar el gate de iswc-base en verde cuando W54 marca type/interface top-level en src/, cuando la plantilla del kit no arma la demo compartida (W-DEMO-01/02), cuando W-HERM-01 encuentra una ruta local en lo versionado y cuando el cooldown esconde un rojo.
- [gate-verde-iswc](agents/runbooks/gate-verde-iswc.md) — Dejar el gate de una app ISWC en verde cuando el typecheck ve el kit sin tipos (import map) y cuando las cajas negras de navegador fallan por no haber Edge.
- [gate-verde-tras-avance-del-autor](agents/runbooks/gate-verde-tras-avance-del-autor.md) — Dejar el gate de iswc-base (o de una app ISWC) en verde cuando el repo AVANZÓ mientras la sesión estaba abierta (el autor commiteó), cuando el reporte de rojos que te pasaron está obsoleto, cuando un md nuevo rompe la hermeticidad por nombrar carpetas locales o cuando no está indexado, o cuando un repo hermano (plugin) hay que entregar por parche.
- [indices-ecosistema-iswc](agents/runbooks/indices-ecosistema-iswc.md) — Runbook para poner al dia los indices de un repo ISWC (INDICE.md, el bloque «Los md que cubre» de cada SKILL.md y el indice de agents/skills/.md): componentes con su md y su skill, libs y apps con sus md y demos, todo desde una sola fuente (agents/scripts/ecosistema.json). A prueba de Nemotron: pasos numerados, un comando por accion, verificacion y que hacer si falla.
- [modulo-compartido-deno-utils](agents/runbooks/modulo-compartido-deno-utils.md) — Usar el MODULO COMPARTIDO del repo publico Jeff-Aporta/deno-utils en vez de una copia propia (el reintento con espera creciente y Retry-After, la escritura atomica): vendorizar el modulo con su PIN por SHA, cambiar el codigo para que lo use, borrar la copia y dejar el pin registrado. Usar cuando el repo tenga una copia de algo que ya vive en deno-utils, cuando haya que subir el pin, o cuando el typecheck estricto no resuelva el modulo.
- [preparar-nucleo-para-plugins](agents/runbooks/preparar-nucleo-para-plugins.md) — Preparar iswc-base para repartirse en plugins (protocolo 17): que el núcleo deje de importar los dominios que se van, que los pida por tag (static deps) y que el loader sepa de qué plugin sale cada tag (registro del kit).
- [regla-vistas-y-demo](agents/runbooks/regla-vistas-y-demo.md) — Aplicar la regla del autor (10-dic-2026) a un front ISWC — view/ solo vistas y demo/ como playground de todos los componentes, incluidas las vistas. Úsala cuando un front tenga componentes dentro de view/, cuando el catálogo de la galería viva en view/demo/, o cuando haya que mover la galería a demo/ en la raíz.

## Especificaciones

- [specs](agents/specs/.md) — Specs ISWC (SDD) — capa consolidada
- [APARTADOS](agents/specs/APARTADOS.md) — Los clones antiguos del ecosistema ISWC que se apartaron el 11-dic-2026: donde vive ahora su contenido, como queda en GitHub y que se migro para que nada dependa de ellos.
- [ESTADO-ECOSISTEMA](agents/specs/ESTADO-ECOSISTEMA.md) — El estado real de cada repo del ecosistema ISWC: si esta publicado, con que SHA, cuantos tags trae y que queda pendiente (publicar el pin, alinear consumidores, meter una LIB en el mapa).
- [FOUNDATION](agents/specs/FOUNDATION.md) — FOUNDATION — reconstruir ISWC Diagrams desde las specs
- [PLAN-GATE-NUCLEO-ROJOS](agents/specs/PLAN-GATE-NUCLEO-ROJOS.md) — Los rojos medidos del gate del kit el 6-dic-2026 (typecheck y 23 pruebas), agrupados por causa, con los pasos exactos para cerrarlos. Lo que NO se pudo cerrar con seguridad en el refactor.
- [W2H](agents/specs/W2H.md) — W2H — mantener las specs fundación al día (What → How)
- [adr](agents/specs/adr.md) — ADR — decisiones cerradas
- [spec](agents/specs/app-shell/spec.md) — Spec — Armazón de aplicación (app-shell)
- [cdn](agents/specs/cdn.md) — Spec — CDN y build
- [auditoria](agents/specs/commons/auditoria/.md) — Auditoría recíproca — sistema feedback
- [plantilla-feedback](agents/specs/commons/auditoria/plantilla-feedback.md) — Feedback — corrida <runid> (<proyecto>)
- [componentes](agents/specs/componentes.md) — Spec — Componentes is-
- [constitution](agents/specs/constitution.md) — Constitution — ISWC
- [constraints](agents/specs/constraints.md) — Constraints — ISWC
- [spec](agents/specs/diagramas/spec.md) — Spec — diagramas
- [documentacion](agents/specs/documentacion.md) — Spec — Documentación para agentes
- [spec](agents/specs/ecosistema/spec.md) — Spec — el ecosistema ISWC
- [especificar-what](agents/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [estandar-homogenizacion](agents/specs/estandar-homogenizacion.md) — El estándar de estructura de los repos del estudio
- [flujo-sdd](agents/specs/flujo-sdd.md) — Flujo SDD — ISWC
- [foundation](agents/specs/foundation/.md) — agents/specs/foundation — specs fundación de ISWC Diagrams (normativas)
- [10-plataforma](agents/specs/foundation/10-plataforma.md) — 10 — Plataforma, build y pines
- [20-componentes-y-vistas](agents/specs/foundation/20-componentes-y-vistas.md) — 20 — Componentes, vistas y kit
- [30-galeria-y-estilos](agents/specs/foundation/30-galeria-y-estilos.md) — 30 — Galería y estilos de los diagramas
- [70-pruebas-gate-y-sync](agents/specs/foundation/70-pruebas-gate-y-sync.md) — 70 — Pruebas, gate y sync
- [_BRIEF](agents/specs/foundation/_BRIEF.md) — Brief de redacción de agents/specs/foundation/
- [e2e](agents/specs/galeria/e2e.md) — E2E de la galería (Stagehand + MiniMax) — spec consolidada
- [preview-cdn](agents/specs/galeria/preview-cdn.md) — Preview por CDN — contrato de consumo externo (apps ISWC)
- [spec](agents/specs/galeria/spec.md) — Spec — Galería y previews
- [wip-history](agents/specs/health/wip-history/.md) — El archivo canonico del historial de checkpoints de la campaña types-strong-2026 del kit (tandas cerradas, locks, handoff y plan): historia, no documentacion viva. El kit ya no lleva su copia en el indice.
- [checkpoint-actual](agents/specs/health/wip-history/checkpoint-actual.md) — Checkpoint actual — types-strong-2026
- [checkpoint-tanda01](agents/specs/health/wip-history/checkpoint-tanda01.md) — Checkpoint Tanda 1 — In-progress surgical
- [checkpoint-tanda02](agents/specs/health/wip-history/checkpoint-tanda02.md) — Checkpoint Tanda 2 — diagrams/spec/
- [checkpoint-tanda03](agents/specs/health/wip-history/checkpoint-tanda03.md) — Checkpoint Tanda 3 — diagrams/impl/ + lightbox
- [checkpoint-tanda04](agents/specs/health/wip-history/checkpoint-tanda04.md) — Checkpoint Tanda 4 — data-grid family
- [checkpoint-tanda05](agents/specs/health/wip-history/checkpoint-tanda05.md) — Checkpoint Tanda 5 — tree-view + helpers
- [checkpoint-tanda06](agents/specs/health/wip-history/checkpoint-tanda06.md) — Checkpoint Tanda 6 — layout + catalog + code
- [checkpoint-tanda07](agents/specs/health/wip-history/checkpoint-tanda07.md) — Checkpoint Tanda 7 — forms
- [checkpoint-tanda08](agents/specs/health/wip-history/checkpoint-tanda08.md) — Checkpoint Tanda 8 — navigation + media
- [checkpoint-tanda09](agents/specs/health/wip-history/checkpoint-tanda09.md) — Checkpoint Tanda 9 — pages + utils + shared
- [checkpoint-tanda10](agents/specs/health/wip-history/checkpoint-tanda10.md) — Checkpoint Tanda 10 — Sweep final + cierre residual
- [continuacion-types-strong-2026](agents/specs/health/wip-history/continuacion-types-strong-2026.md) — 🔄 HANDOFF — Continuación de types-strong-2026 + Lab de testing
- [editors-handoff-summary](agents/specs/health/wip-history/editors-handoff-summary.md) — iswc-editors handoff — Resumen ejecutivo
- [file-locks-editors](agents/specs/health/wip-history/file-locks-editors.md) — File locks — iswc-editors
- [file-locks](agents/specs/health/wip-history/file-locks.md) — File locks — types-strong-2026
- [plan-activo](agents/specs/health/wip-history/plan-activo.md) — Plan activo — types-strong-2026
- [tipado-iswc-kit-fase1](agents/specs/health/wip-history/tipado-iswc-kit-fase1.md) — Checkpoint — tipado-iswc-kit fase 1 (pausa del autor 9-dic-2026)
- [tour-deploy-spec](agents/specs/health/wip-history/tour-deploy-spec.md) — tour-deploy — Spec del tour pre-push + post-push
- [spec](agents/specs/herramientas/spec.md) — Spec — herramientas online y pines
- [iconos](agents/specs/iconos.md) — Spec — Iconos
- [iswc-full-estructura](agents/specs/iswc-full-estructura.md) — iswc-full — estructura del repo maestro y por qué el kit no se borra
- [iswc-refactor-f6](agents/specs/iswc-refactor-f6.md) — Reporte F6 — Refactor ISWC iswc-base (2026-09-08)
- [iswc-refactor-plan](agents/specs/iswc-refactor-plan.md) — Plan de refactor ISWC — iswc-base (2026-09-08)
- [iswc](agents/specs/iswc/.md) — agents/specs/iswc — skills del kit iswc-base para esta app
- [actualizar-pin](agents/specs/iswc/actualizar-pin.md) — Subir el kit iswc-base a otro SHA en una app ISWC (pin congelado + vendor + gate). Úsala para alinear la app con la última versión del kit, periódicamente.
- [demo-componente](agents/specs/iswc/demo-componente.md) — Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
- [kit](agents/specs/iswc/kit/.md) — kit — copia unificada de la skill del kit
- [nueva-vista](agents/specs/iswc/nueva-vista.md) — Crear una vista view/<v>/ en una app ISWC (shell, página aislada, demo, utils y registro). Úsala cuando nace un dominio nuevo de la app.
- [nuevo-componente](agents/specs/iswc/nuevo-componente.md) — Crear un componente iswd-* en una app iswc. Úsala cada vez que nace una pieza visible nueva o se migra una existente al estándar.
- [lessons](agents/specs/lessons.md) — Lessons — catálogo de errores
- [paridad-webawesome](agents/specs/paridad-webawesome.md) — Paridad con Web Awesome — F8 «nada que envidiarle» (2026-11-06)
- [spec.template](agents/specs/plantillas/spec.template.md) — Copiar a `agents/specs/<dominio>/spec.md`. Plantilla canónica de este repo.
- [tasks.template](agents/specs/plantillas/tasks.template.md) — Vive en `docs/superpowers/plans/AAAA-MM-DD-<tema>.md` mientras la feature está abierta.
- [spec](agents/specs/public-controllers/spec.md) — Spec — Public-controllers (los controllers de cliente los sirve el API)
- [spec](agents/specs/repo/spec.md) — Spec — El repo y cómo se trabaja en él
- [testing](agents/specs/testing.md) — Spec — Testing y gate
- [spec](agents/specs/typescript/spec.md) — Spec — TypeScript
- [tasks](agents/specs/typescript/tasks.md) — Tareas — TypeScript
- [spec](agents/specs/urls-cortas/spec.md) — Spec — Enlaces cortos (#u-<código>)
- [vistas-y-demo](agents/specs/vistas-y-demo.md) — Vistas y demo — la regla del autor (10-dic-2026)

## Skills

- [skills](agents/skills/.md) — skills — las skills del kit
- [SKILL](agents/skills/build-component/SKILL.md) — Cómo construir un componente nuevo del kit iswc-* desde cero: anatomía obligatoria de su .md, molde reactivo (IswcReactive / IswcFormControl con @prop, @state, @watch y render() con html), textos por t(), eventos tipados, CSS custom states con this.estado(), CSS parts y slots semánticos, overlays por la pila de capas, uso exclusivo de tokens --iswc-*, accesibilidad (aria + teclado + foco), tests y los cuatro archivos obligatorios: .ts, .scss, .md y .json iswc-preview/v1. Usar cuando se vaya a crear un iswc-* nuevo, refactorizar uno existente para que cumpla el contrato, o revisar un PR que añade/renombra un componente del kit.
- [accessibility](agents/skills/build-component/references/accessibility.md) — Accesibilidad
- [anatomy-section](agents/skills/build-component/references/anatomy-section.md) — <iswc-foo>
- [code-blocks](agents/skills/build-component/references/code-blocks.md) — Bloques de código en las fichas ISWC
- [css-tokens](agents/skills/build-component/references/css-tokens.md) — CSS tokens
- [custom-states](agents/skills/build-component/references/custom-states.md) — Custom states en las fichas ISWC
- [lifecycle](agents/skills/build-component/references/lifecycle.md) — Lifecycle
- [parts-slots](agents/skills/build-component/references/parts-slots.md) — Parts & Slots
- [props-events](agents/skills/build-component/references/props-events.md) — Props & Events
- [states](agents/skills/build-component/references/states.md) — States
- [visual-style](agents/skills/build-component/references/visual-style.md) — Estilo visual y consistencia en las fichas ISWC
- [SKILL](agents/skills/document-component/SKILL.md) — Alias. Esta skill se absorbió en `build-component` (sección «11. Documentar el componente»): no se mantiene aquí. Usar `build-component` para construir y documentar un componente del kit.
- [SKILL](agents/skills/is-cdn-install/SKILL.md) — Instala y consume el kit ISWC solo por CDN (jsDelivr / GitHub Pages), sin npm ni npx. Cubre bootstrap (is-base + palettes + .min.js), espejos, pin por SHA, boot con fallback, y lectura de docs vía iswc-cdn-snippet. Usar cuando el usuario pida instalar is-*, enlaces CDN, loader.min.mjs, L.load, mirrors, o copiar el panel Consumo por CDN.
- [reference](agents/skills/is-cdn-install/reference.md) — is-cdn-install — referencia de espejos
- [PROMPT](agents/skills/iswc-base/PROMPT.md) — ISWC (Instrucciones para LLM)
- [SKILL](agents/skills/iswc-base/SKILL.md) — Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base / palettes, tags iswc-button iswc-dialog iswc-data-grid iswc-chart iswc-icon, APIs IswcUi / md-hydrate / response-cache, apps tipo frontend-webcomponents / tk-*, migraciones desde React/MUI/Svelte, o cuando se pueda reinventar UI del catálogo.
- [catalog](agents/skills/iswc-base/catalog.md) — Fuente viva: regenerar con `node agents/scripts/sondas/sync-skill-catalog.mjs`.
- [inventario](agents/skills/iswc-base/inventario.md) — Inventario de componentes ISWC
- [reference](agents/skills/iswc-base/reference.md) — Intención → componente is-
- [build](agents/skills/iswc-base/tools/build.md) — /iswc-base:build
- [local](agents/skills/iswc-base/tools/local.md) — /iswc-base:local
- [migrate](agents/skills/iswc-base/tools/migrate.md) — /iswc-base:migrate
- [runtime](agents/skills/iswc-base/tools/runtime.md) — /iswc-base:runtime — APIs sin custom element
- [SKILL](agents/skills/iswc-crm-foundation/SKILL.md) — Como ADAPTAR el CRM (api-crm + front-crm sobre DER) a cada TIPO DE EMPRESA (tenant): catalogo de tipos de tiquete, campos, flujos, textos, paleta, modulos visibles y seed. Usar al montar el CRM en una empresa nueva (restaurante, hotel, clinica, tienda), al cambiar lo particular de una empresa ya montada, al dar soporte particular (\"esta empresa no usa tal cosa\", \"necesita estos estados\") y al decidir si un cambio vive en la capa de la empresa o sube al nucleo del producto. No es la skill del estandar de apps (esa es iswc-foundation) ni la del catalogo de componentes del kit (esa es iswc-base).
- [01-modelo-tenant](agents/skills/iswc-crm-foundation/references/01-modelo-tenant.md) — 01 — El modelo de empresa (tenant)
- [02-catalogo-y-flujos](agents/skills/iswc-crm-foundation/references/02-catalogo-y-flujos.md) — 02 — Catalogo de tipos de tiquete, campos y flujos
- [03-ui-textos-paleta-modulos](agents/skills/iswc-crm-foundation/references/03-ui-textos-paleta-modulos.md) — 03 — Textos, paleta, marca y modulos visibles
- [04-verticales](agents/skills/iswc-crm-foundation/references/04-verticales.md) — 04 — Un ejemplo completo por vertical
- [05-consumo-como-plugin](agents/skills/iswc-crm-foundation/references/05-consumo-como-plugin.md) — 05 — Consumir el CRM como plugin del kit
- [06-onboarding-checklist](agents/skills/iswc-crm-foundation/references/06-onboarding-checklist.md) — 06 — Lista de verificacion de un onboarding
- [SKILL](agents/skills/iswc-diagramas-enriquecidos/SKILL.md) — Convenciones para dibujar diagramas enriquecidos con el kit ISWC (rutas ilustradas de endpoints: flujo con carriles + clases + tablas del DER + componentes; y sus vistas restringidas de secuencia, DER y componentes). Usar al crear o modificar el editable JSON de un diagrama de un proyecto (ISS, ISW…), al agregar una ruta/EP a la documentación, al conectar un paso con una tabla, una clase o un sistema externo, o al revisar que un diagrama siga las convenciones homogéneas.
- [AGENTS](agents/skills/iswc-foundation/AGENTS.md) — AGENTS.md — la skill iswc-foundation (subproyecto)
- [SKILL](agents/skills/iswc-foundation/SKILL.md) — Estándar de creación y mantenimiento de APPS sobre el kit iswc-base (el «create-react-app» de ISWC, vanilla + web components + Deno). Usar al crear una app nueva (create-iswc-app), al añadir componentes, vistas o demos a una app ISWC, al escribir sus specs y pruebas WHAT, al actualizar pines o vendor del kit, al configurar build, gate de pruebas (Stagehand) o sync a entregable, o al alinear una app existente (ISW…) con el estándar. Todas las apps ISWC deben ser homogéneas: misma estructura, mismas tareas, mismas reglas.
- [TRIAJE-REFACTOR](agents/skills/iswc-foundation/TRIAJE-REFACTOR.md) — Triaje de refactor — el paso 0 del agente que arregla tests rojos
- [01-estructura](agents/skills/iswc-foundation/references/01-estructura.md) — 01 — Estructura de una app ISWC
- [02-deno-y-build](agents/skills/iswc-foundation/references/02-deno-y-build.md) — 02 — Deno, tareas y build
- [03-registro-y-carga](agents/skills/iswc-foundation/references/03-registro-y-carga.md) — 03 — Registro y carga de componentes
- [04-estilos](agents/skills/iswc-foundation/references/04-estilos.md) — 04 — Estilos SCSS
- [05-zod-y-tipos](agents/skills/iswc-foundation/references/05-zod-y-tipos.md) — 05 — Zod y tipos
- [06-pines-y-vendor](agents/skills/iswc-foundation/references/06-pines-y-vendor.md) — 06 — Pines y vendor del kit
- [07-pruebas-y-gate](agents/skills/iswc-foundation/references/07-pruebas-y-gate.md) — 07 — Pruebas, Stagehand y gate
- [08-sync-entregable](agents/skills/iswc-foundation/references/08-sync-entregable.md) — 08 — Sync a entregable (mirror → entregable)
- [09-alinear-app](agents/skills/iswc-foundation/references/09-alinear-app.md) — 09 — Alinear una app existente al estándar
- [10-iconos](agents/skills/iswc-foundation/references/10-iconos.md) — "10 — Íconos: localStorage, web publicada o API (sin mapa)"
- [11-stagehand](agents/skills/iswc-foundation/references/11-stagehand.md) — "11 — Stagehand compartido: proveedores LLM, generador con fallback y destino por protocolo"
- [12-jueces](agents/skills/iswc-foundation/references/12-jueces.md) — "Jueces de calidad: JEV y LLM (estándar entre apps)"
- [13-crear-app](agents/skills/iswc-foundation/references/13-crear-app.md) — 13 — create-iswc-app en detalle
- [14-herramientas-de-test](agents/skills/iswc-foundation/references/14-herramientas-de-test.md) — "14 — Herramientas de test: qué usar y cuándo (guía para agentes)"
- [15-spa-y-paginas-sueltas](agents/skills/iswc-foundation/references/15-spa-y-paginas-sueltas.md) — SPA, páginas sueltas, loader/plugin y deberes transversales de una app SaaS
- [16-patrones-de-producto](agents/skills/iswc-foundation/references/16-patrones-de-producto.md) — 16 — Patrones de producto (lo que el CRM enseño al kit)
- [17-demo-compartida](agents/skills/iswc-foundation/references/17-demo-compartida.md) — "17 — La demo de una app: el armazón compartido de iswc-base"
- [17-protocolo-plugins](agents/skills/iswc-foundation/references/17-protocolo-plugins.md) — Protocolo paso a paso para sacar un grupo de componentes de iswc-base a su propio repo-plugin (lib ISWC) y volver a consumirlo por el loader. Escrito para agentes de razonamiento bajo (Nemotron): sin decisiones de diseño, solo pasos y verificaciones.
- [18-crear-lib](agents/skills/iswc-foundation/references/18-crear-lib.md) — Cómo crear una LIB (plugin) ISWC con create-iswc-lib, cómo mover dominios del núcleo a esa LIB con migrar-a-plugin y cómo calibrar con comparar-estructura. Tabla app vs lib. Escrito para agentes que ejecutan comandos y verifican.
- [19-triggers-testall](agents/skills/iswc-foundation/references/19-triggers-testall.md) — 19 — Triggers del gate: `test:all --trigger` y el triaje de refactor
- [README](agents/skills/iswc-foundation/references/README.md) — Referencias de iswc-foundation
- [templates-lib](agents/skills/iswc-foundation/templates-lib/.md) — Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`
- [AGENTS](agents/skills/iswc-foundation/templates-lib/AGENTS.md) — Punto de entrada para cualquier agente. LIB (plugin) de web components sobre el kit **iswc-base**, creada con
- [labs](agents/skills/iswc-foundation/templates-lib/labs/.md) — Los labs son experimentos que no forman parte del kit: miden, comprueban o enseñan algo puntual.
- [30-galeria-y-estilos](agents/skills/iswc-foundation/templates-lib/specs/foundation/30-galeria-y-estilos.md) — Alcance: la galería (la SPA de la demo) y los estilos propios de la LIB. Fuera: el comportamiento de cada
- [AGENTS](agents/skills/iswc-foundation/templates/AGENTS.md) — Punto de entrada para cualquier agente. App de web components sobre el kit **iswc-base**, creada con
- [README](agents/skills/iswc-foundation/templates/README.md) — App de web components (vanilla, sin framework) sobre el kit
- [FOUNDATION](agents/skills/iswc-foundation/templates/specs/FOUNDATION.md) — Prompt guía para lanzar agentes HOW «ciegos» que reconstruyan `src/` y `view/` SOLO a partir de
- [README](agents/skills/iswc-foundation/templates/specs/README.md) — Normativo**: `FOUNDATION.md`, `W2H.md` y `foundation/`.
- [W2H](agents/skills/iswc-foundation/templates/specs/W2H.md) — Pasos que sigue el agente que cambia __TITULO__ para dejar `specs/foundation/` al día, con foco en
- [especificar-what](agents/skills/iswc-foundation/templates/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [10-plataforma](agents/skills/iswc-foundation/templates/specs/foundation/10-plataforma.md) — Alcance: qué es __TITULO__, cómo arranca la página, las tareas de Deno, el build a `dist/cdn/` y los
- [20-componentes-y-vistas](agents/skills/iswc-foundation/templates/specs/foundation/20-componentes-y-vistas.md) — Alcance: cómo se define un componente `__PREFIJO__-*`, cómo se registra, cómo se define una vista
- [70-pruebas-gate-y-sync](agents/skills/iswc-foundation/templates/specs/foundation/70-pruebas-gate-y-sync.md) — Alcance: el sistema común de pruebas del kit, la batería `test:all` y el sync al entregable.
- [README](agents/skills/iswc-foundation/templates/specs/foundation/README.md) — Desde estas specs se reconstruye la app (`../FOUNDATION.md`); se mantienen con
- [_BRIEF](agents/skills/iswc-foundation/templates/specs/foundation/_BRIEF.md) — Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder
- [README](agents/skills/iswc-foundation/templates/specs/iswc/README.md) — Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/agents/skills/iswc-foundation`). Son el
- [actualizar-pin](agents/skills/iswc-foundation/templates/specs/iswc/actualizar-pin.md) — Subir el kit iswc-base a otro SHA en una app ISWC (pin congelado + vendor + gate). Úsala para alinear la app con la última versión del kit, periódicamente.
- [demo-componente](agents/skills/iswc-foundation/templates/specs/iswc/demo-componente.md) — Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
- [nueva-vista](agents/skills/iswc-foundation/templates/specs/iswc/nueva-vista.md) — Crear una vista view/<v>/ en una app ISWC (shell, página aislada, demo, utils y registro). Úsala cuando nace un dominio nuevo de la app.
- [nuevo-componente](agents/skills/iswc-foundation/templates/specs/iswc/nuevo-componente.md) — Crear un componente __PREFIJO__-* en una app iswc. Úsala cada vez que nace una pieza visible nueva o se migra una existente al estándar.
- [__PREFIJO__-app](agents/skills/iswc-foundation/templates/src/js/components/__PREFIJO__/__PREFIJO__-app.md) — Shell de __TITULO__. Úsalo una sola vez, en index.html; monta la barra y el shell de la vista activa.
- [README](agents/skills/iswc-foundation/templates/view/hola/README.md) — Vista autocontenida del estándar iswc-foundation. Reemplázala por la primera vista real de
- [__PREFIJO__-hola-mundo](agents/skills/iswc-foundation/templates/view/hola/components/__PREFIJO__-hola-mundo.md) — Título «Hola mundo». Referencia mínima de un componente del estándar iswc-foundation; úsalo como molde.
- [__PREFIJO__-hola](agents/skills/iswc-foundation/templates/view/hola/components/__PREFIJO__-hola.md) — Pantalla de bienvenida de __TITULO__ (shell de la vista `hola`). Úsala como referencia de un shell de vista hecho con piezas del kit, con un modal.
- [SKILL](agents/skills/iswc-migrar-plugin/SKILL.md) — Separar un grupo de componentes de iswc-base a su propio repo-plugin y volver a consumirlo por el loader, siguiendo el protocolo 17 al pie de la letra. Usar en cualquier encargo que diga «plugin», «separar», «mover componentes a», «iswc-datos» o «iswc-medios». Pasos fijos, sin decisiones de diseño.
- [SKILL](agents/skills/iswc-server-api-docs/SKILL.md) — Alias. Esta skill se absorbió en `iswc-server` (sección «La página de la API»): no se mantiene aquí. Usar `iswc-server` para el perfil `server` y su página `GET /api/docs`.
- [SKILL](agents/skills/iswc-server/SKILL.md) — Estándar transversal para proyectos SERVER que consumen el kit (ISS): vendor y pines, pruebas con cooldown, jueces, sync al entregable, Zod y la guía de herramientas de test. Nada de componentes, estilos, íconos ni build de front. Usar al alinear o mantener una API/backend que trae piezas del kit por vendor (perfil `server`).

## Briefs

- [refactor-plugins](briefs/refactor-plugins/.md) — Un brief por tarea del plan [`../../../planes/REFACTOR-PLUGINS.md`].
- [T0-crear-master-iswc-full](briefs/refactor-plugins/T0-crear-master-iswc-full.md) — "T0 — Crear el master iswc-full"
- [T1-alinear-checkout-nucleo](briefs/refactor-plugins/T1-alinear-checkout-nucleo.md) — "T1 — Alinear el checkout del nucleo con origin/main"
- [T10-mapa-ecosistema-y-docs](briefs/refactor-plugins/T10-mapa-ecosistema-y-docs.md) — "T10 — Mapa del ecosistema y documentacion"
- [T2-traer-repos-dominio](briefs/refactor-plugins/T2-traer-repos-dominio.md) — "T2 — Traer los repos de dominio al estudio"
- [T3-ratificar-categorias-y-mapa](briefs/refactor-plugins/T3-ratificar-categorias-y-mapa.md) — "T3 — Ratificar las 3 categorias y el mapa de repos"
- [T4-crear-lib-iswc-ui](briefs/refactor-plugins/T4-crear-lib-iswc-ui.md) — "T4 — Crear la LIB iswc-ui"
- [T5-mover-dominios-a-iswc-ui](briefs/refactor-plugins/T5-mover-dominios-a-iswc-ui.md) — "T5 — Mover los 8 dominios de interfaz a la LIB iswc-ui"
- [T6-frontera-nucleo-por-tag](briefs/refactor-plugins/T6-frontera-nucleo-por-tag.md) — "T6 — Convertir los 8 imports de la frontera del nucleo en peticiones por tag"
- [T7-registrar-iswc-ui-en-el-kit](briefs/refactor-plugins/T7-registrar-iswc-ui-en-el-kit.md) — "T7 — Registrar iswc-ui en el kit"
- [T8-publicar-y-pinear](briefs/refactor-plugins/T8-publicar-y-pinear.md) — "T8 — Publicar la LIB iswc-ui y pinearla en los consumidores"
- [T9-gate-y-limpieza](briefs/refactor-plugins/T9-gate-y-limpieza.md) — "T9 — Gate en verde y limpieza"

## Herramientas y scripts

- [ARQUITECTURA](agents/ARQUITECTURA.md) — La arquitectura final del ecosistema ISWC: el kit (nucleo), las LIBs de dominio y las APPs, con su estado real (publicados y con su SHA), el arbol final y el flujo de carga por loader plugin.
- [AGENTS](agents/filosofia/iswc-base/AGENTS.md) — AGENTS.md — Cerebro de agentes para ISWC
- [README](agents/filosofia/iswc-base/README.md) — ISWC
- [AGENTS](agents/filosofia/iswc-diagrams/AGENTS.md) — AGENTS.md — ISWC Diagrams
- [README](agents/filosofia/iswc-diagrams/README.md) — ISWC Diagrams (iswd-)
- [scripts](agents/scripts/.md) — Las herramientas de los agentes del meta repo ISWC: re-anclaje de enlaces y verificación de la estructura (submódulos y CDN), con --ayuda, salida JSON y códigos 0/1/2.

## Subproyectos

- [base](base/.md) — Las bases del ecosistema ISWC viven aquí de **dos maneras** (cambió el 4-dic-2026, cuando se consolidaron) y,
- [CONSOLIDACION](base/CONSOLIDACION.md) — Fecha: 2026-12-10. Repos nuevos (públicos, Jeff-Aporta): `iswc-ui-kit`, `iswc-data-kit`, `iswc-docs-kit`.
- [REFACTOR-PLUGINS](planes/REFACTOR-PLUGINS.md) — Arquitectura destino, las 3 categorias, el mapa de repos, el mecanismo del loader y la tabla de tareas T0..T10.
- [registro](registro/.md) — Copia del registro de plugins del kit (que plugin trae cada tag, de que repo y con que SHA). La fuente unica es el kit: base/is-webcomponents/scripts/plugins.json.

## Documentación

- [índice](.md) — Meta repo del ecosistema ISWC: **une el kit y las apps en un solo sitio** y contiene la **capa de agentes
- [INFORME-REFACTOR-PLUGINS](INFORME-REFACTOR-PLUGINS.md) — Que se encontro, donde estaba, que dice y que falta. La base factual del plan REFACTOR-PLUGINS.md.

## Excepciones

- `base/` no se mueve: `base/` son los repos base del ecosistema (el kit y la app de diagramas), añadidos como submódulos git: su ruta y sus pines son contrato con el CDN del kit y con el clon del meta repo. No se mueven ni se editan desde aquí; se actualiza el puntero (el SHA que fija el submódulo).

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

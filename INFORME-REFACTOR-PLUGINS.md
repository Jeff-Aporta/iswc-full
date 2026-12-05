---
title: "INFORME — Refactor del kit ISWC a sistema de plugins"
description: "Que se encontro, donde estaba, que dice y que falta. La base factual del plan REFACTOR-PLUGINS.md."
tags: [iswc, plugins, refactor, informe]
---

# INFORME — Refactor del kit ISWC a sistema de plugins

Fecha del trabajo: **5-dic-2026**. Nodo: PC (Windows). Encargado por el autor el 4-dic-2026.
Todo lo de aqui esta **verificado con comandos** sobre las carpetas de esta maquina; donde no algo
existe, se dice que no existe.

> Las rutas de este informe son **literales de este PC** (prueba puntual, 5-dic-2026). Los ficheros
> que se versionan para los agentes (el plan y los briefs) usan el marcador `<raiz-local>` del
> estandar, porque el guardian `W-HERM-01` prohibe meter rutas de maquina en lo versionado.

---

## 0. Resumen ejecutivo

1. **El plan de migracion de Claude SI existe** y esta escrito: es el **protocolo 17**, en
   `agents/skills/iswc-foundation/references/17-protocolo-plugins.md`. La version vigente esta en el
   checkout mas nuevo del kit (`D:/VPS/projs/avatar/_iswc`, 307 lineas, 4-dic).
2. **El script `create-iswc-lib` SI existe**: `agents/skills/iswc-foundation/tools/create-iswc-lib.ts`
   (353 lineas), ejecutable por Deno desde CDN (`raw.githubusercontent.com/.../create-iswc-lib.mjs`).
   Su hermano `migrar-a-plugin.mjs` hace la mudanza de dominios de forma determinista.
3. **El `create-iswc-lib` NO esta en los repos que el autor nombro** (`iswc-full`, `iswc-base`,
   `iswc-diagrams`, `muestralo-full`): esta en el checkout `D:/VPS/projs/avatar/_iswc`, que es
   **otro checkout del mismo repo** (`Jeff-Aporta/is-webcomponents`) y el mas avanzado.
4. **El protocolo 17 YA SE EJECUTO** para 3 dominios: `charts`+`data-viz` -> `iswc-diagrams`,
   `data` -> `iswc-datos`, `media`+`files`+`pdf-viewer` -> `iswc-medios`. Los 3 repos existen y
   estan publicados y registrados en el kit.
5. **Las 3 categorias ya estan decididas por el autor** (protocolo 17, seccion 1):
   `iswc-diagrams`, `iswc-datos`, `iswc-medios`.
6. **Lo que NO se ha hecho**: sacar del nucleo los **11 dominios que quedan** (144 componentes).
   Ahi es donde esta el trabajo real que pide el autor.
7. **`iswc-full` esta VACIA** (0 ficheros, creada el 4-dic 12:23). Es el master que hay que crear.
8. **El checkout local de `iswc-base` esta VIEJO** (`a9287d5d`, con 39 ficheros modificados) frente
   al master real (`95ee962f`). Por eso parece que la migracion no se ha hecho: **si se ha hecho**.
9. **La carpeta `agents/` que pide el autor para `iswc-base` YA EXISTE** en el kit actual
   (commit `33a5f265 chore(agents): el repo iswc-base pasa al estandar agents/`), pero **no** en el
   checkout local viejo.
10. **El mayor riesgo tecnico** (medido, no supuesto): los 11 dominios del nucleo forman un **grafo
    fuertemente conexo** (`layout <-> feedback <-> code`, `actions <-> layout <-> forms`,
    `helpers <-> forms`). Partirlos en varios plugins **no** es posible sin convertir 8 imports
    estaticos en peticiones por tag.

---

## A. Donde estaba el plan de Claude y que dice

### A.1 El plan: el **protocolo 17**

| Que | Donde | Tamano |
|---|---|---|
| Version vigente (4-dic-2026) | `D:/VPS/projs/avatar/_iswc/agents/skills/iswc-foundation/references/17-protocolo-plugins.md` | 307 lineas |
| Version anterior (1-dic-2026) | `D:/VPS/transversales/iswc-base/skills/iswc-foundation/references/17-protocolo-plugins.md` | 12 217 bytes |
| Copia en el worktree | `D:/VPS/_wt-iswc-trigger/skills/iswc-foundation/references/17-protocolo-plugins.md` | 15 850 bytes |

Frontmatter (lineas 1-7 de la version vigente):

> ```
> name: protocolo-plugins
> description: Protocolo paso a paso para sacar un grupo de componentes de iswc-base a su propio repo-plugin (lib ISWC) y volver a consumirlo por el loader. Escrito para agentes de razonamiento bajo (Nemotron): sin decisiones de diseño, solo pasos y verificaciones.
> title: "17 — Protocolo: separar componentes de iswc-base en un plugin"
> ```

La **seccion 1** es la que define las 3 categorias (lineas 85-100), textual:

> ```
> | Orden | Repo (GitHub `Jeff-Aporta/…`) | Carpeta local | Dominios que se mueven desde `iswc-base/src/components/` | Depende de |
> | 1 | `iswc-diagrams` (YA EXISTE y ya publica los gráficos) | …\iswc-diagrams | `charts/`, `data-viz/` | iswc-base |
> | 2 | `iswc-datos` | …\iswc-datos | `data/` | iswc-base, iswc-diagrams |
> | 3 | `iswc-medios` | …\iswc-medios | `media/` (MENOS `icon.*` e `icons.*`: el ícono es del núcleo), `files/`, `overlays/pdf-viewer.*` | iswc-base |
>
> **Estado final del ecosystema** (autor, 1-dic-2026): iswc-base repartido ÚNICAMENTE en 3 repos de dominio: iswc-diagrams
> (diagramas + gráficos), iswc-datos e iswc-medios. **Lo ejecutan sub-agentes MiniMax** (Nemotron quedó retirado: en las
> pruebas no completó el runbook). Toda carpeta o repo de prueba (pilotos, `*-piloto`, `iswc-diagrams2` de calibración) se borra al
> terminar la prueba; nunca quedan duplicados.
>
> Se queda en el núcleo (`iswc-base`): `actions`, `code`, `feedback`, `forms`, `helpers`, `isp`, `layout`, `navigation`,
> `overlays` (menos `pdf-viewer`), `preview`, y `media/icon*`.
>
> Prefijo de tags: **sigue siendo `iswc-`** (no se renombra nada). Prefijo del registrador del plugin: `iswd` (iswc-diagrams),
> `iswdt` (datos), `iswm` (medios).
> ```

**Reglas que no se rompen** (seccion 0, lineas 73-81) — citables:

> 1. **Nada se reescribe**: los componentes se MUEVEN tal cual (mismo `.ts`, `.scss`, `.md`, `.json`). Solo cambian rutas de
>    import y registros. Si sientes que hay que cambiar lógica de un componente, PARA y repórtalo.
> 2. **Los tags no cambian de nombre**: `iswc-bar-chart` sigue siendo `iswc-bar-chart`. Un consumidor que hace
>    `L.load('iswc-bar-chart')` debe seguir funcionando igual.
> 3. **El grafo es un árbol hacia iswc-base**: un plugin puede importar del núcleo (`@jeff-aporta/iswc-base/…`) y de un plugin
>    que esté ANTES en la tabla (por ejemplo `iswc-datos` usa los gráficos de `iswc-diagrams`). El núcleo NUNCA importa un plugin.
> 4. **Un componente = 4 archivos hermanos** ( `.ts` `.scss` `.md` `.json` ). Se mueven los 4 juntos, siempre.
> 5. **Todo pin es un SHA de 40 hex**. Nunca `@main`, `@latest` ni SHA corto.
> 6. **Nada en rojo**: cada paso termina con su verificación en verde antes de pasar al siguiente.

La seccion 2.1 (lineas 125-140) define el **registro de plugins**; la seccion 2.3 (lineas 164-172) dice donde
viven los componentes de un plugin: `src/js/components/<prefijo>/<dominio>/`, **no** `src/components/`.

### A.2 Los runbooks (el COMO) y el verificador

En el mismo checkout del kit (`D:/VPS/projs/avatar/_iswc/agents/runbooks/`):

| Runbook | Que hace |
|---|---|
| `crear-lib-iswc.md` | crear una LIB con `create-iswc-lib`, migrar dominios con `migrar-a-plugin`, calibrar con `comparar-estructura` |
| `preparar-nucleo-para-plugins.md` | dejar el nucleo sin imports hacia plugins y registrar un plugin nuevo en el kit |
| `indices-ecosistema-iswc.md` | mantener `INDICE.md`, los bloques de las SKILL.md y el mapa `scripts/ecosistema.json` |
| `gate-verde-iswc-base.md`, `gate-verde-build-staging.md`, `gate-verde-fixtures-aislados.md` | el gate en verde (build, SCSS, fixtures) |

Ademas: `agents/skills/iswc-migrar-plugin/` (la skill con `verificar-plugins.mjs`, el verificador por paso)
y `agents/skills/iswc-foundation/TRIAJE-REFACTOR.md` (el paso 0 del agente que arregla tests rojos).

### A.3 El script `create-iswc-lib` — SI existe

Ruta: `D:/VPS/projs/avatar/_iswc/agents/skills/iswc-foundation/tools/create-iswc-lib.ts` (353 lineas,
18 963 bytes, 4-dic 2026 2:05 PM). Hay copias compiladas en
`dist/cdn/skills/iswc-foundation/tools/create-iswc-lib.mjs` (33 519 bytes) y en `dist/scripts/` y `dist/skills/`.

Su cabecera (lineas 1-29) dice, textual:

> ```
> /**
>  * create-iswc-lib — crea una LIB iswc (plugin del kit) nueva con el estándar iswc-foundation.
>  *
>  * Se ejecuta DIRECTO desde la URL (Deno no necesita descargar ni clonar nada) o desde un checkout local:
>  *   deno run -A --reload=https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/ \
>  *     https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/dist/cdn/skills/iswc-foundation/tools/create-iswc-lib.mjs mi-lib --prefijo=iswg --repo-lib=Jeff-Aporta/iswc-graficos
>  *   deno run -A agents/skills/iswc-foundation/tools/create-iswc-lib.ts ../mi-lib --prefijo=iswg --repo-lib=Jeff-Aporta/iswc-graficos
>  *
>  * Opciones:
>  *   --prefijo=<p>      prefijo de los tags del plugin (`<p>-…`). Default: primera palabra del nombre.
>  *   --titulo=<t>       título visible. Default: el nombre de la carpeta.
>  *   --repo-lib=<o/n>   repo de la LIB NUEVA (el que se publica). OJO: NO es `--repo`.
>  *   --puerto=<n>       puerto de `deno task serve`. Default 4300.
>  *   --sha=<sha40>      pin del kit. Default: el SHA desde el que corre esta herramienta
 *  *                      (el SHA de su URL, o `origin/main` del checkout local: siempre publicado).
>  *   --repo=<o/n>       repo DEL KIT (del que se copian las herramientas). Default Jeff-Aporta/is-webcomponents.
>  *   --host=<url>       sitio donde se publica la LIB (`deno.json` → `iswc.host`; base de `<html data-icons>`).
>  *   --kit-local=<r>    modo pruebas: usa el checkout local del kit como fuente (plantillas, vendor y URLs por
>  *                      `file://`). Para probar una plantilla sin publicar (el pin local puede ir por delante).
>  *
>  * Qué es una LIB: un repo propio que publica COMPONENTES del kit como plugin (`dist/cdn/plugin.json`,
>  * contrato `iswc-plugin/v1`; su registrador `dist/cdn/<prefijo>Loader.min.mjs` los registra en el loader).
>  * No tiene shell propio: su demo es la raíz (`index.html`) con el shell compartido del kit.
>  *
>  * Crea el esqueleto COMPLETO (registro de tags, base de componentes, Zod, SCSS, build con `?v=`, demo con el
>  * shell del kit, gate de pruebas con sus casos base, sync, specs WHAT sembradas, .gitignore, labs y workflow)
>  * y vendoriza las tools del kit al MISMO SHA del pin. Deja la LIB lista para `deno install` + `deno task build`.
>  */
> ```

Lo que **NO** hay: un `create-iswc-lib` en `iswc-full`, `iswc-base`, `iswc-diagrams` ni `muestralo-full`
(busqueda con `Get-ChildItem -Recurse -Filter '*create-iswc*'` en todo `D:/VPS`: solo aparecen el de
`D:/VPS/projs/avatar/_iswc` y el de `D:/VPS/projs/avatar/_paty`, que es solo `create-iswc-app`).
El gemelo `migrar-a-plugin.mjs` (el que hace la mudanza) tampoco esta en esos repos: vive en el kit.

### A.4 Lo que dice la propia documentacion del kit del estado de la migracion

- `src/cdn/loader.md` lineas 80-86: *"El kit reparte sus dominios en plugins (`iswc-diagrams`, `iswc-datos`, `iswc-medios`) y **los tags no cambian de nombre**"*.
- El `git log` del kit lo confirma con commits explicitos:
  `9a4bb303 feat(ecosistema): los graficos salen del nucleo a iswc-diagrams (protocolo 17, fila 1)`,
  `cf0525d6 feat(ecosistema): el dominio data sale del nucleo a la LIB iswc-datos (protocolo 17, fila 2)`,
  `b7fbc9cd feat(ecosistema): el dominio de medios sale del nucleo a la LIB iswc-medios (protocolo 17, fila 3)`.

---

## B. Inventario de componentes

### B.1 Que hay HOY en el nucleo (`iswc-base`)

Ojo: el checkout de `D:/VPS/transversales/iswc-base` esta en `a9287d5d`, **anterior** a las mudanzas.
El estado real es el de `origin/main` (`95ee962f`), medido con `git ls-files 'src/components/*'`:

| Dominio | Componentes (.ts) | Estado |
|---|---:|---|
| `forms` | 37 | en el nucleo |
| `layout` | 23 | en el nucleo |
| `feedback` | 19 | en el nucleo |
| `helpers` | 17 | en el nucleo (runtime) |
| `isp` | 15 | en el nucleo |
| `navigation` | 12 | en el nucleo |
| `actions` | 11 | en el nucleo |
| `overlays` | 4 | en el nucleo (menos `pdf-viewer`) |
| `preview` | 4 | en el nucleo (galeria del kit) |
| `code` | 1 | en el nucleo |
| `media` | 1 | solo `iswc-icon` (+ `icon-explorer`) |
| **TOTAL nucleo** | **144** (165 fichas .md) | |
| `charts` | 13 | **fuera** -> iswc-diagrams |
| `data-viz` | 2 | **fuera** -> iswc-diagrams |
| `data` | 14 tags | **fuera** -> iswc-datos |
| `media` (menos icon) + `files` + `pdf-viewer` | 23 tags | **fuera** -> iswc-medios |

Las 16 categorias del propio kit (`src/components/README.md`, tabla "Las categorias"):
`actions, charts, code, data, data-viz, diagrams, feedback, files, forms, helpers, isp, layout, media,
navigation, overlays, preview`.

### B.2 Que hay en `iswc-diagrams`

`D:/VPS/transversales/iswc-diagrams` esta en `43cfabb`, **por detras** de `origin/main` (`2729f81`).
Medido en `origin/main`:

| Carpeta | Ficheros .ts | Tags |
|---|---:|---|
| `src/js/components/iswd/charts/` | 13 | `iswc-chart, iswc-bar-chart, … iswc-waterfall-chart` (motor de graficos del kit) |
| `src/js/components/iswd/data-viz/` | 2 | `iswc-heatmap, iswc-maps, iswc-map-marker` |
| `view/vistas/components/` | 17 | `iswd-flowchart, iswd-sequence-diagram, iswd-class-diagram, iswd-er-diagram, …` |
| `view/editores/components/` | 1 | `iswd-er-editor` |
| `view/estudio/` | 1 app | `iswd-diagram-view-app`, `iswd-diagram-edit-app` |
| **TOTAL** | **34** | **35 tags registrados en el kit** |

### B.3 Lo que dice el registro de plugins del kit (`scripts/plugins.json`)

Fuente: `D:/VPS/projs/avatar/_iswc/scripts/plugins.json` (leido con `ConvertFrom-Json`):

| `app` | repo | prefijo | tags | sha (pin) |
|---|---|---|---:|---|
| `diagrams` | `Jeff-Aporta/iswc-diagrams` | `iswd-` | 35 | `1d56c75e0b649046728e04ec0acde4d71659607b` |
| `iswc-datos` | `Jeff-Aporta/iswc-datos` | `iswdt-` | 14 | `d4b658163bbc08b55cec901f9caa22138ac1ff0f` |
| `iswc-medios` | `Jeff-Aporta/iswc-medios` | `iswm-` | 23 | `8c1223cd194bbe6375ba0ba73200888e4470852f` |
| `crm` | `Jeff-Aporta/muestralo-crm` | `crm-` | 26 | `1f91ea4d08800253ef0e45d57bf1ede87406750b` |
| `muestralo-cli` | `Jeff-Aporta/muestralo-cli` | `m2-` | 25 | `d00efe6118e343a3d133c983d6500f721bb8a9ff` |

### B.4 El grafo de dependencias entre dominios del nucleo (medido, no supuesto)

Registrando todos los `components/<dominio>/` que aparece en los `.ts` del nucleo:

```
actions   -> feedback, layout
code      -> feedback
feedback  -> actions, code, helpers
forms     -> actions(3), helpers
helpers   -> actions, core, forms, layout
isp       -> actions(8), forms(10), layout(8)
layout    -> actions(5), code(2), feedback(5), forms(5), helpers, navigation(5)
navigation-> forms(2)
overlays  -> code, layout
preview   -> code, layout(3), navigation
```

**El nucleo es un unico componente fuertemente conexo**: hay ciclos (`layout→feedback→actions→layout`,
`helpers→forms→helpers`, `layout→feedback→code→feedback`). Partir los dominios en plugins
**separados** obligaria a convertir esos imports en peticiones por tag; partirlos en **un solo plugin**
los deja dentro del mismo repo (un plugin puede importarse a si mismo) y solo obliga a arreglar la
frontera del nucleo.

Los 8 imports **estaticos** que cruzan la frontera nucleo -> dominios que se van (medidos):

| Fichero del nucleo | Importa (dominio destino) |
|---|---|
| `src/components/helpers/lightbox.ts` | `actions/share-button` |
| `src/components/helpers/md-editor.ts` | `forms/switch`, `layout/dialog` |
| `src/components/preview/examples-carousel.ts` | `layout/card`, `navigation/tab-group` |
| `src/components/preview/playground.ts` | `code/code`, `layout/details`, `layout/preview-controls` |

Es el mismo trabajo que ya hizo la seccion 2 del protocolo 17 (lineas 102-123) para `md-docs-vault.ts`,
`catalogo-gen.ts` y `spreadsheet.ts`: cambiar el `import` por `static deps = […]` o por
`iswcLoader.ensure('<tag>')`.

---

## C. El mecanismo del loader (como enruta el core)

Todo esto esta en `src/cdn/loader.md` del kit (documentado) y en `src/cdn/loader-plugin.ts` (codigo).

**Carga explicita de un plugin** (`loader.md` lineas 45-78):

> ```js
> const diagramas = await L.loadPlugin({
>   app: 'diagrams', repo: 'Jeff-Aporta/iswc-diagrams',
>   sha: '<commit de 40 hex>', prefijo: 'iswd-',
>   tags: ['iswd-flowchart'],
> });
> await L.ensure('iswd-sequence-diagram');   // un tag del plugin se pide igual que uno propio
> await L.observar();                        // y el autoloader ya pide tambien los iswd-* que aparezcan
> L.getPlugins();
> ```

> *El kit solo enruta*: no conoce rutas, manifiestos ni archivos de la app, y la versión de la app no depende de la del kit.

**Tags de un plugin pedidos como tags del kit** (`loader.md` lineas 80-113) — es el mecanismo que
permite que `iswc-meta-list` (que vive en `iswc-datos`) se pida igual que un componente del core:

> ```
> await L.load('iswc-meta-list');    // el loader ve el tag en el registro, carga el plugin y su tag
> await L.ensure('iswc-ag-grid');     // lo mismo con ensure (define el elemento y espera)
> ```
>
> Qué hace: (1) el tag no está en el catálogo del kit ni entre los tags ya registrados → se pide `plugins.json` (en la raíz
> del CDN del kit, con su `?v=` si el origen es mutable); (2) el registro dice de qué plugin es (repo, SHA de 40 hex y
> prefijo) → el enrutador importa el loader de ese plugin (`loadPlugin`), que registra sus tags; (3) el tag se carga como
> cualquier otro.

> El registro del kit vive en `scripts/plugins.json` (la misma lista que vigila `deno task shas`) y el build publica su parte
> pública en `dist/cdn/plugins.json`. **El SHA de cada plugin vive en un solo sitio**: el registro.

**Contrato `iswc-plugin/v1`** (`loader.md` lineas 115-154): cada plugin publica en su `dist/cdn/`:

| Fichero | Quien lo escribe | Para que |
|---|---|---|
| `<prefijo>Loader.min.mjs` | `construirApp` | el registrador de la app (`registerApp`); lo importa `loadPlugin` |
| `plugin.json` | `construirApp({ …, plugin: { app, repo, titulo?, registra? } })` | metadato para herramientas; **el enrutador no lo lee** |
| `deps.json`, `_chunks/`, `*.min.mjs` | `construirApp` | los modulos y el cierre |

Y el caso de los tags ajenos al prefijo (`registra`): un plugin del ecosistema publica tags `iswc-*` con
prefijo `iswd-`/`iswdt-`/`iswm-`; por eso `loadPlugin` acepta `registra`, y el build falla si un tag
ajeno al prefijo no esta declarado (linea 143: *"el **build** acepta ese tag (sin la lista, falla: un tag ajeno al
prefijo no se publica a escondidas)"*).

**Hermeticidad** (linea 153): *"el plugin se consume **solo por CDN con SHA** … nunca rutas locales entre repos"*.

---

## D. Estado real de las carpetas (5-dic-2026)

| Carpeta | Estado | Nota |
|---|---|---|
| `D:/VPS/transversales/iswc-full` | **VACIA** (0 ficheros), creada 4-dic 12:23 | hay que crearla (es el master) |
| `D:/VPS/transversales/iswc-base` | checkout de `Jeff-Aporta/is-webcomponents` en `a9287d5d`, **39 ficheros modificados sin commitear** | **VIEJO**: le faltan 100+ commits, incluidas las mudanzas |
| `D:/VPS/projs/avatar/_iswc` | el mismo repo en `95ee962f`, **limpio** | **es el master real**: ya tiene `agents/`, el registro de plugins y el nucleo sin los 3 dominios |
| `D:/VPS/transversales/iswc-diagrams` | en `43cfabb`, atrasado frente a `origin/main` (`2729f81`) | `origin/main` ya tiene `charts/` y `data-viz/` |
| `iswc-datos`, `iswc-medios` | **NO existen en este PC** | solo en GitHub y en el VPS |
| `D:/VPS/transversales/muestralo-full` | `muestralo-full` en `679665d` | es el **modelo** del master: `agents/`, `base/`, `plantillas/`, `registro/`, `apps/` |
| `D:/VPS/_wt-iswc-trigger` | worktree del kit en `552b78f5` (detached) | checkout de otro agente: no tocar |

`git worktree list` del kit: `D:/VPS/transversales/iswc-base a9287d5d [main]` y `D:/VPS/_wt-iswc-trigger 552b78f5 (detached HEAD)`.

### La carpeta `agents/` que pide el autor

**Ya existe** en el kit actual (`95ee962f`), commit `33a5f265 chore(agents): el repo iswc-base pasa al
estandar agents/ (specs, skills y runbooks bajo agents/)`:

```
agents/
  runbooks/   crear-lib-iswc · preparar-nucleo-para-plugins · indices-ecosistema-iswc · gate-verde-* · modulo-compartido-deno-utils
  scripts/    (README + .gitkeep)
  skills/     iswc-base · iswc-foundation · iswc-migrar-plugin · build-component · is-cdn-install · iswc-crm-foundation ·
              iswc-diagramas-enriquecidos · iswc-server · document-component · iswc-server-api-docs
  specs/      adr · componentes · cdn · constitution · constraints · documentacion · flujo-sdd · iconos · lessons ·
              testing · iswc-refactor-plan · iswc-refactor-f6 · paridad-webawesome + app-shell, commons, diagramas,
              ecosistema, galeria, health, herramientas, plantillas, repo, typescript, urls-cortas
```

El **modelo** para el master es `muestralo-full` (`agents/ARQUITECTURA.md` + `agents/specs/` +
`agents/runbooks/` + `agents/scripts/`), con su `PLAN-REORGANIZACION.md` (`agents/specs/PLAN-REORGANIZACION.md`, 117 lineas)
y `.gitmodules` para las bases.

---

## E. Lo que NO existe (dicho claro)

- **No hay** ningun `PLAN*.md`, `MIGRACION.md` ni carpeta `planes/` / `briefs/` en
  `iswc-full`, `iswc-base`, `iswc-diagrams` ni `muestralo-full` con este contenido. El plan de
  Claude es el **protocolo 17**, que es una *skill* (`agents/skills/iswc-foundation/references/`), no un
  `planes/`.
- **No hay** `plans/` ni `briefs/` en `muestralo-full`: el plan del autor esta en
  `muestralo-full/agents/specs/PLAN-REORGANIZACION.md` y el indice en `agents/ARQUITECTURA.md`.
- **No existe** la carpeta `C:/Users/jeffr/.dsh/repos/dsh-agentes/briefs` en este PC. El repo
  `dsh-agentes` esta **sincronizado a medias**: se leen `AGENTS.md` y `agents/specs/`, pero los
  directorios `briefs/`, `planes/`, `nodos/` y `herramientas/` **no existen** (hay artefactos de
  una sincronizacion rota: carpetas `%SystemDrive%` y `Microsoft`).
- **No existe** todavia ningun `iswc-ui` (el repo que propone este plan): no hay `Jeff-Aporta/iswc-ui`.

---

## F. Conclusiones

1. El trabajo de Claude **existe y esta a medio camino**: el plan es el protocolo 17, el script es
   `create-iswc-lib` (+ `migrar-a-plugin`), el verificador es `verificar-plugins.mjs`, y 3 de los
   plugins ya estan publicados.
2. Lo que falta es (a) el **master `iswc-full`**, (b) **sacar los 11 dominios restantes del nucleo**,
   (c) la **carpeta `agents/` en el checkout local** (ya existe en el master real), y (d) **traer
   `iswc-datos` y `iswc-medios` a este PC**.
3. La decision que hay que tomar (y que el plan propone) es **en que repo van los 11 dominios
   restantes**. La tecnica impone la respuesta: **un solo repo nuevo** (`iswc-ui`), porque los dominios
   del nucleo son un grafo fuertemente conexo.

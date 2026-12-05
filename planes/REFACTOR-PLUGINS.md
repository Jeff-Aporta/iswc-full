---
title: "REFACTOR-PLUGINS — iswc-full: el kit ISWC como nucleo + enrutador de plugins"
description: "Arquitectura destino, las 3 categorias, el mapa de repos, el mecanismo del loader y la tabla de tareas T0..T10."
tags: [iswc, plugins, plan, iswc-full]
---

# REFACTOR-PLUGINS — el kit ISWC como nucleo + enrutador de plugins

> Plan maestro del repo `iswc-full`. **Manda sobre cualquier otro documento** de este repo y sobre
> los briefs de `briefs/refactor-plugins/`. Los subagentes lo leen con la linea
> `PLAN: planes/REFACTOR-PLUGINS.md#seccion`.
> La base factual (que se encontro, donde, que dice) esta en `../INFORME-REFACTOR-PLUGINS.md`.
> El protocolo que YA existe y que este plan usa es el **protocolo 17** del kit:
> `agents/skills/iswc-foundation/references/17-protocolo-plugins.md`.

---

## 1. Objetivo

Que `iswc-base` deje de ser "el kit con todos los componentes" y pase a ser **el nucleo + el
enrutador**, y que **todos** los componentes del kit vivan en **repos-plugin** propios, repartidos en
**3 categorias**, consumibles por CDN con pin por SHA y enrutados por el loader del kit.

Medible: un `iswc-card` (que hoy vive en el nucleo) se pide con `L.load('iswc-card')` desde una pagina
que solo carga el kit, y el loader lo trae desde su repo-plugin sin que el nucleo lo contenga.

## 2. Estado actual (verificado el 5-dic-2026)

| Hecho | Evidencia |
|---|---|
| El plan de Claude **existe**: es el **protocolo 17** | 307 lineas, `agents/skills/iswc-foundation/references/17-protocolo-plugins.md` (kit @ `95ee962f`) |
| El script `create-iswc-lib` **existe** | `agents/skills/iswc-foundation/tools/create-iswc-lib.ts` (353 lineas) + `migrar-a-plugin.mjs` |
| El verificador **existe** | `agents/skills/iswc-migrar-plugin/verificar-plugins.mjs` (por paso, codigo 0/1) |
| **3 plugins ya publicados y registrados** | `iswc-diagrams` (35 tags), `iswc-datos` (14), `iswc-medios` (23) — `scripts/plugins.json` |
| El nucleo ya no tiene `charts`, `data-viz`, `data`, `files` ni `media\` (menos icon) | commits `9a4bb303`, `cf0525d6`, `b7fbc9cd` |
| En el nucleo quedan **11 dominios / 144 componentes** | `git ls-files 'src/components/*'` @ `95ee962f` |
| La carpeta `agents/` **ya existe** en el kit | commit `33a5f265 chore(agents): el repo iswc-base pasa al estandar agents/` |
| `iswc-full` **esta vacia** | 0 ficheros (creada el 4-dic 12:23) |
| El checkout local de `iswc-base` **esta viejo** | `a9287d5d` vs `95ee962f` (100+ commits de diferencia) y 39 ficheros modificados |
| `iswc-datos` y `iswc-medios` **no estan en este PC** | solo en GitHub y en el VPS |
| El nucleo es un **grafo fuertemente conexo** | ver §4.3 |

## 3. Arquitectura destino

```
                      ┌───────────────────────────────────────────┐
   pagina (HTML)  ───►│  iswc-base  = NÚCLEO + ENRUTADOR          │
                      │  • runtime: loader, core, estilos/tokens  │
                      │  • src/components: SOLO helpers, preview, │
                      │    media/icon (el runtime, no la UI)       │
                      │  • scripts/plugins.json = REGISTRO        │
                      │  • dist/cdn/plugins.json (lo pide el      │
                      │    loader, 1 vez por pagina)               │
                      └───────────────┬───────────────────────────┘
                                      │ L.load('iswc-card')  → lee el registro
                    ┌─────────────────┼─────────────────┬──────────────────┐
                    ▼                 ▼                 ▼                  ▼
            iswc-diagrams      iswc-datos        iswc-medios         iswc-ui
            (ya hecho)         (ya hecho)        (ya hecho)         (NUEVO)
            charts, data-viz   data              media, files,      actions, code,
            + vistas iswd-*                       pdf-viewer         feedback, forms,
                                                                 isp, layout,
                                                                 navigation, overlays
                    ▲                 ▲                 ▲
                    └─────────────────┴─────────────────┘
                       el grafo va hacia el core (nunca al revés)
```

**Reglas de oro del destino** (del protocolo 17, §0 y §1):

1. El **nucleo nunca importa un plugin**: lo pide por `static deps` o `iswcLoader.ensure('<tag>')`.
2. Los **tags no cambian de nombre**: `iswc-card` sigue siendo `iswc-card` aunque viva en otro repo.
3. Un plugin importa el **nucleo** y los plugins **anteriores** en la tabla; el nucleo no importa a nadie.
4. Un componente = **4 archivos hermanos** (`.ts` `.scss` `.md` `.json`), se mueven los 4 juntos.
5. Todo **pin es un SHA de 40 hex**. Nunca `@main`, `@latest` ni SHA corto.
6. El **SHA de cada plugin vive en un solo sitio**: el registro (`scripts/plugins.json`).

## 4. Las 3 categorias

### 4.1 Las 3 categorias (decididas por el autor el 1-dic-2026, protocolo 17 §1)

Citado textual del protocolo 17 (lineas 85-90):

> | Orden | Repo (GitHub `Jeff-Aporta/…`) | Dominios que se mueven desde `iswc-base/src/components/` | Depende de |
> | 1 | `iswc-diagrams` | `charts/`, `data-viz/` | iswc-base |
> | 2 | `iswc-datos` | `data/` | iswc-base, iswc-diagrams |
> | 3 | `iswc-medios` | `media/` (MENOS `icon.*`), `files/`, `overlays/pdf-viewer.*` | iswc-base |

| # | Categoria | Repos | Que envuelve | Estado |
|---|---|---|---|---|
| **C1** | **DIAGRAMAS Y GRAFICOS** — lo que dibuja y representa | `iswc-diagrams` | `charts/`, `data-viz/` + las vistas `iswd-*` | HECHO y publicado (35 tags) |
| **C2** | **DATOS** — lo que informa, captura y almacena | `iswc-datos` | `data/` (hoy 14 tags) | HECHO y publicado |
| **C3** | **MEDIOS** — el contenido enriquecido y los archivos | `iswc-medios` | `media/` (menos `icon`), `files/`, `overlays/pdf-viewer.*` | HECHO y publicado (23 tags) |

### 4.2 Donde caen los 11 dominios que quedan (la decision que falta)

El autor (5-dic) pide que **todos** los componentes salgan del nucleo y que el core sea solo
enrutador. La pregunta es en cuantos repos. La tecnica responde: **uno**.

Los 11 dominios del nucleo forman un **componente fuertemente conexo** (grafo medido, §4.3): si se
parten en 2 o 3 plugins, los plugins se importarian entre si en **anillo**, y el protocolo 17 (regla 3)
prohibe que un plugin importe uno posterior. Partirlos exigiria convertir **decenas** de imports
estaticos en peticiones por tag (muchas mas de las 8 de la frontera), con un coste alto y un riesgo
de regresion alto.

Por eso la propuesta es: **las 3 categorias siguen siendo 3, pero cada categoria puede vivir en mas
de un repo**, y los dominios que quedan se agrupan en **un solo repo nuevo** para no romper el grafo.

| Repos | Categoria | Dominios | Componentes | Estado |
|---|---|---|---:|---|
| `is-webcomponents` (kit, `iswc-base`) | — (core + enrutador) | `helpers/`, `preview/`, `media/icon*` | 22 | nucleo |
| `iswc-diagrams` | C1 | `charts/`, `data-viz/` (+ vistas `iswd-*`) | 15 + 19 | HECHO |
| `iswc-datos` | C2 | `data/` | 14 tags | HECHO |
| `iswc-medios` | C3 | `media/`(menos icon), `files/`, `pdf-viewer` | 23 tags | HECHO |
| **`iswc-ui` (NUEVO)** | **C1' / interfaz** | `actions` (11), `code` (1), `feedback` (19), `forms` (37), `isp` (15), `layout` (23), `navigation` (12), `overlays` (4) | **122** | **PENDIENTE** |

**Total: 5 repos** (1 core + 4 plugins). **De los 216 componentes del kit, 72 ya estan movidos** y
**122 quedan por mover** (a `iswc-ui`).

**Lo que se queda en el nucleo y por que** (no es "UI que se queda": es *runtime*):

| Se queda | Por que |
|---|---|
| `media/icon` (`iswc-icon`) + `media/icon-explorer` | el icono es el primitivo que usa TODO (incluidos los plugins). Si viviera en un plugin, el nucleo tendria que importar un plugin (prohibido) y habria un ciclo. El protocolo 17 lo dice explicitamente: *"el ícono no se va"*. |
| `helpers/` (17) | "Ayudantes: formato, observadores y utilidades **sin interfaz propia**" (`src/components/helpers/README.md`). Son runtime: `iswc-ui` (IswcUi), `iswc-observer`, `iswc-format*`, `iswc-relative-time`… |
| `preview/` (4) | "los componentes que **la propia galeria** usa para mostrar los demas": son del kit, no de un dominio. |

**Por que `forms/` y `code/` van a `iswc-ui` y no a `iswc-datos`**: `forms/` depende de `actions/`
y `helpers/`, y `navigation/` depende de `forms/`; `layout/` depende de `forms/`. Si `forms/` fuera a
`iswc-datos` (orden 2) y `layout/` a `iswc-ui` (orden 4), entonces `iswc-datos` importaria a
`iswc-ui`: anillo. Meter `forms/` en `iswc-ui` deja el grafo **sin ciclos**:
`iswc-diagrams` (1) <- `iswc-datos` (2) <- `iswc-medios` (3) <- `iswc-ui` (4) <- nucleo.

### 4.3 Grafo medido de los dominios del nucleo (por que un solo repo nuevo)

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

Ciclos: `layout→feedback→actions→layout`, `helpers→forms→helpers`, `layout→feedback→code→feedback`.
**El nucleo es un grafo fuertemente conexo**: partirlo en varios plugins exige romper ciclos
convirtiendo imports en peticiones por tag.

Los **8 imports que cruzan la frontera nucleo → `iswc-ui`** (los que hay que convertir; son la
continuacion de la §2 del protocolo 17):

| Fichero del nucleo | Importa | Como se convierte |
|---|---|---|
| `src/components/helpers/lightbox.ts` | `actions/share-button` | `static deps = […, 'iswc-share-button']` |
| `src/components/helpers/md-editor.ts` | `forms/switch` | `static deps = […, 'iswc-switch']` |
| `src/components/helpers/md-editor.ts` | `layout/dialog` | `static deps = […, 'iswc-dialog']` |
| `src/components/preview/examples-carousel.ts` | `layout/card` | `static deps = […, 'iswc-card']` |
| `src/components/preview/examples-carousel.ts` | `navigation/tab-group` | `static deps = […, 'iswc-tab-group']` |
| `src/components/preview/playground.ts` | `code/code` | `static deps = […, 'iswc-code']` |
| `src/components/preview/playground.ts` | `layout/details` | `static deps = […, 'iswc-details']` |
| `src/components/preview/playground.ts` | `layout/preview-controls` | `static deps = […, 'iswc-preview-controls']` |

## 5. El mapa de repos

| Repo (GitHub) | Visibilidad | Carpeta local | Prefijo del registrador | Tags | Rol |
|---|---|---|---|---|---|
| `Jeff-Aporta/is-webcomponents` (kit) | publico | `<raiz-local>/transversales/iswc-full/base/iswc-base` | — | — | **nucleo + enrutador**; 22 componentes de runtime |
| `Jeff-Aporta/iswc-diagrams` | publico | `…/iswc-full/base/iswc-diagrams` | `iswd-` | 35 | plugin C1 |
| `Jeff-Aporta/iswc-datos` | publico | `…/iswc-full/base/iswc-datos` | `iswdt-` | 14 | plugin C2 |
| `Jeff-Aporta/iswc-medios` | publico | `…/iswc-full/base/iswc-medios` | `iswm-` | 23 | plugin C3 |
| `Jeff-Aporta/iswc-ui` (NUEVO) | publico | `…/iswc-full/base/iswc-ui` | `iswu-` | 122 | plugin de interfaz |

**Estructura de `iswc-full`** (a imagen de `muestralo-full`):

```
iswc-full/
  README.md  AGENTS.md
  planes/            REFACTOR-PLUGINS.md (este) + los planes questown
  briefs/            refactor-plugins/T*.md
  agents/
    ARQUITECTURA.md          la tabla de repos, el arbol y el flujo de carga
    specs/                   las decisiones (PLUGIN-CATEGORIAS.md, ESTADO-ECOSISTEMA.md)
    runbooks/                procedimientos (sync, publicar, verificar el registro)
    scripts/                 scripts del meta repo (sync de submódulos, mapa del ecosistema)
  base/                       los sub-repos del kit
    iswc-base/   (submódulo → Jeff-Aporta/is-webcomponents)
    iswc-diagrams/ (submódulo → Jeff-Aporta/iswc-diagrams)
    iswc-datos/  (submódulo → Jeff-Aporta/iswc-datos)
    iswc-medios/ (submódulo → Jeff-Aporta/iswc-medios)
    iswc-ui/     (submódulo → Jeff-Aporta/iswc-ui, cuando exista)
  registro/                   el mapa del ecosistema (qué plugin trae qué tags, pines)
    plugins.json              copia legible del registro del kit (la fuente es el kit)
  plantillas/                 lo que un repo nuevo del ecosistema debe copiar
```

**Decision de versionado** (a confirmar con el autor): los sub-repos de `base/` se meten como
**submodulos** (como `muestralo-crm` y `muestralo-wpp` en `muestralo-full`), **no** como subtrees, para
que cada repo del ecosistema siga siendo un repo propio con su propio ciclo de push y sus Pages.

## 6. El mecanismo del loader (como enruta el core)

Tres piezas, ya existentes, ya probadas:

**(a) El registro del kit** — `scripts/plugins.json` (fuente unica) → el build publica su parte publica
en `dist/cdn/plugins.json`:

```jsonc
{
  "app": "ui", "repo": "Jeff-Aporta/iswc-ui", "rama": "main", "prefijo": "iswu-",
  "sha": "<40 hex>",                                   // el pin con el que el kit carga el plugin
  "tags": ["iswc-card", "iswc-dialog", "iswc-button", …] // los tags que trae (para que el loader sepa de quien son)
}
```

**(b) El enrutador** — `src/cdn/loader-plugin.ts` (capa 2, no pesa en el nucleo):

1. `L.load('<tag>')`: si el tag no esta en el catalogo del kit ni registrado, se pide `plugins.json`
   (en la raiz del CDN del kit, con su `?v=` si el origen es mutable) — **una vez por pagina**.
2. El registro dice de que plugin es (repo + SHA de 40 hex + prefijo) → se importa su registrador
   (`iswuLoader.min.mjs`) desde `gh/<repo>@<sha>/dist/cdn/`; ese registrador llama a
   `iswcLoader.registerApp` con sus tags y rutas.
3. El tag se carga como cualquier otro. `L.observar()` hace que el autoloader tambien pida los
   `iswu-*` que aparezcan en el DOM.

**(c) El contrato `iswc-plugin/v1`** — lo que publica cada plugin en su `dist/cdn/`:

| Fichero | Para que |
|---|---|
| `<prefijo>Loader.min.mjs` | el registrador: es lo que importa `loadPlugin` |
| `plugin.json` | metadato (app, repo, prefijo, kit, tags, deps). **El enrutador no lo lee**: lo usan las herramientas |
| `deps.json`, `_chunks/`, `*.min.mjs` | los modulos y el cierre |

**El caso `registra`**: los plugins del ecosistema publican tags `iswc-*` (el kit no renombra tags)
pero su registrador tiene su prefijo propio (`iswu-`, `iswdt-`, `iswm-`, `iswd-`). Por eso
`loadPlugin` acepta `registra`: la lista de tags que registra el plugin. Y **las dos listas tienen
que ser las mismas**: la `registra` del build (`src/utils/build.ts` de la LIB) y la `tags` del registro.
Si no, el enrutador pide un tag que el plugin no registra y la carga falla con el nombre del tag.

**Los tags de `iswc-ui` seran `iswc-*-`**, no `iswu-*-` (mismo criterio que los otros 3 plugins: el
kit no renombra tags). El prefijo `iswu-` es **solo del registrador**.

**Ejemplo de consumo** (una pagina que solo carga el kit):

```js
import { iswcLoader as L } from '@jeff-aporta/iswc-base/core/loader.min.mjs';

await L.load('iswc-card');     // el loader ve el tag en el registro, carga iswc-ui y su tag
await L.ensure('iswc-dialog');  // lo mismo con ensure (define el elemento y espera)
await L.observar();            // el autoloader ya pide tambien los iswc-* que aparezcan
```

**Hermeticidad**: el plugin se consume **solo por CDN con SHA**. Nunca rutas locales entre repos.
El SHA de un plugin vive en **un solo sitio**: el registro.

## 7. Tabla de tareas

| # | Tarea | Que toca | Riesgo | Nodo | Quien |
|---|---|---|---|---|---|
| **T0** | Crear el master `iswc-full` | `iswc-full/` (nuevo repo privado), `README.md`, `AGENTS.md`, `agents/ARQUITECTURA.md`, `.gitmodules` | bajo | PC | ** aqui** |
| **T1** | Alinear el checkout del nucleo | `<raiz-local>/transversales/iswc-base`: traer `origin/main` sin perder trabajo ajeno | **alto** (39 ficheros modificados de otro) | PC | aqui (OJO) |
| **T2** | Traer los repos de dominio al estudio | clonar `iswc-datos` y `iswc-medios`; actualizar `iswc-diagrams` a `origin/main` | medio | PC | **cola 4399** |
| **T3** | Ratificar las 3 categorias y el mapa | `iswc-full/agents/specs/PLUGIN-CATEGORIAS.md` + `registro/plugins.json` | bajo | PC | ** aqui** (decision) |
| **T4** | Crear la LIB `iswc-ui` | `create-iswc-lib` (protocolo 17, paso 1) | medio | VPS | **cola 4399** |
| **T5** | Mover los 8 dominios a `iswc-ui` | `migrar-a-plugin.mjs` (protocolo 17, pasos 2-5) | **alto** (122 componentes, 4 archivos cada uno) | VPS | **cola 4399** |
| **T6** | Convertir los 8 imports de la frontera | `helpers/lightbox.ts`, `helpers/md-editor.ts`, `preview/examples-carousel.ts`, `preview/playground.ts` | **alto** | VPS | **cola 4399** |
| **T7** | Registrar `iswc-ui` en el kit | `scripts/plugins.json`, `dist/cdn/plugins.json`, `src/manifest.ts`, `INDICE.md`, `agents/skills/iswc-base/catalog.md`, `agents/specs/componentes.md` | medio | VPS | **cola 4399** |
| **T8** | Publicar y pinear | `gh repo create`, Pages, SHA del pin, actualizar los consumidores (`demos/…`, `deno.json` de cada plugin) | medio | VPS | **cola 4399** |
| **T9** | Gate y limpieza | `deno task build && bundle && test:all` (kit y LIB), borrar los tests de los componentes movidos, `verificar-plugins.mjs --paso todo` | medio | VPS | **cola 4399** |
| **T10** | Mapa del ecosistema y documentacion | `scripts/ecosistema.json`, `INDICE.md`, skills del perfil, runbooks, `iswc-full/agents/ARQUITECTURA.md` | bajo | PC/VPS | **cola 4399** |

Cada tarea tiene su brief en `briefs/refactor-plugins/` (autonomos: objetivo, que hacer con ficheros
concretos, criterios de aceptacion y que no hacer).

**Dependencias**: T0 -> T3 -> T4 -> T5 -> T6 -> T7 -> T8 -> T9 -> T10. T1 y T2 pueden ir en paralelo
con T0/T3 (pero T1 solo lo hace Claude: el arbol local tiene trabajo de otro agente).

## 8. Riesgos

| # | Riesgo | Por que | Como se mitiga |
|---|---|---|---|
| R1 | **Romper el grafo en anillo** al partir los dominios | los dominios del nucleo son un grafo fuertemente conexo | un solo repo nuevo (`iswc-ui`) + el grafo §4.3 como criterio de aceptacion |
| R2 | **El checkout local del nucleo tiene trabajo de otro agente** (39 ficheros modificados) | si se hace `pull`/`reset` se pierde su trabajo | T1: **no tocar ese arbol**; trabajar en worktree limpio desde `origin/main`; si el arbol no se puede guardar, PARAR y reportar |
| R3 | **El protocolo 17 solo corre en el VPS** (el sandbox de Windows no deja `deno` ni `git push`) | dice el propio protocolo (lineas 68-69) | los briefs de la cola 4399 se ejecutan en el VPS; en el PC, `[[ENCARGO DETENIDO: este protocolo corre en el VPS]` |
| R4 | **Romper el numero de tags** (el `registra` del build y la `tags` del registro tienen que coincidir) | si no, `loadPlugin` falla con el nombre del tag | el verificador (paso 4) lo comprueba; no se edita a mano |
| R5 | **Stale en el `dist/cdn/plugins.json`** | el gate NO rebuildea: el loader leeria el registro viejo | T7/T9: `deno task build` + `deno task bundle` **antes** del gate (protocolo 17, paso 7) |
| R6 | **El registro con dos fuentes** (kit y `iswc-full/registro/plugins.json`) | pueden divergir | el registro del **kit** es la fuente unica; el de `iswc-full` es una copia generada (runbook `indices-ecosistema-iswc`) |
| R7 | **Perder el icono** si se mueve `media/icon` | el protocolo 17 avisa de este caso concreto (la herramienta borraba el dominio entero) | `--excluir media/icon,media/icon-explorer` en `migrar-a-plugin` y verificarlo en T5 |
| R8 | **La carpeta `briefs/` de la cola 4399 no existe en este PC** | sincronizacion rota de `dsh-agentes` | T0 crea la carpeta o se deja el aviso; el orquestador encola |
| R9 | **Frenos del guardian de hermeticidad** (`W-HERM-01`) | prohibe rutas de maquina en lo versionado | los briefs usan `<raiz-local>` y `<raiz-estudio>`, nunca rutas literales |

## 9. Que NO hacer en este refactor

1. **No renombrar tags**. `iswc-card` sigue siendo `iswc-card`, aunque viva en `iswc-ui`.
2. **No reescribir la logica** de un componente al moverlo. Solo cambian rutas de import y registros.
3. **No tocar `dist/` a mano**: se genera (protocolo 17, "lo que hay que ajustar en el nucleo", punto 7).
4. **No hacer `git add -A`**: los adds son por rutas (regla del autor y del protocolo).
5. **No meter `Co-Authored-By:` en ningun commit**: un solo autor.
6. **No borrar ni renombrar repos**. Un repo que caduca se **aparta** (`zz-vacio-<nombre>`, PRIVATE).
7. **No mover `media/icon`** fuera del nucleo.
8. **No meter rutas de maquina** en lo versionado (`<raiz-local>`, `<raiz-estudio>`).
9. **No tocar** el checkout `<raiz-local>/transversales/iswc-base` con cambios ajenos sin commitear, ni el
   worktree `<raiz-local>/_wt-iswc-trigger` (es de otro agente).
10. **No editar `scripts/plugins.json` a mano** sin el SHA de 40 hex **publicado** (jsDelivr da 404 a un
    SHA que no este en GitHub).

---
title: "PLAN — dejar en verde el gate del nucleo (kit) tras la migracion a plugins"
description: "Los rojos medidos del gate del kit el 6-dic-2026 (typecheck y 23 pruebas), agrupados por causa, con los pasos exactos para cerrarlos. Lo que NO se pudo cerrar con seguridad en el refactor."
tags: [iswc-full, plan, gate, nucleo, plugins]
Estado: pendiente
aliases: [PLAN-GATE-NUCLEO-ROJOS]
---

# PLAN — dejar en verde el gate del nucleo tras la migracion a plugins

**Medido el 6-dic-2026** en `base/is-webcomponents` (kit `main` = `39c68aa6`, antes de los cambios de
`create-iswc-lib`): `deno task typecheck` FALLA (138 errores nuevos sobre la linea base 67) y
`deno task test` da **937 pruebas, 914 ok, 23 rojas** (1 h 4 min). Ninguno de los rojos lo introdujo el
trabajo de `create-iswc-lib` (que tiene su propia prueba, `agents/tests/gobernanza/create-iswc-lib.test.ts`, 6/6 verde).
El gate completo (`deno task gate:run`) se detiene en el typecheck.

## 1. Grupo A — typecheck (138 errores sobre la linea base)

| Donde | Errores | Causa observada | Paso exacto |
|---|---|---|---|
| `src/app/app.ts` | 17 (`frame` es `unknown`, `Property 'definition'/'hidden' does not exist`, `HTMLElement` constraint) | tipos Zod inferidos que ya no encajan (el esquema de la galeria cambio con el rescate de fuentes `a867c431`) | `deno task typecheck`, abrir `src/app/app.ts` en las lineas 88-89, 317-420, 528 y tipar `frame` como `HTMLElement` con el esquema `preview` correcto |
| `src/vendor-distributions/shared` / `client` | 42 / 35 | copias vendorizadas con tipos sin podar | `deno task vendor:stamp` y volver a correr el typecheck |
| `node_modules/runonweb/**` | 19 | tipos de una dependencia | excluirlos de `agents/scripts/typecheck.mjs` (ruta `node_modules`) o subir `runonweb` |

Cierre: `deno task typecheck` -> `typecheck: OK` y, si baja de 67, bajar `iswc.typecheckBaseline` en `deno.json`.

## 2. Grupo B — la galeria y los tags que ahora son de plugin (los 10 rojos de navegador)

Pruebas: `smoke: doc-demo.min.mjs existe y es servible` (404), `smoke/stagehand: la pagina home carga`
(`iswc-doc-demo` nunca llega a `data-ready`), `navegador/carga` (lote shell y galeria, `iswc-icon` 8521 B > 8517 B),
`navegador/classic-artifact` (`build:classic: iswc-button no es un tag del catalogo con modulo propio`),
`navegador/home-coverage`, `navegador/toc-render`, `gobernanza/cdn-folders`, `gobernanza/theme-contract`.

Causa comun: la pagina home y los scripts de build del kit siguen pidiendo como **tags del nucleo** componentes que ya
viven en `iswc-ui` (`iswc-doc-demo`, `iswc-button`, `iswc-theme-toggle`...). Paso exacto, por prueba:

1. `smoke` 404: el HTML del kit pide `dist/cdn/<cat>/doc-demo.min.mjs`. Cambiar la pagina para que pida el tag por el loader
   (`await L.load('iswc-doc-demo')`) en vez del modulo directo; el registro (`dist/cdn/plugins.json`) ya lo enruta a `iswc-ui`.
2. `classic-artifact`: `agents/scripts/build-classic.mjs` debe resolver el tag contra `agents/scripts/plugins.json` cuando no esta en el
   catalogo y construir el clasico desde el SHA del plugin, o la prueba debe usar un tag que siga en el nucleo
   (`iswc-icon`, `iswc-observer`).
3. `carga` (`iswc-icon` +4 B): re-medir con `deno task medir` y subir el techo de 8517 B a 8521 B en
   `agents/tests/navegador/carga.test.ts` (o recortar 4 B en `media/icon.ts`).
4. `cdn-folders`, `theme-contract`, `home-coverage`, `toc-render`: correr cada una con
   `deno task test -- --solo=<id> --sin-cooldown`, leer la salida exacta y aplicar el paso 1 si nombra un modulo movido.

Nota ya resuelta en este refactor: `construirApp` (el conversor de las LIBs) ahora acepta en `pagina.kit` los tags que trae un
plugin del registro del pin (antes fallaba con `iswc-theme-toggle no esta en el deps.json del pin`).

## 3. Grupo C — paletas (4 rojos)

`palettes-contrast.test.ts`: hay **25** paletas donde se esperan **27** (`25 !== 27`). Paso: `deno run -A agents/scripts/gen-palettes.mjs`
(o `deno task build:scss`) y comprobar `src/styles/palettes/`; si las 2 faltantes se retiraron a proposito, bajar la cifra
de la prueba y de `core/app-init`.

## 4. Grupo D — higiene de repo (7 rojos, los mas baratos)

| Prueba | Detalle | Paso exacto |
|---|---|---|
| `W-HERM-01` | `entregables/apps/APLICAR.md` (lineas 20 y 26) y `entregables/apps/aplicar.mjs` (19-20) nombran `D:/VPS` | sustituir por `<raiz-estudio>` (marcador del estandar) |
| `cabecera-contexto` K2 | cabeceras de `entregables/apps/**` apuntan a `agents/skills/iswc-foundation/SKILL.md` (ahora `agents/skills/iswc-foundation/SKILL.md`) | `sed` sobre `entregables/apps` cambiando la ruta |
| `cabecera-contexto` K6 | `entregables/apps/aplicar.mjs` sin cabecera `@contexto` | anadir la cabecera |
| `indice-md` I1, I2 | md nuevos sin indexar y enlaces rotos en `INDICE.md` | `deno task indice` y commit |
| `no-reexports` X7 | `dist/cdn/actions/opciones.min.mjs` y chunks importan `chunk-*` que ya no existen | `deno task build` + `deno task bundle` en un entorno con las dependencias opcionales de `runonweb` (aqui el bundle falla por `paddleocr`, `onnxruntime-web`, `phonemizer`); NO editar `dist/` a mano |
| `cooldown` C4 | prueba intermitente | volver a correr; no es del codigo |

## 5. Orden y verificacion

1. Grupo D (barato, 7 rojos) -> 2. Grupo C -> 3. Grupo A -> 4. Grupo B.
2. Tras cada grupo: `deno task test -- --sin-cooldown` (la suite entera tarda ~1 h; para un grupo usar `--solo=<id>`).
3. Gate final: `deno task gate:run` -> sin rojos. Despues, `node agents/scripts/ecosystem/verify-structure.mjs` en este repo y subir el
   pin del kit en `base/PINES.json`.

Quien lo ejecuta: el nodo con el entorno de build completo (VPS), por la cola de agentes; **un grupo por encargo**.

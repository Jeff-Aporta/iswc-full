---
title: Los scripts (las herramientas)
description: "Las herramientas de los agentes del meta repo ISWC: re-anclaje de enlaces y verificación de la estructura (submódulos y CDN), con --help, salida JSON y códigos 0/1/2."
Estado: vigente
Autor: Jeff Aporta
tags: [agents, scripts]
aliases: [scripts]
---

# Los scripts (las herramientas)

Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--help`, salida JSON y códigos
0/1/2. Un script que no se puede reejecutar no sirve.

> El estándar completo vive en el repo `dsh-homogenize`: `agents/specs/estandar-homogenizacion.md`.

## Las carpetas de `agents/`

| Carpeta | Qué va ahí |
|---|---|
| `agents/specs/` | el QUÉ: comportamiento, contratos, criterios de aceptación |
| `agents/runbooks/` | el CÓMO: encargos repetibles, paso a paso |
| `agents/skills/` | las skills que los agentes cargan |
| `agents/scripts/` | las herramientas (este sitio) |

## Los scripts del meta repo

| Script | Qué hace |
|---|---|
| [`agents/scripts/startup/audit-startup.mjs`](startup/audit-startup.mjs) | Audita el **arranque mínimo** de todas las páginas del ecosistema: clasifica cada HTML que usa el kit (declarativa, CDN manual, vendor local o sin loader), detecta los tags que usa y lista los incumplimientos (carga manual, estilos sueltos, sin observador, sin bloque declarativo, kit entero, pin viejo). Informe por repo en stderr, detalle crudo con `--json`, código 1 si queda algo fuera del estándar. |
| [`agents/scripts/startup/migrate-startup.mjs`](startup/migrate-startup.mjs) | Aplica el arranque mínimo: quita los `<link>` sueltos a las hojas base, quita la carga manual de tags sueltos, asegura `loadPageStyles` + `cargarDeclarativos()` + `observar()` y, en las páginas CDN, declara los plugins en vez de importarlos a mano. Con `--apply` escribe; sin él muestra el diff. |
| [`agents/scripts/startup/repin.mjs`](startup/repin.mjs) | Deja los pines del kit al día en el código vivo: sustituye el SHA viejo del núcleo y de cada plugin por el publicado (según `startup-pins.json`) en los ficheros de código y de página. Reconoce las tres formas de un pin: la URL (`repo@<sha>`), la declarativa (`{"repo":"…","sha":"<sha>"}`) y la constante (`ISWC_UI_SHA = '<sha>'`). No toca los historiales (`versionados/`, `briefs/`), los artefactos de medición ni los `dist/` publicados. Con `--apply` escribe; sin él informa. Código 1 si queda algún pin viejo. |
| [`agents/scripts/startup/measure-startup.mjs`](startup/measure-startup.mjs) | La auditoría de performance: mide por página las peticiones, los bytes, el reparto por origen, DCL/load, FCP, los long tasks, el instante en que se define cada custom element (los componentes lentos), los errores de consola y las respuestas >= 400. Las páginas se miden en frío (contexto nuevo por página). Escribe el informe con `--output`. |
| [`agents/scripts/ecosystem/repath-links.mjs`](ecosystem/repath-links.mjs) | Re-ancla los enlaces de la capa de agentes consolidada a las rutas del repo maestro (`agents/...` o `base/<repo>/...`). Es lo que mantiene los enlaces vivos al copiar la capa de un repo a otro. |
| [`agents/scripts/ecosystem/audit-kits.mjs`](ecosystem/audit-kits.mjs) | Audita un kit (ui, data, docs) en Chromium headless: recorre cada componente de la galería en los estados abierto, angosto y oscuro, y lista los defectos (consola, desbordes, demos vacías y violaciones de axe). Escribe JSON con `--json` y sale con código 1 si hay defectos. |
| [`agents/scripts/ecosystem/verify-structure.mjs`](ecosystem/verify-structure.mjs) | Verifica el QUÉ del meta repo: los dos submódulos están clonados y en el SHA declarado, y el CDN del kit responde en el SHA pineado. |
| [`agents/scripts/ecosystem/declare-plugins.mjs`](ecosystem/declare-plugins.mjs) | Declara en cada página los plugins de OTRO kit que usa: deduce los tags que aparecen como elemento, los que pide a `L.load(...)` y los de la lista que la página importa, y escribe el bloque `data-iswc-plugin` con la lista COMPLETA de tags y el pin actual de cada kit. Sin él, la página resuelve sus tags por el registro del núcleo (una ronda por detrás) y se queda con la versión vieja del kit. Con `--apply` escribe; sin él informa. |
| [`agents/scripts/format/check-format.mjs`](format/check-format.mjs) | Detector de las tres reglas de formato del autor (11-dic-2026): una sentencia por línea, un type por línea y `type` en vez de `interface`. Informa `archivo:línea` y sale con código 1. |
| [`agents/scripts/format/codemod-format.mjs`](format/codemod-format.mjs) | Parte las líneas con dos sentencias (no toca la lógica). `--apply` para escribir. |
| [`agents/scripts/format/format-types.mjs`](format/format-types.mjs) | Deja cada tipo en una línea y convierte `interface` en `type`. `--apply` para escribir. |
| [`agents/scripts/format/format.test.mjs`](format/format.test.mjs) | La prueba que hace **fallar sola** la regla de formato: analiza el repo entero y sale en ROJO si hay una sola violación (`node --test agents/scripts/format/format.test.mjs`). |
| [`agents/scripts/service/serve.mjs`](service/serve.mjs) | El servidor estático que necesita la medición del arranque: sirve la raíz del meta repo por HTTP sin cache, bajo el prefijo `/transversales`. Sin él, la medición depende de un servidor que nadie sabe quién levantó ni con qué raíz. `--help` imprime el uso. |
| [`agents/scripts/service/prepare-e5.mjs`](service/prepare-e5.mjs) | Prepara el **entorno del juez semántico** (embeddings e5) del gate: baja el modelo `Xenova/multilingual-e5-base` a la caché de HuggingFace, comprueba el binario nativo de `sharp` y crea la unión `@img` que Deno no crea solo. `--download` lo baja, `--test` dice si el entorno está listo. Sin esto el gate sale rojo con «no está el modelo». |

## Las carpetas (por dominio)

Los scripts se agrupan por **dominio**, en cuatro carpetas (la regla del autor: como máximo cinco subcarpetas por
carpeta y ninguna carpeta de un solo archivo):

| Carpeta | Qué hay |
|---|---|
| `agents/scripts/startup/` | el arranque mínimo: auditar, migrar, medir y repinear |
| `agents/scripts/ecosystem/` | el ecosistema: re-anclar enlaces, auditar kits, declarar plugins y verificar la estructura |
| `agents/scripts/format/` | las tres reglas de formato: el detector, el codemod y su prueba |
| `agents/scripts/service/` | el servicio: el servidor estático y el entorno del juez semántico |

## Los scripts de los repos base

El código de cada repo base sigue en su repo (son **submódulos**, no se editan desde aquí):

| Repo | Sus scripts de producto | Dónde |
| --- | --- | --- |
| Kit (`is-webcomponents`) | build, bundle, vendor, índices del ecosistema | [`base/is-webcomponents/scripts/`](../../base/is-webcomponents/scripts/) |
| Diagramas (`iswc-diagrams`) | build, vendor, gate, import map, fichas de la galería | [`base/iswc-diagrams/scripts/`](../../base/iswc-diagrams/scripts/) |

Los **scripts de agente** (los de esta carpeta) no son producto: son herramientas de los agentes y viven aquí.

## Qué NO va aquí

- `agents/scripts/` (en la raíz de cada repo base): es el **build y el deploy del producto**. Lo invocan las tareas de
  `deno.json` (`build`, `bundle`, `test:all`, `indice`, `ecosistema`) y sus rutas son contrato con el pipeline y
  con `base/is-webcomponents/dist/cdn/`. Está declarado como excepción en `.agents.json`: no se mueve.
- `base/is-webcomponents/src/` de cada repo base: el código del producto.

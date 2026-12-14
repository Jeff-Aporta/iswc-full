---
title: ISWC Diagrams (iswd-)
tags: [iswc-diagrams, raiz]
aliases: [README, readme]
---

> **Copia de contexto.** Este documento es el `AGENTS.md`/`README.md` del app de diagramas (`Jeff-Aporta/iswc-data-kit`), que en este repo
> maestro vive como submódulo en `base/iswc-diagrams/`. Se copia aquí para que un agente del meta repo
> tenga la filosofía de cada repo a mano. **La fuente de verdad es el submódulo**: si algo cambia
> allí, se actualiza allí y se vuelve a copiar aquí. Sus enlaces apuntan a las rutas de este repo
> maestro (`agents/...` para la capa de agentes, `base/<repo>/...` para el código).

# ISWC Diagrams (`iswd-*`)

Diagramas de web components (vanilla, sin framework) para el ecosistema ISWC: flujo, secuencia, clases, estados, ER,
componentes, bloques, Gantt, línea de tiempo, mapa mental, org chart, Sankey, cuadrantes, Venn, casos de uso, carriles
y mapa de recorrido. Es un **plugin** del kit [iswc-base](https://github.com/Jeff-Aporta/is-webcomponents): vive en su
propio repo, con su prefijo (`iswd-`), y el kit lo carga con `iswcLoader.loadPlugin`.

## Usarlo desde otra app (o desde iswc-base)

```js
import { iswcLoader as L } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha-del-kit>/dist/cdn/core/loader.min.mjs';

await L.loadPlugin({
  app: 'diagrams',
  repo: 'Jeff-Aporta/iswc-data-kit',
  sha: '<commit de 40 hex de este repo>',   // pin obligatorio (nunca main ni rutas locales)
  prefijo: 'iswd-',
  tags: ['iswd-flowchart'],                 // opcional; sin él solo se registran y el autoloader los pide al verlos
});
// <iswd-flowchart><script type="application/json">{ "flowchart": { … } }</script></iswd-flowchart>
```

El contrato (`iswc-plugin/v1`) es `base/iswc-diagrams/dist/cdn/plugin.json`, que escribe el build (`construirApp({ plugin })`). Detalle en
`src/cdn/loader.md` del kit.

## Qué hay

| Carpeta | Contenido |
| --- | --- |
| `base/iswc-diagrams/view/vistas/` | los componentes que **solo dibujan** (reciben `payload` o JSON en el light DOM): 17 diagramas y el visor `iswd-diagram-lightbox` (`index.html` + `README.md` en la raíz de la vista) |
| `base/iswc-diagrams/view/editores/` | los que además **dejan editar**: `iswd-er-editor` (`index.html` + `README.md` en la raíz de la vista) |
| `base/iswc-diagrams/view/estudio/` | fichas de las páginas «visor» y «editor» de diagramas por enlace (`diagram-studio`); `index.html` es el índice de la vista y `README.md` su contrato |
| `base/iswc-diagrams/view/demo/` | el catálogo de la galería (fichas `iswc-preview/v1` por componente, `manifest.json`) |
| `base/iswc-diagrams/docs/` | la documentación del repo: `README.md` (índice), `index.html` (visor), `010-General/`, `020-Vistas/`, `999-Adjuntos/` |
| `agents/` | el material de los agentes: `agents/specs/` (el QUÉ), `agents/runbooks/` (el CÓMO), `agents/scripts/` (las herramientas) |
| `base/iswc-diagrams/src/js/demo/` | lo que la app añade al shell de la galería del kit: el `?s=` de la app y el interruptor de estilo de los diagramas |
| `base/iswc-diagrams/src/js/diagrams/utils/` | specs, layout, routing, temas y utilidades que comparten los componentes |
| `base/iswc-diagrams/src/js/consts/schemas/` | los contratos Zod de cada diagrama |
| `base/iswc-diagrams/src/vendor/iswc-base/` | herramientas, grafo y parciales SCSS del kit, **al pin de `deno.json`** (vendor por CDN con SHA) |
| `base/iswc-diagrams/dist/cdn/` | lo publicado (se commitea): módulos `.min.mjs`, `plugin.json`, registrador `iswdLoader.min.mjs` |

Los componentes del kit que usa (`iswc-lightbox`, `iswc-icon`, `iswc-button`…) vienen del kit por el import map de la página;
este repo nunca referencia rutas locales de otro.

## Trabajar aquí

```bash
deno install
deno task build        # icons + SCSS + src/ + view/ → dist/cdn/ (+ plugin.json)
deno task serve        # http://127.0.0.1:4310/  (galería: /view/demo/)
deno task test:all     # build → check → pin → test:health → test:e2e (cooldown)
```

- Agentes: [[base/iswc-diagrams/AGENTS|AGENTS.md]]. Specs: [[agents/specs/README|agents/specs/README.md]].
- Subir el kit: `deno task pin --nuevo=<sha40|ultimo>` → `deno task vendor:ISWC` → `deno task vendor:scss` → build.
- Tareas aprendidas (runbooks): [[agents/runbooks/README|agents/runbooks/README.md]] — p. ej. cómo dejar el gate en verde
  cuando el typecheck ve el kit sin tipos o cuando las cajas negras no tienen Edge.

## El import map de `deno.json` (typecheck con los tipos del kit)

Deno no resuelve un import remoto `.js` hacia un archivo `.ts`, y el kit se importa por CDN. El bloque
`imports` de [`deno.json`](base/iswc-diagrams/deno.json) mapea cada módulo del kit que usa el repo **a su fuente `.ts`** (la que
tiene tipos), no a su `.min.mjs` (JavaScript sin tipos): con los `.min.mjs`, `deno task check` veía `Element`
donde debía ver `SVGGElement` y el código de los diagramas no compilaba.

Lo genera [`agents/scripts/gen-import-map.mjs`](agents/scripts/gen-import-map.mjs) (recorre el grafo de imports del repo y
del kit en el SHA del pin):

```bash
deno run -A agents/scripts/gen-import-map.mjs              # imprime el bloque para revisar
deno run -A agents/scripts/gen-import-map.mjs --escribir   # lo escribe en deno.json
```

Se regenera cuando se sube el pin del kit o cuando el repo empieza a usar un módulo nuevo del kit.

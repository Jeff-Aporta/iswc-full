# base/ — las bases del meta repo

Las bases del ecosistema ISWC viven aquí de **dos maneras** (cambió el 4-dic-2026, cuando se consolidaron) y,
desde el 6-dic-2026, el kit es solo **núcleo + enrutador**: los componentes viven en los repos-plugin de abajo.

| Base | Repo | Cómo vive aquí | Qué es |
| --- | --- | --- | --- |
| `is-webcomponents` | https://github.com/Jeff-Aporta/is-webcomponents | **submódulo** | El **kit** (`iswc-*`): web components, loader, estilos y build. **Fuente de publicación del CDN: no se borra nunca.** |
| `iswc-diagrams` | https://github.com/Jeff-Aporta/iswc-diagrams | **subtree** (desde el 4-dic-2026) | La **app de diagramas** (`iswd-*`), un plugin que se apoya en el kit. Su código y su historial están en este repo; su repo de GitHub **no se borra** (tiene un pin CDN vivo). |
| `iswc-ui` | https://github.com/Jeff-Aporta/iswc-ui | **submódulo** | Plugin de **interfaz** (`iswu-`, 130 tags `iswc-*`): actions, code, feedback, forms, isp, layout, navigation, overlays. |
| `iswc-datos` | https://github.com/Jeff-Aporta/iswc-datos | **submódulo** | Plugin de **datos** (`iswdt-`, 14 tags). |
| `iswc-medios` | https://github.com/Jeff-Aporta/iswc-medios | **submódulo** | Plugin de **medios** (`iswm-`, 23 tags): media (menos el ícono), files, pdf-viewer. |
| `iswc-docs` | https://github.com/Jeff-Aporta/iswc-docs | **submódulo** | IS-Swagger (visor OpenAPI, `sw-`). **No es plugin registrado** del kit todavía (no publica `iswc-plugin/v1`); está aquí para migrarlo con `create-iswc-lib`. |

El kit enruta los plugins por su **registro** (`base/is-webcomponents/scripts/plugins.json`, que publica
`dist/cdn/plugins.json`): `L.load('iswc-card')` pide el registro, carga `iswc-ui` por su SHA y registra el tag.
Los repos-plugin se crean con `create-iswc-lib` (ver `agents/runbooks/crear-lib-iswc.md`).

El meta repo **fija el commit** de cada base: así, cada estado de `iswc-full` es reproducible.

Los SHA fijados están en [`PINES.json`](PINES.json).

| Acción | PC | VPS |
| --- | --- | --- |
| Clonar con el kit | `git clone --recurse-submodules https://github.com/Jeff-Aporta/iswc-full.git` (la app de diagramas viene dentro) | igual |
| Traerlos en un clon existente | `git submodule update --init --recursive` | igual |
| Avanzar un plugin | `git submodule update --remote base/<plugin>` y commit del meta repo; el pin que sirve el CDN es el del **registro del kit** (`pinRegistro` en `PINES.json`) |
| Avanzar el kit a lo último de `main` | `git submodule update --remote --merge` y commit del meta repo | igual |
| Ver los SHA fijados | `git submodule status` y `git log --oneline -- base/iswc-diagrams` | igual |

## Reglas

1. **No se borra ni se archiva un repo base.** El kit se sirve por CDN desde el repo de GitHub: borrarlo
   rompe el CDN (y con él el monitor y todas las apps). Se actualiza **subiendo el pin**, no borrando.
   Detalle en [`agents/specs/iswc-full-estructura.md`](../agents/specs/iswc-full-estructura.md) §2.
2. **Desde aquí el código es de solo lectura.** Se trabaja en el repo del base y aquí se actualiza el
   puntero (el submódulo del kit) o el commit que la absorbió (la app de diagramas).
3. **La capa de agentes sí se consolida aquí**, en `agents/`: es la documentación compartida del
   ecosistema y se mantiene unificada (un documento, con enlaces; no dos copias).

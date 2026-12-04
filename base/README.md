# base/ — las bases del meta repo

Las bases del ecosistema ISWC viven aquí de **dos maneras** (cambió el 4-dic-2026, cuando se consolidaron):

| Base | Repo | Cómo vive aquí | Qué es |
| --- | --- | --- | --- |
| `is-webcomponents` | https://github.com/Jeff-Aporta/is-webcomponents | **submódulo** | El **kit** (`iswc-*`): web components, loader, estilos y build. **Fuente de publicación del CDN: no se borra nunca.** |
| `iswc-diagrams` | https://github.com/Jeff-Aporta/iswc-diagrams | **subtree** (desde el 4-dic-2026) | La **app de diagramas** (`iswd-*`), un plugin que se apoya en el kit. Su código y su historial están en este repo; su repo de GitHub **no se borra** (tiene un pin CDN vivo). |

El meta repo **fija el commit** de cada base: así, cada estado de `iswc-full` es reproducible.

Los SHA fijados están en [`PINES.json`](PINES.json).

| Acción | PC | VPS |
| --- | --- | --- |
| Clonar con el kit | `git clone --recurse-submodules https://github.com/Jeff-Aporta/iswc-full.git` (la app de diagramas viene dentro) | igual |
| Traerlos en un clon existente | `git submodule update --init --recursive` | igual |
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

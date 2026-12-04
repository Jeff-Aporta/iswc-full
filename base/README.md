# base/ — los repos base, como submódulos

Los repos base del ecosistema ISWC viven aquí como **submódulos git** (el mismo patrón que `muestralo-full`).
El meta repo **fija el commit** de cada base: así, cada estado de `iswc-full` es reproducible.

| Submódulo | Repo | Qué es |
| --- | --- | --- |
| `is-webcomponents` | https://github.com/Jeff-Aporta/is-webcomponents | El **kit** (`iswc-*`): web components, loader, estilos y build. **Fuente de publicación del CDN.** |
| `iswc-diagrams` | https://github.com/Jeff-Aporta/iswc-diagrams | La **app de diagramas** (`iswd-*`), un plugin que se apoya en el kit. |

Los SHA fijados están en [`PINES.json`](PINES.json).

| Acción | PC | VPS |
| --- | --- | --- |
| Clonar con submódulos | `git clone --recurse-submodules https://github.com/Jeff-Aporta/iswc-full.git` | igual |
| Traerlos en un clon existente | `git submodule update --init --recursive` | igual |
| Avanzar cada uno a lo último de `main` | `git submodule update --remote --merge` y commit del meta repo | igual |
| Ver los SHA fijados | `git submodule status` | igual |

## Reglas

1. **No se borra ni se archiva un repo base.** El kit se sirve por CDN desde el repo de GitHub: borrarlo
   rompe el CDN (y con él el monitor y todas las apps). Se actualiza **subiendo el pin**, no borrando.
   Detalle en [`agents/specs/iswc-full-estructura.md`](../agents/specs/iswc-full-estructura.md) §2.
2. **Desde aquí el código es de solo lectura.** Se trabaja en el repo del base y aquí se actualiza el
   puntero (el submódulo).
3. **La capa de agentes sí se consolida aquí**, en `agents/`: es la documentación compartida del
   ecosistema y se mantiene unificada (un documento, con enlaces; no dos copias).

# iswc-full — repo maestro de ISWC

Meta repo del ecosistema ISWC: **une el kit y las apps en un solo sitio** y contiene la **capa de agentes
consolidada** (specs, skills, runbooks, scripts y la filosofía de cada repo). No tiene código de producto:
el código vive en los repos base, aquí como **submódulos git**.

| Qué | Dónde | Repo |
| --- | --- | --- |
| El **kit** (`iswc-*`): web components, loader, estilos, build | [`base/is-webcomponents/`](base/is-webcomponents/) | [Jeff-Aporta/is-webcomponents](https://github.com/Jeff-Aporta/is-webcomponents) |
| Los **plugins** (componentes `iswc-*` servidos por el registro del kit): interfaz y medios, datos y diagramas, documentacion | [`base/iswc-ui-kit/`](base/iswc-ui-kit/) · [`base/iswc-data-kit/`](base/iswc-data-kit/) · [`base/iswc-docs-kit/`](base/iswc-docs-kit/) | [iswc-ui-kit](https://github.com/Jeff-Aporta/iswc-ui-kit) · [iswc-data-kit](https://github.com/Jeff-Aporta/iswc-data-kit) · [iswc-docs-kit](https://github.com/Jeff-Aporta/iswc-docs-kit) |
| Las **vistas** (paneles front por template HTML con `{{variables}}`, solo con componentes `iswc-*`; las sirve el soporte de DER) | [`base/iswc-ui-kit/views/`](base/iswc-ui-kit/views/) | [Jeff-Aporta/iswc-ui-kit](https://github.com/Jeff-Aporta/iswc-ui-kit) |
| **IS-Swagger** (visor OpenAPI; ya es plugin registrado) | [`base/iswc-docs-kit/`](base/iswc-docs-kit/) | [Jeff-Aporta/iswc-docs-kit](https://github.com/Jeff-Aporta/iswc-docs-kit) |
| La **app de diagramas** (`iswd-*`): plugin sobre el kit | [`base/iswc-data-kit/`](base/iswc-data-kit/) | [Jeff-Aporta/iswc-data-kit](https://github.com/Jeff-Aporta/iswc-data-kit) |
| La **capa de agentes** (consolidada de los dos) | [`agents/`](agents/) | este repo |
| Los **pines** (submódulos y CDN) | [`base/PINES.json`](base/PINES.json) | este repo |
| La **arquitectura** (las piezas, el árbol y el flujo de carga) | [`agents/ARQUITECTURA.md`](agents/ARQUITECTURA.md) | este repo |
| El **estado** del ecosistema (repos, SHA, tags y pendientes) | [`agents/specs/ESTADO-ECOSISTEMA.md`](agents/specs/ESTADO-ECOSISTEMA.md) | este repo |
| La **copia del registro** de plugins (la fuente es el kit) | [`registry/plugins.json`](registry/plugins.json) | este repo |
| Los **repos apartados** (los clones viejos: no se borran, se apartan) | [`agents/specs/APARTADOS.md`](agents/specs/APARTADOS.md) | este repo |
| El **plan y el informe del refactor a plugins** | [`REFACTOR-PLUGINS.md`](REFACTOR-PLUGINS.md) · [`docs/INFORME-REFACTOR-PLUGINS.md`](docs/INFORME-REFACTOR-PLUGINS.md) · [`briefs/refactor-plugins/`](briefs/refactor-plugins/) | este repo |
| La **documentación** (los informes y los datos de los trabajos ya cerrados) | [`docs/`](docs/) | este repo |
| El **índice maestro** (todos los `.md`, cero huérfanos) | [`AGENTS.md`](AGENTS.md) | este repo |
| La **estructura** y el aviso del CDN | [`agents/specs/iswc-full-estructura.md`](agents/specs/iswc-full-estructura.md) | este repo |

## Cómo se trabaja aquí

```bash
git clone --recurse-submodules https://github.com/Jeff-Aporta/iswc-full.git
cd iswc-full
git submodule update --init --recursive   # si el clon fue sin submódulos
node agents/scripts/ecosystem/verify-structure.mjs   # submódulos en su pin + CDN del kit sirviendo
```

| Acción | Cómo |
| --- | --- |
| Ver qué SHA fija cada base | `git submodule status` (o [`base/PINES.json`](base/PINES.json)) |
| Avanzar un base a lo último de `main` | `git submodule update --remote --merge` y commit del meta repo |
| Copiar la capa de agentes de un base | `cp -a <base>/agents/. agents/` y unificar (ver [`agents/specs/iswc-full-estructura.md`](agents/specs/iswc-full-estructura.md) §3) |
| Re-anclar los enlaces a las rutas nuevas | `node agents/scripts/ecosystem/repath-links.mjs --kit <ruta> --diagrams <ruta> --aplicar` |
| Regenerar el índice maestro | `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta> --aplicar` |
| Comprobar que no quedan huérfanos | `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta> --verificar-indice` |

## Dónde vive cada cosa

```
iswc-full/
├── AGENTS.md            índice maestro de TODOS los .md (cero huérfanos)
├── README.md            este documento
├── .agents.json         excepciones al estándar de agentes
├── .dsh-agentes.json    gate del repo
├── registry/            copia del registro de plugins (plugins.json)
├── REFACTOR-PLUGINS.md   el plan del refactor a plugins
├── briefs/              los briefs de sus tareas
├── docs/                la documentación del repo (con su índice)
│   └── INFORME-REFACTOR-PLUGINS.md  informe del refactor a plugins
├── base/
│   ├── PINES.json       los SHA fijados (submódulos y CDN)
│   ├── README.md        qué es cada submódulo y cómo se actualiza
│   ├── is-webcomponents/  submódulo: el kit = núcleo + enrutador (fuente de publicación del CDN)
│   ├── iswc-ui-kit/ iswc-data-kit/          submódulos: los plugins (interfaz y medios, datos y diagramas)
│   ├── iswc-docs-kit/     submódulo: IS-Swagger (plugin registrado)
│   └── (vistas por template y diagramas: viven en los plugins de arriba)
└── agents/              la capa de agentes consolidada
    ├── ARQUITECTURA.md  las piezas, el árbol y el flujo de carga
    ├── specs/           el QUÉ (kit + apps + la estructura de este repo)
    ├── skills/          las skills que cargan los agentes
    ├── runbooks/        el CÓMO (encargos repetibles, con sus scripts)
    ├── scripts/         las herramientas de los agentes
    └── filosofia/       el AGENTS.md/README.md de cada repo base (copias de contexto)
```

## Aviso: el kit no se borra nunca

`Jeff-Aporta/is-webcomponents` **se queda**: es la **fuente de publicación del CDN** por el que se sirve el
kit, y el monitor y todas las apps lo consumen por **SHA exacto**. Borrarlo rompe el CDN, el monitor y las
apps. El detalle, con los SHA y el qué hacer en su lugar, está en
[`agents/specs/iswc-full-estructura.md`](agents/specs/iswc-full-estructura.md) §2.

## Reglas

- **No se borra ni se archiva ningún repo base** (ni el kit ni las apps): se actualiza por pin.
- **No se edita el código desde aquí**: los submódulos son de solo lectura en el meta repo; se trabaja en
  su propio repo y aquí se actualiza el puntero.
- **La capa de agentes es única**: si un documento ya está en `agents/`, no se copia dos veces; se unifica
  con enlaces.
- **El índice es el gate**: `AGENTS.md` enlaza todos los `.md` (cero huérfanos) y el gate lo comprueba.

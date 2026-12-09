# iswc-full — repo maestro de ISWC

Meta repo del ecosistema ISWC: **une el kit y las apps en un solo sitio** y contiene la **capa de agentes
consolidada** (specs, skills, runbooks, scripts y la filosofía de cada repo). No tiene código de producto:
el código vive en los repos base, aquí como **submódulos git**.

| Qué | Dónde | Repo |
| --- | --- | --- |
| El **kit** (`iswc-*`): web components, loader, estilos, build | [`base/is-webcomponents/`](base/is-webcomponents/) | [Jeff-Aporta/is-webcomponents](https://github.com/Jeff-Aporta/is-webcomponents) |
| Los **plugins** (componentes `iswc-*` servidos por el registro del kit): interfaz, datos, medios | [`base/iswc-ui/`](base/iswc-ui/) · [`base/iswc-datos/`](base/iswc-datos/) · [`base/iswc-medios/`](base/iswc-medios/) | [iswc-ui](https://github.com/Jeff-Aporta/iswc-ui) · [iswc-datos](https://github.com/Jeff-Aporta/iswc-datos) · [iswc-medios](https://github.com/Jeff-Aporta/iswc-medios) |
| Las **vistas** (paneles front por template HTML con `{{variables}}`, solo con componentes `iswc-*`; las sirve el soporte de DER) | [`base/iswc-views/`](base/iswc-views/) | [Jeff-Aporta/iswc-views](https://github.com/Jeff-Aporta/iswc-views) |
| **IS-Swagger** (visor OpenAPI; aún no es plugin registrado) | [`base/iswc-docs/`](base/iswc-docs/) | [Jeff-Aporta/iswc-docs](https://github.com/Jeff-Aporta/iswc-docs) |
| La **app de diagramas** (`iswd-*`): plugin sobre el kit | [`base/iswc-diagrams/`](base/iswc-diagrams/) | [Jeff-Aporta/iswc-diagrams](https://github.com/Jeff-Aporta/iswc-diagrams) |
| La **capa de agentes** (consolidada de los dos) | [`agents/`](agents/) | este repo |
| Los **pines** (submódulos y CDN) | [`base/PINES.json`](base/PINES.json) | este repo |
| La **arquitectura** (las piezas, el árbol y el flujo de carga) | [`agents/ARQUITECTURA.md`](agents/ARQUITECTURA.md) | este repo |
| El **estado** del ecosistema (repos, SHA, tags y pendientes) | [`agents/specs/ESTADO-ECOSISTEMA.md`](agents/specs/ESTADO-ECOSISTEMA.md) | este repo |
| La **copia del registro** de plugins (la fuente es el kit) | [`registro/plugins.json`](registro/plugins.json) | este repo |
| El **plan y el informe del refactor a plugins** | [`planes/REFACTOR-PLUGINS.md`](planes/REFACTOR-PLUGINS.md) · [`INFORME-REFACTOR-PLUGINS.md`](INFORME-REFACTOR-PLUGINS.md) · [`briefs/refactor-plugins/`](briefs/refactor-plugins/) | este repo |
| El **índice maestro** (todos los `.md`, cero huérfanos) | [`AGENTS.md`](AGENTS.md) | este repo |
| La **estructura** y el aviso del CDN | [`agents/specs/iswc-full-estructura.md`](agents/specs/iswc-full-estructura.md) | este repo |

## Cómo se trabaja aquí

```bash
git clone --recurse-submodules https://github.com/Jeff-Aporta/iswc-full.git
cd iswc-full
git submodule update --init --recursive   # si el clon fue sin submódulos
node agents/scripts/verificar-estructura.mjs   # submódulos en su pin + CDN del kit sirviendo
```

| Acción | Cómo |
| --- | --- |
| Ver qué SHA fija cada base | `git submodule status` (o [`base/PINES.json`](base/PINES.json); `base/iswc-diagrams/` es un subtree, no un submódulo) |
| Avanzar un base a lo último de `main` | `git submodule update --remote --merge` y commit del meta repo |
| Copiar la capa de agentes de un base | `cp -a <base>/agents/. agents/` y unificar (ver [`agents/specs/iswc-full-estructura.md`](agents/specs/iswc-full-estructura.md) §3) |
| Re-anclar los enlaces a las rutas nuevas | `node agents/scripts/reencaminar-enlaces.mjs --kit <ruta> --diagrams <ruta> --aplicar` |
| Regenerar el índice maestro | `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta> --aplicar` |
| Comprobar que no quedan huérfanos | `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta> --verificar-indice` |

## Dónde vive cada cosa

```
iswc-full/
├── AGENTS.md            índice maestro de TODOS los .md (cero huérfanos)
├── README.md            este documento
├── .agents.json         excepciones al estándar de agentes
├── .dsh-agentes.json    gate del repo
├── registro/            copia del registro de plugins (plugins.json)
├── planes/ briefs/      el plan del refactor a plugins y los briefs de sus tareas
├── INFORME-REFACTOR-PLUGINS.md  informe del refactor a plugins
├── base/
│   ├── PINES.json       los SHA fijados (submódulos y CDN)
│   ├── README.md        qué es cada submódulo y cómo se actualiza
│   ├── is-webcomponents/  submódulo: el kit = núcleo + enrutador (fuente de publicación del CDN)
│   ├── iswc-ui/ iswc-datos/ iswc-medios/   submódulos: los plugins (interfaz, datos, medios)
│   ├── iswc-docs/         submódulo: IS-Swagger (aún no es plugin registrado)
│   ├── iswc-views/        submódulo: las vistas por template (iswv-)
│   └── iswc-diagrams/     subtree: la app de diagramas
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

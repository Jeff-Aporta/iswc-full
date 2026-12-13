---
title: AGENTS.md — la skill iswc-foundation (subproyecto)
tags: [iswc-full, skills, subproyecto]
aliases: [AGENTS, agents]
---

# AGENTS.md — la skill `iswc-foundation` es un subproyecto

Esta carpeta es un **subproyecto**: tiene su propio `AGENTS.md`, sus propias referencias y sus propias
plantillas, y **sus rutas son las de la app que la skill crea**, no las del repo maestro.

- `references/` — el CÓMO de fundar o extender una app ISWC.
- `templates/` — la semilla de una app nueva (`specs/`, `src/`, `view/`, `agents/tests/`).
- `templates-lib/` — la semilla de una LIB (plugin) nueva.
- `tools/` — `create-iswc-app`, `create-iswc-lib`, `migrar-a-plugin`, `comparar-estructura`… (se ejecutan
  contra la app que se está creando).

Por eso, dentro de esta carpeta **no se reescriben las rutas relativas**: un `specs/foundation/…` o un
`skills/iswc-base/…` que aparece aquí es la ruta que tendrá **la app**, no la de este repo. Ese es el motivo
de que esta carpeta tenga su propio `AGENTS.md`: la herramienta del estándar de agentes respeta las rutas
relativas de un subproyecto y no las toca.

La capa de agentes de este repo maestro (la de verdad, la que se indexa en el [`AGENTS.md`](../../../../AGENTS.md)
raíz) está en [`agents/`](../../): ahí sí se aplica el criterio de unificación (un documento, con enlaces).

Para la **skill general del kit** (la que se siembra en `specs/iswc/kit/` de cada app), la versión canónica de
este repo está en [`agents/skills/iswc-base/`](../iswc-base/).

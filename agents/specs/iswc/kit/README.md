---
title: kit — copia unificada de la skill del kit
tags: [iswc-full, specs, consolidation]
aliases: [README, readme]
---

# `kit/` — copia unificada de la skill del kit

Este directorio **ya no aloja la copia de la skill del kit**: antes había aquí una copia fijada de la
skill del kit (`SKILL.md`, `PROMPT.md`, `catalog.md`, `reference.md` y `tools/*.md`), sembrada en
`iswc-diagrams` por `create-iswc-app` y refrescada con `deno task vendor:ISWC`.

En la capa consolidada de `iswc-full` la **versión canónica y única** de esa skill vive en:

| Documento | Ruta canónica |
| --- | --- |
| Skill general del kit | [`agents/skills/iswc-base/SKILL.md`](../../agents/skills/iswc-base/SKILL.md) |
| Instrucciones para LLM | [`agents/skills/iswc-base/PROMPT.md`](../../agents/skills/iswc-base/PROMPT.md) |
| Catálogo de componentes `iswc-*` | [`agents/skills/iswc-base/catalog.md`](../../agents/skills/iswc-base/catalog.md) |
| Intención → componente | [`agents/skills/iswc-base/reference.md`](../../agents/skills/iswc-base/reference.md) |
| Inventario | [`agents/skills/iswc-base/inventario.md`](../../agents/skills/iswc-base/inventario.md) |
| Herramientas (`/iswc-base:build`, `:local`, `:migrate`, `:runtime`) | [`agents/skills/iswc-base/tools/`](../../agents/skills/iswc-base/tools/) |

**Por qué se unifica**: la copia de `iswc-diagrams` y la del kit eran el mismo documento en dos revisiones
(la copia se refrescaba al subir el pin). Mantener las dos duplicaba el contenido y hacía divergir la
documentación. Ahora hay una sola fuente, la del kit, y la copia fijada al pin sigue existiendo en el repo
que la consume: [`base/iswc-diagrams/agents/specs/iswc/kit/`](../../../base/iswc-diagrams/agents/specs/iswc/kit/).

> Si esta app necesita su propia copia fijada (para trabajar sin red), se vendoriza desde
> `base/is-webcomponents` con `deno task vendor:ISWC`, como se explica en
> [`agents/specs/iswc/actualizar-pin.md`](../actualizar-pin.md). No se edita a mano.

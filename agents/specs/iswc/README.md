---
title: agents/specs/iswc — skills del kit iswc-base para esta app
tags: [iswc-diagrams, specs]
aliases: [README, readme]
---

# agents/specs/iswc — skills del kit iswc-base para esta app

Las skills del kit que usa esta app. Son el estándar común de TODAS las apps ISWC: si una regla cambia,
cambia en el kit (`base/is-webcomponents`) y se vuelve a sembrar.
La **skill general del kit** (la que estaba sembrada en `kit/`) ya está unificada aquí: su versión
canónica vive en [`agents/skills/iswc-base/`](agents/skills/iswc-base) (ver [`kit/README.md`](kit/README.md)).

| Skill | Cuándo |
| --- | --- |
| [[agents/skills/iswc-base/SKILL|agents/skills/iswc-base/SKILL.md]] · [[agents/skills/iswc-base/catalog|agents/skills/iswc-base/catalog.md]] · [[agents/skills/iswc-base/reference|agents/skills/iswc-base/reference.md]] | **Primero, siempre**: la skill general del kit con el índice de TODOS los componentes `iswc-*` (catálogo) y el mapa intención → componente. Antes de crear una pieza, busca aquí la que ya existe |
| [[agents/specs/iswc/nuevo-componente|nuevo-componente.md]] | Crear un componente `iswd-*` (4 archivos + registro + props Zod) |
| [[agents/specs/iswc/demo-componente|demo-componente.md]] | Escribir o ampliar el playground `.json` y la ficha `.md` de un componente |
| [[agents/specs/iswc/nueva-vista|nueva-vista.md]] | Crear una vista `view/<v>/` (shell, index aislado, demo, utils) |
| [[agents/specs/iswc/actualizar-pin|actualizar-pin.md]] | Subir el kit a otro SHA (pin + vendor + gate) |

Specs y pruebas se escriben con [[agents/specs/especificar-what|../especificar-what.md]]. El estándar
completo (arquitectura, build, estilos, Zod, pruebas, sync):
[iswc-foundation/SKILL.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/92208c8e9e9bca9e0fa6fa944b5ee2ee98f08a0c/skills/iswc-foundation/SKILL.md).
En el repo de la app, `kit/` es una copia fijada al SHA del pin (no se edita): `deno task vendor:ISWC` la
refresca al subir el pin, junto con las herramientas del kit.

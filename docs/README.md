---
title: iswc-full · Documentación
description: "El índice de la documentación del meta repo: qué hay en docs/ y para qué sirve cada documento."
Estado: vigente
Autor: Jeff Aporta
tags: [docs, indice]
aliases: [README, readme]
---

# iswc-full · Documentación

Los documentos del meta repo que **no son de la capa de agentes**: los informes y los datos de los
trabajos ya cerrados. La capa de agentes (specs, skills, runbooks y scripts) vive en
[`agents/`](../agents/), y el **índice maestro de TODOS los `.md` del repo** está en
[`AGENTS.md`](../AGENTS.md) (cero huérfanos; lo vigila `migrar-agents.mjs --verificar-indice`).

> Este repo no tiene código de producto: el código vive en los submódulos de `base/`, aquí solo como
> punteros. El detalle, en [`agents/specs/iswc-full-estructura.md`](../agents/specs/iswc-full-estructura.md).

## Documentos

| Documento | Para qué sirve |
|---|---|
| [INFORME-REFACTOR-PLUGINS.md](INFORME-REFACTOR-PLUGINS.md) | Que se encontro, donde estaba, que dice y que falta. La base factual del plan [`REFACTOR-PLUGINS.md`](../REFACTOR-PLUGINS.md). |

## También en la raíz del repo

| Documento | Para qué sirve |
|---|---|
| [`REFACTOR-PLUGINS.md`](../REFACTOR-PLUGINS.md) | El plan del refactor a plugins: la arquitectura destino, las 3 categorias, el mapa de repos y las tareas T0..T10. |
| [`README.md`](../README.md) | La presentación del meta repo: qué es, qué hay dentro y cómo se trabaja aquí. |
| [`AGENTS.md`](../AGENTS.md) | El índice maestro de todos los `.md` del repo (cero huérfanos) y las reglas que no se rompen. |

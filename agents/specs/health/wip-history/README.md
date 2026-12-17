---
title: Historial — la campaña types-strong-2026 del kit
description: "El archivo canonico del historial de checkpoints de la campaña types-strong-2026 del kit (tandas cerradas, locks, handoff y plan): historia, no documentacion viva. El kit ya no lleva su copia en el indice."
tags: [iswc-full, specs]
aliases: [historial, wip-history]
---

# Historial — la campaña types-strong-2026 del kit

Esta carpeta es el **archivo canónico** del historial de checkpoints de la campaña
`types-strong-2026` del kit `is-webcomponents` (tandas T1–T10, reparto de ficheros por worktree,
handoff y plan activo). Son las actas de una tanda **cerrada**: historia, no documentación viva.

- Las rutas de los ficheros van adaptadas a este meta repo (`base/is-webcomponents/...`): es la
  copia consolidada que el meta repo guarda del kit.
- El **17-dic-2026** el kit quitó su copia duplicada de `agents/specs/health/wip-history/` (17
  ficheros) para que su índice maestro no arrastrara el historial de una campaña ya cerrada
  (encargo `depurar-is-webcomponents`). Nada se perdió: esta carpeta es la copia canónica y el
  historial de git del kit también la conserva.
- Lo **vivo** que solo vivía en esos checkpoints se rescató al kit:
  - el tour pre-push y post-push → `base/is-webcomponents/agents/runbooks/tour-deploy.md`
    (regla activa: sus tareas `prepush` y `postpush` siguen en el `deno.json` del kit);
  - el plan ya cerrado de los 16 `<is-X-editor>` → `base/is-webcomponents/agents/specs/plan-editors.md`
    (las 13 decisiones, el contrato canónico, los gates y el reparto de ficheros; pendiente de la
    luz verde del autor y con el dominio de diagramas ya en la LIB de datos).

Las lecciones de la campaña (sub-agentes que no commitean, ficheros stray, atascos de
`write`) están ya en las specs vivas del kit (`agents/specs/lessons.md`).

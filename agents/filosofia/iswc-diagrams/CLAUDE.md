---
title: CLAUDE.md — ISWC Diagrams
tags: [iswc-diagrams, raiz]
aliases: [CLAUDE, claude]
---

> **Copia de contexto.** Este documento es el `AGENTS.md`/`README.md` del app de diagramas (`Jeff-Aporta/iswc-diagrams`), que en este repo
> maestro vive como submódulo en `base/iswc-diagrams/`. Se copia aquí para que un agente del meta repo
> tenga la filosofía de cada repo a mano. **La fuente de verdad es el submódulo**: si algo cambia
> allí, se actualiza allí y se vuelve a copiar aquí. Sus enlaces apuntan a las rutas de este repo
> maestro (`agents/...` para la capa de agentes, `base/<repo>/...` para el código).

# CLAUDE.md — ISWC Diagrams

Contrato completo en [[base/iswc-diagrams/AGENTS|AGENTS.md]]. Estándar común de las apps ISWC:
[iswc-foundation](https://github.com/Jeff-Aporta/is-webcomponents/blob/92208c8e9e9bca9e0fa6fa944b5ee2ee98f08a0c/skills/iswc-foundation/SKILL.md).

- Orden: `AGENTS.md` → `agents/specs/README.md` → spec del área → skill de `agents/specs/iswc/`.
- Hecho = `deno task test:all` en verde.
- No editar `base/iswc-diagrams/src/vendor/`; no usar `@main`/`@latest`; no reinventar lo que el kit trae.

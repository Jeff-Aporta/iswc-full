---
title: Specs ISWC (SDD) — capa consolidada
tags: [iswc-full, iswc-base, iswc-diagrams, specs]
aliases: [README, readme]
---

# Specs ISWC (SDD) — capa consolidada

Capa de especificaciones **consolidada**: las del kit (`iswc-base`) y las de las apps (`iswc-diagrams`).
Cada spec se mantiene en el repo al que pertenece (aquí están las dos copias, unificadas por criterio: un
solo documento, con enlaces) y esta es la puerta de entrada única para un agente del meta repo.

Contrato vigente del kit. **No sustituye** [[constraints|constraints.md]] / [[lessons|lessons.md]]: el spec dice qué debe pasar; el diario dice qué pasó y por qué.

Cómo se trabaja: [[flujo-sdd|flujo-sdd.md]] — spec → tasks → ejecución → gate.

Planes fechados de una sesión viven en `docs/superpowers/` (si existen). Al cerrarse: fusionar aquí o añadir un ADR.

## Mapa

| Capa | Ruta | Pregunta |
|------|------|----------|
| Proceso | [[flujo-sdd|flujo-sdd.md]] | ¿Cómo se aborda un cambio? |
| Constitution | [[constitution|constitution.md]] | ¿Qué no se negocia? |
| Constraints | [[constraints|constraints.md]] | ¿Qué está prohibido? |
| Spec | [[agents/specs/galeria/spec|galeria/spec.md]] | ¿Cómo funciona la galería y los previews? ¿Cómo se arma la demo compartida de una app? |
| Spec | [[agents/specs/cdn|cdn.md]] | ¿Cómo se publica por CDN? |
| Spec | [[agents/specs/ecosistema/spec|ecosistema/spec.md]] | ¿Cómo se reparte el ecosistema ISWC (LIBs y APPs), cómo se distribuye por loader plugin, cómo son las demos y qué md cubre cada skill? |
| Spec | [[agents/specs/ESTADO-ECOSISTEMA|ESTADO-ECOSISTEMA.md]] | ¿Qué repos hay, con qué SHA están publicados, cuántos tags traen y qué queda pendiente? |
| Spec | [[componentes|componentes.md]] | ¿Qué forma tiene un `is-*`? |
| Spec | [[iconos|iconos.md]] | ¿Cómo se resuelven los iconos? |
| Spec | [[documentacion|documentacion.md]] | ¿Cómo se documenta para agentes? |
| Spec | [[testing|testing.md]] | ¿Qué hace verde el gate? |
| Spec | [[agents/specs/repo/spec|repo/spec.md]] | ¿Cómo es el repo (estructura, comandos, convenciones, bases compartidas)? |
| Spec | [[agents/specs/typescript/spec|typescript/spec.md]] | ¿Cómo se tipa el kit? |
| Spec | [[playground|playground.md]] (doc del componente) | ¿Cómo es el playground único (stage+knobs CDN)? |
| Spec | [[agents/specs/diagramas/spec|diagramas/spec.md]] | ¿Qué gramática comparten los diagramas (rieles, flujo, curvas, general vs restringidos)? |
| Spec | [[agents/specs/herramientas/spec|herramientas/spec.md]] | ¿Cómo corren las herramientas online (render-lote sin checkout) y qué vigila el inventario de pines (cabeceras `@vendor`)? |
| Spec | [[agents/specs/app-shell/spec|app-shell/spec.md]] | ¿Qué garantizan el armazón de app, sus pestañas y el acceso/sesión de la barra? |
| Spec | [[agents/specs/urls-cortas/spec|urls-cortas/spec.md]] | ¿Qué pasa cuando una app se abre con un enlace corto (`#u-<código>`): a dónde lleva y qué se ve si ya no sirve? |
| Spec | [[paridad-webawesome|paridad-webawesome.md]] | ¿Qué le falta al molde frente a Web Awesome (reactividad, form-associated, i18n, overlays, eventos, a11y) y cómo se migra (F8)? |
| Plan | [[iswc-refactor-plan|iswc-refactor-plan.md]] | Refactor ISWC 2026-09-08 (H1-H10 + S-PUERTO) |
| Plan | [[agents/specs/cdn|cdn.md]] (F3/F7, el plan vive aqui) | Carga modular perezosa del kit, alias `@jeff-aporta/iswc-base`, loader en capas y retiro de `iswc-graficas` (2026-11-04) |
| Reporte | [[iswc-refactor-f6|iswc-refactor-f6.md]] | F6 del refactor ISWC 2026-09-08 (gates verdes) |
| Plantillas | [[whatsapp-bot/tests/plantillas.test.ts|plantillas/]] | `spec.template.md`, `tasks.template.md` |
| ADR | [[adr|adr.md]] | Decisiones cerradas |
| Lesson | [[lessons|lessons.md]] | Índice del diario |

## Specs de las apps (repo `iswc-diagrams`)

**Normativo**: [[agents/specs/FOUNDATION|FOUNDATION.md]], [[agents/specs/W2H|W2H.md]] y
[[agents/specs/foundation/README|foundation/]]. Si algo en otra parte contradice a `foundation/`, gana
`foundation/`.

| Ruta | Para qué |
| --- | --- |
| [[agents/specs/FOUNDATION|FOUNDATION.md]] | Cómo reconstruir la app SOLO desde las specs (prompt para agentes) |
| [[agents/specs/W2H|W2H.md]] | Cómo mantener las specs al día en cada cambio (What → How) |
| [[agents/specs/especificar-what|especificar-what.md]] | Cómo se escriben specs y pruebas WHAT (estándar ISWC) |
| [[agents/specs/foundation/README|foundation/]] | Specs fundación numeradas (`NN-tema.md`), con requisitos `[W-]`, `[HW-]`, `[HS-]` |
| [[agents/specs/iswc/README|iswc/]] | Skills operativas del kit (componente, demo, vista, pin); la skill general del kit vive en [[agents/skills/iswc-base/README\|agents/skills/iswc-base/]] |
| [[agents/specs/estandar-homogenizacion|estandar-homogenizacion.md]] | El estándar de homogeneización de la app (estructura, índice y visor) |
| [[agents/runbooks/README|../agents/runbooks/README.md]] | Tareas aprendidas (encargos repetibles ya resueltos, con sus scripts) |

Orden de lectura para un agente: este README → `especificar-what.md` → `agents/skills/iswc-base/catalog.md`
(qué componentes del kit existen) → la spec fundación del área → la skill de `iswc/` de la tarea.

## Cómo leer

1. [[constitution|constitution.md]] y [[constraints|constraints.md]].
2. `specs/<dominio>/spec.md` del área que tocas.
3. Entrada en [[lessons|lessons.md]] si el síntoma ya ocurrió.

## Dominios

Un cambio nuevo = sección en el spec del dominio, o carpeta nueva bajo `agents/specs/` si el dominio no existe. **Prohibido** `spec-foo.md` suelto en la raíz de `agents/specs/`.

Cada regla irreversible debe tener verificación en `agents/tests/*.test.mjs` o comando documentado en el spec. Un spec sin guardián citado es una intención, no una regla.

---
title: iswc-full — estructura del repo maestro y por qué el kit no se borra
tags: [iswc-full, estructura, cdn, pin]
Estado: vigente
Autor: Jeff Aporta
aliases: [estructura, iswc-full-estructura]
---

# iswc-full — estructura del repo maestro y por qué el kit no se borra

## 1. Qué es este repo

`iswc-full` es el **repo maestro de ISWC**: el meta repo que une las dos piezas del ecosistema.

| Pieza | Dónde vive | Qué es |
| --- | --- | --- |
| El **kit** (`iswc-*`) | [`base/is-webcomponents/`](../../base/is-webcomponents/) · GitHub: `Jeff-Aporta/is-webcomponents` | Los web components, el loader, los estilos y el build. **Es la fuente de publicación del CDN.** |
| La **app de diagramas** (`iswd-*`) | [`base/iswc-diagrams/`](../../base/iswc-diagrams/) · GitHub: `Jeff-Aporta/iswc-diagrams` | Los componentes de diagramas, que se apoya en el kit. Desde el 4-dic-2026 vive **dentro** de este repo (subtree). |
| La **capa de agentes** | [`agents/`](../) | `specs/`, `skills/`, `runbooks/`, `agents/scripts/`, `herramientas/` y la filosofía de cada repo, **consolidada de los dos**. |
| La puerta de entrada | [`AGENTS.md`](../../AGENTS.md) · [`README.md`](../../README.md) | Índice maestro (cero huérfanos) y mapa del repo. |

Las dos bases viven en `base/*` de **dos maneras** (cambió el 4-dic-2026, cuando se consolidaron):

| Base | Cómo vive aquí | Repo en GitHub |
|---|---|---|
| `is-webcomponents` (el kit) | **submódulo git** | `Jeff-Aporta/is-webcomponents` (no se borra nunca) |
| `iswc-ui`, `iswc-datos`, `iswc-medios`, `iswc-docs` (plugins) | **submódulo git** (desde el 6-dic-2026; pines en `base/PINES.json`, sección `plugins`) | `Jeff-Aporta/<repo>` (no se borran: el CDN sirve el SHA del registro) |
| `iswc-diagrams` (la app) | **subtree**: el código **y** su historial están en este repo | `Jeff-Aporta/iswc-diagrams` (no se borra: tiene un pin CDN vivo) |

El meta repo **fija el commit** de cada base: así, cada estado de `iswc-full` es reproducible.

| Acción | PC | VPS |
| --- | --- | --- |
| Clonar con el kit | `git clone --recurse-submodules https://github.com/Jeff-Aporta/iswc-full.git` | igual |
| Traer el kit en un clon existente | `git submodule update --init --recursive` | igual |
| Avanzar el kit a lo último de `main` | `git submodule update --remote --merge` y commit del meta repo | igual |
| Ver los SHA fijados | `git submodule status` y `git log --oneline -- base/iswc-diagrams` | igual |

## 2. AVISO CRÍTICO: el repo `Jeff-Aporta/is-webcomponents` NO se borra

> **Este repo no se borra. Ni se archiva, ni se renombra a la fuerza, ni se hace privado sin plan.**

**Por qué**: el kit **se sirve por CDN** y el CDN de jsDelivr lee **el repo de GitHub**, no este meta repo:

```
https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha>/dist/cdn/...
```

Varios dependientes apuntan a un **SHA exacto**, no a `main`:

| Consumidor | SHA pineado |
| --- | --- |
| El **monitor** (la tarjeta de encargos) | `7ebfd622f11afbd0a8708517493d13c0aa8bb117` |
| Las **apps ISWC** (`iswc-diagrams` y las demás, en su `deno.json`) | `3852636ef32d8a7198f3224b9df90b372eefafa5` |

Un SHA de jsDelivr **no caduca**: sigue sirviendo mientras el commit exista en el repo. Si el repo se borra:

1. **El CDN deja de servir el kit** en todos los SHA: los `@<sha>` devuelven 404.
2. **El monitor se rompe**: deja de poder auditar el kit que declara en su tarjeta.
3. **Todas las apps que consumen el kit se rompen**: el loader, los estilos y los componentes `iswc-*`
   dejan de cargar (404 en `dist/cdn/`), y con ellos las galerías y las vistas que los usan.

**Qué se hace en su lugar**: el repo `is-webcomponents` **se queda como fuente de publicación del CDN**.
Para actualizar el kit se sube el commit al repo (push) y se sube el SHA donde lo pinea cada consumidor
(el monitor, el `deno.json` de cada app). Este meta repo solo lo refleja:

- el **submódulo** `base/is-webcomponents` (el SHA que se está trabajando),
- el **pin del CDN** en el `deno.json` de cada app,
- y el **pin del monitor**.

**Comprobación rápida** (si el kit no carga, o antes de tocar los pines):

```bash
curl -sI https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@7ebfd622f11afbd0a8708517493d13c0aa8bb117/dist/cdn/core/is-base.min.css | head -1
# esperado: HTTP/2 200
```

Está automatizado en [`agents/scripts/verificar-estructura.mjs`](../agents/scripts/verificar-estructura.mjs), que
forma parte del gate de este repo.

**El mismo criterio aplica a `iswc-diagrams`**: es un plugin que se carga desde su propio repo, así que
tampoco se borra mientras lo consuman otras apps. **Evidencia (4-dic-2026)**: su CDN está pineado en
`1d56c75e0b649046728e04ec0acde4d71659607b` y lo consumen

| Consumidor | Dónde |
| --- | --- |
| La **app de datos** (`iswc-datos`) | `deno.json` (import map: `@jeff-aporta/iswc-diagrams/`) |
| La **plantilla de vídeo del sistema** | `dsh-full/herramientas/bitacoras/video/plantilla.html` |

Por eso el 4-dic-2026 se retiró **su clon** (su código y su historial pasaron a este repo como subtree) y
**su repo sigue en pie**: borrarlo devolvería 404 en ese pin y rompería esas dos cosas.

## 3. La capa de agentes consolidada

La capa de agentes de los dos repos base se copió aquí y se **unificó por criterio**:

| Regla | Qué significa |
| --- | --- |
| **Un solo documento** | Si el mismo `.md` existía en los dos repos, aquí hay **uno** con las dos versiones (o la del kit, que es la canónica) y **enlaces** al otro, no dos copias. |
| **El canónico es el del kit** | El kit es la fuente; las apps se apoyan en él. La copia fijada de una app vive en su repo (`base/iswc-diagrams/agents/specs/iswc/kit/`). |
| **Los enlaces apuntan a las rutas nuevas** | `agents/...` para la capa de agentes, `base/<repo>/...` para el código de cada submódulo. Lo hace [`agents/scripts/reencaminar-enlaces.mjs`](../agents/scripts/reencaminar-enlaces.mjs). |
| **El índice es el gate** | [`AGENTS.md`](../../AGENTS.md) enlaza **todos** los `.md` del repo (cero huérfanos). Lo comprueba `migrar-agents.mjs --verificar-indice`. |

### Cómo se mantiene al día

1. Cambia el documento **en su repo de origen** (el submódulo).
2. Se copia aquí y se unifica si ya existía (`cp` + criterio de unificación).
3. Se re-anclan los enlaces: `node agents/scripts/reencaminar-enlaces.mjs --kit <ruta> --diagrams <ruta> --aplicar`.
4. Se regenera el índice: `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta-de-iswc-full> --aplicar`.
5. Se verifica: `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta-de-iswc-full> --verificar-indice` → **0 huérfanos**.

## 4. Qué NO va en este repo

- **Código de producto** (`src/`, `assets/`, `dist/`, `view/`): vive en los repos base.
- **Los scripts de build/deploy** de cada repo base: viven en su repo (excepción declarada en su `.agents.json`).
- **Copias duplicadas**: si un documento ya está en `agents/`, no se vuelve a copiar con otro nombre.

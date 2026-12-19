---
title: Arquitectura del ecosistema ISWC (tras el reparto en plugins)
description: "La arquitectura final del ecosistema ISWC: el kit (nucleo), las LIBs de dominio y las APPs, con su estado real (publicados y con su SHA), el arbol final y el flujo de carga por loader plugin."
Estado: vigente
Autor: Jeff Aporta
tags: [iswc-full, arquitectura, plugins, loader, pins]
aliases: [arquitectura, ARQUITECTURA]
---

# Arquitectura del ecosistema ISWC

Que hay, donde vive y como se carga. El **que** exige cada pieza esta en
[[agents/specs/ecosistema/spec|ecosistema/spec.md]]; el estado del dia, con sus SHA y lo que queda
pendiente, esta en [[agents/specs/ESTADO-ECOSISTEMA|ESTADO-ECOSISTEMA.md]].

El mapa del ecosistema (que skill cubre que md, que LIBs y que APPs hay) tiene **una sola fuente**:
`agents/scripts/ecosistema.json` del kit. El indice (`INDICE.md`) y los bloques de las skills se **regeneran**
desde ahi; nadie los escribe a mano. La copia del registro de plugins que hay en este repo
([[registry/plugins.json|registry/plugins.json]]) es **una copia**: la fuente sigue siendo el kit.

## 1. Las piezas del ecosistema

| Pieza | Repo | Que es | Prefijo | Tags | SHA publicado |
|---|---|---|---|---|---|
| **Kit (nucleo)** | [Jeff-Aporta/is-webcomponents](https://github.com/Jeff-Aporta/is-webcomponents) | Web components, loader, estilos, tokens y build. Lo que **no** se reparte. | `iswc-` | 23 propios | `95ee962f8a8d2458b98b741fb5ff024eec22e5a8` (`main`) |
| **Plugin de interfaz** | [Jeff-Aporta/iswc-ui-kit](https://github.com/Jeff-Aporta/iswc-ui-kit) | Los dominios de interfaz: `actions`, `code`, `feedback`, `forms`, `isp`, `layout`, `navigation`, `overlays`. | `iswu-` | 155 | `639c61b246dce13bf2d6973ce2e7b9845da13ec0` (registro) |
| **Plugin de medios** | [Jeff-Aporta/iswc-ui-kit](https://github.com/Jeff-Aporta/iswc-ui-kit) | Foto, video, audio, ficheros y persons. | `iswm-` | (en el plugin de interfaz) | `639c61b246dce13bf2d6973ce2e7b9845da13ec0` (registro) |
| **Plugin de datos** | [Jeff-Aporta/iswc-data-kit](https://github.com/Jeff-Aporta/iswc-data-kit) | Metas, tablas, formularios de datos. | `iswdt-` | 50 | `ce4150cc2253af097877411d6cd7db9bdf8e0037` (registro) |
| **Plugin de diagramas** | [Jeff-Aporta/iswc-data-kit](https://github.com/Jeff-Aporta/iswc-data-kit) | Los diagramas (`iswd-*`), un plugin sobre el kit. | `iswd-` | (en el plugin de datos) | `ce4150cc2253af097877411d6cd7db9bdf8e0037` (registro) |
| **APP CRM** | [Jeff-Aporta/muestralo-crm](https://github.com/Jeff-Aporta/muestralo-crm) | El CRM (front y API). | `crm-` | 26 | `1f91ea4d08800253ef0e45d57bf1ede87406750b` |
| **APP Muestralo CLI** | [Jeff-Aporta/muestralo-cli](https://github.com/Jeff-Aporta/muestralo-cli) | El CLI de Muestralo. | `m2-` | 25 | `d00efe6118e343a3d133c983d6500f721bb8a9ff` |

> Los SHA son los **publicados** (los que el CDN sirve). El pin de una app nunca es `main`: es el SHA de
> 40 hex exacto que verifica el gate. El estado de cada repo y lo que falta por publicar esta en
> [[agents/specs/ESTADO-ECOSISTEMA|ESTADO-ECOSISTEMA.md]].
>
> El kit tiene ademas la migracion a plugins en su `main` local (5 commits por delante de GitHub): hasta que
> no se publica, el CDN sigue sirviendo el nucleo sin repartir.

## 2. El arbol final

### 2.1 El kit (nucleo)

```
Jeff-Aporta/is-webcomponents
├── src/components/          23 tags propios (31 fichas)
│   ├── helpers/             formato, observadores, md-render, lightbox, md-hydrate…
│   ├── media/               iswc-icon, iswc-icon-explorer
│   └── preview/             playground, slots-pg, demo-section, examples-carousel
├── src/core/                runtime: loader, loader-plugin (enrutador), pedir-tag
├── src/cdn/                 build, mirrors, bundle de scripts
├── src/styles/              tokens y paletas
├── src/manifest.ts          206 entradas: 23 propias + 183 de plugin (con su repo)
├── agents/scripts/plugins.json     EL REGISTRO: que plugin trae cada tag, de que repo y con que SHA
└── agents/scripts/ecosistema.json  EL MAPA: que skill cubre que md, que LIBs y que APPs hay
```

### 2.2 La LIB de interfaz (`iswc-ui`)

```
Jeff-Aporta/iswc-ui
├── src/js/components/iswu/   132 fichas de los 130 tags movidos
│   ├── actions/ (13)   code/ (1)      feedback/ (19)   forms/ (37)
│   ├── isp/ (16)      layout/ (25)    navigation/ (17)  overlays/ (4)
├── src/js/base/         armazon y registrador (registra los 130 tags)
├── dist/cdn/            plugin.json (iswc-plugin/v1), iswuLoader.min.mjs, estilos
├── view/demo/           la galeria
└── agents/specs/        sus specs (FOUNDATION, W2H, foundation/)
```

Los tags **no cambian de nombre**: `iswc-button` sigue siendo `iswc-button`, aunque lo publique la LIB.
Lo que cambia es de donde sale: el nucleo lo pide por tag y el loader lo enruta.

### 2.3 La app de diagramas (`iswc-diagrams`)

Vive **dentro** de este repo maestro como **subtree** (`base/iswc-diagrams/`), con su historial. Su repo
de GitHub no se borra: tiene un pin CDN vivo (`1d56c75e…`).

## 3. El flujo de carga

```
una pagina pide un tag  →  L.load('iswc-button')
        │
        ├─ ¿el tag esta en el catalogo del kit?  → se carga del kit (dist/cdn del nucleo)
        │
        └─ ¿no?  → se pide el REGISTRO del kit: dist/cdn/plugins.json (una vez por pagina)
                    │
                    ├─ el registro dice: tag → repo + SHA de 40 hex + prefijo
                    ├─ el enrutador importa el loader del plugin:
                    │     https://cdn.jsdelivr.net/gh/<repo>@<sha>/dist/cdn/<prefijo>Loader.min.mjs
                    ├─ ese loader registra los tags del plugin (loadPlugin acepta `registra`)
                    └─ el tag se carga como uno del kit
```

Detalles:

- **El SHA de cada plugin vive en un solo sitio**: el registro (`agents/scripts/plugins.json` del kit, publicado
  en `dist/cdn/plugins.json`). Un tag lo trae **un solo** plugin.
- El nucleo **no importa** un plugin: lo pide por tag (`static deps` en el manifiesto, `pedir-tag` en el
  runtime). Por eso un plugin puede pedir del nucleo y el nucleo pedir de un plugin, sin ciclo.
- Si un plugin no registra los tags que el registro declara, `loadPlugin` **falla con el nombre del tag**
  que falta: no deja tags mudos.
- Un tag que no esta en el catalogo del kit ni en el registro se comporta como siempre: `load` falla con
  «desconocido» y `ensure` responde `false`.

## 4. Lo que NO se borra

> **`Jeff-Aporta/is-webcomponents` no se borra, no se archiva y no se renombra.** Es la **fuente de
> publicacion del CDN**: el monitor y todas las apps lo consumen por SHA exacto. Borrarlo devuelve 404
> en todos los pines y rompe el CDN, el monitor y todas las apps. Se actualiza **subiendo el pin**.

El detalle (que SHA pinea quien y que hacer en su lugar) esta en
[[agents/specs/iswc-full-estructura|iswc-full-estructura.md]] §2.

## 5. Quien regenera que

| Que | Comando | Donde |
|---|---|---|
| El mapa del ecosistema | se edita **solo** `agents/scripts/ecosistema.json` | kit |
| `INDICE.md` (todos los md, las libs, las apps, los plugins) | `deno task indice` | kit |
| El bloque «Los md que cubre esta skill» de cada `SKILL.md` | `deno task skills:ecosistema` | kit |
| Que el mapa siga siendo cierto | `deno task verificar:ecosistema` | kit |
| El registro de plugins (que plugin trae cada tag) | `agents/scripts/plugins.json` → `dist/cdn/plugins.json` (build) | kit |
| La copia del registro en este repo | copia de `agents/scripts/plugins.json` del kit ([[registry/README|registry/README.md]]) | este repo |
| El indice maestro de este repo | `node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta> --aplicar` | este repo |

Los enlaces **del kit** son relativos; los de **otro repo**, URL absoluta (raw si el repo es publico,
blob si es privado). En lo versionado no hay rutas de maquina: la raiz del estudio se escribe
`<raiz-local>`.

## 6. Documentos relacionados

- [[agents/specs/ecosistema/spec|ecosistema/spec.md]] — las reglas del ecosistema (WHAT).
- [[agents/specs/ESTADO-ECOSISTEMA|ESTADO-ECOSISTEMA.md]] — el estado real de cada repo, con sus SHA y sus tags.
- [[agents/specs/iswc-full-estructura|iswc-full-estructura.md]] — la estructura de este repo y el aviso del CDN.
- [[agents/skills/iswc-migrar-plugin/SKILL|iswc-migrar-plugin/SKILL.md]] — como sacar un grupo de componentes del nucleo a su propio plugin.
- [[agents/runbooks/indices-ecosistema-iswc|indices-ecosistema-iswc.md]] — como poner al dia los indices del ecosistema.

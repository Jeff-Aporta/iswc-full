---
title: Estado del ecosistema ISWC (repos, SHA, tags y pendientes)
description: "El estado real de cada repo del ecosistema ISWC: si esta publicado, con que SHA, cuantos tags trae y que queda pendiente (publicar el pin, alinear consumidores, meter una LIB en el mapa)."
tags: [iswc-full, ecosystema, pins, plugins, estado]
Estado: vigente
Autor: Jeff Aporta
aliases: [estado-ecosistema, ESTADO-ECOSISTEMA, estado]
---

# Estado del ecosistema ISWC

El **estado del dia**: que repos hay, si estan publicados, con que SHA los sirve el CDN, cuantos tags
trae cada uno y que queda pendiente. La arquitectura (que es cada pieza y como se carga) esta en
[[agents/ARQUITECTURA|ARQUITECTURA.md]]; el mapa con las skills esta en el kit
(`agents/scripts/ecosistema.json`).

Ultima revision: **11-dic-2026** (los clones viejos se APARTARON: renombrados a `zz-vacio-*`, privados y archivados; ver [[agents/specs/APARTADOS|APARTADOS.md]]).

## 1. Repos, SHA y tags

| Repo | Papel | Prefijo | Tags | SHA publicado | Publicado | Vive en el maestro |
|---|---|---|---|---|---|---|
| `Jeff-Aporta/is-webcomponents` | kit (nucleo) | `iswc-` | 23 propios + 183 de plugin | `08e79acb5d3dba43c93b1013d344cbdbfd39114e` (`main` local; el dist publicado es `be6d21cea9`; los anteriores siguen como pin CDN vivo) | si, **con la migracion** (nucleo + enrutador) | si (`base/is-webcomponents/`, submódulo) |
| `Jeff-Aporta/iswc-ui-kit` | plugin de interfaz y medios | `iswu-` / `iswm-` | 155 | `639c61b246dce13bf2d6973ce2e7b9845da13ec0` (registro) | si | si (`base/iswc-ui-kit/`, submódulo) |
| `Jeff-Aporta/iswc-data-kit` | plugin de datos y diagramas | `iswdt-` / `iswd-` | 50 | `ce4150cc2253af097877411d6cd7db9bdf8e0037` (registro) | si | si (`base/iswc-data-kit/`, submódulo) |
| `Jeff-Aporta/iswc-docs-kit` | plugin del visor de documentacion | `docs-` | 25 | `b6e0a8ff59b1db24b69213cded843be2b11e8f89` (registro) | si | si (`base/iswc-docs-kit/`, submódulo) |
| `Jeff-Aporta/muestralo-crm` | APP CRM | `crm-` | 26 | `1f91ea4d08800253ef0e45d57bf1ede87406750b` | si | no |
| `Jeff-Aporta/muestralo-cli` | APP Muestralo CLI | `m2-` | 25 | `d00efe6118e343a3d133c983d6500f721bb8a9ff` | si | no |

Los SHA son los que el CDN sirve; el pin de un consumidor **nunca** es `main`. La copia del registro con
estos pines esta en [[registry/plugins.json|registry/plugins.json]].

### Lo nuevo del kit (7-dic-2026): los controllers los carga el API

`Jeff-Aporta/is-webcomponents@339d2857e3` publica `core/cargar-controllers.min.mjs`
(`cargarControllers(api, opciones)`): el kit lee `GET {api}/public-controllers`, importa los modulos
por version, los cachea por version y avisa cuando la version cambia en caliente. Con el mismo commit,
el detector `detectar-vendor-controllers` (standalone) queda en el kit y en el gate de las apps que
crea `create-iswc-app`: ningun front nuevo puede vendorizar los controllers de DER.

### Pins CDN del kit (no caducan, pero tampoco se borran)

| Consumidor | SHA pineado |
|---|---|
| El monitor (la tarjeta de encargos) | `7ebfd622f11afbd0a8708517493d13c0aa8bb117` |
| Las apps ISWC (`iswc-diagrams`, `iswc-medios`, `iswc-datos`, `muestralo-cli`) | `3852636ef32d8a7198f3224b9df90b372eefafa5` |

Estan en [[agents/specs/iswc-full-estructura|iswc-full-estructura.md]] §2 y en `base/PINES.json`.

## 2. Lo que hay en el mapa del kit

El mapa (`agents/scripts/ecosistema.json` del kit) tiene **2 LIBs** y **2 APPs**:

| Tipo | Proyecto | Repo | Componentes | Skill que lo cubre |
|---|---|---|---|---|
| LIB | ISWC Data Kit | `Jeff-Aporta/iswc-data-kit` | 18 | `iswc-diagramas-enriquecidos` |
| LIB | ISWC UI Kit | `Jeff-Aporta/iswc-ui-kit` | 132 | `iswc-base` (la principal) |
| APP | CRM | `Jeff-Aporta/crm` | 5 | `iswc-crm-foundation` |
| APP | Muestralo | `Jeff-Aporta/muestralo-v2` | 18 | `iswc-foundation` |

Las fichas de los **130 componentes movidos** a la LIB `iswc-ui` estan enlazadas desde la skill principal
(`agents/skills/iswc-base/SKILL.md`, una linea por dominio) y desde el catalogo
(`agents/skills/iswc-base/catalog.md`, que marca cada ficha como `plugin Jeff-Aporta/iswc-ui-kit`).

## 3. Pendientes

| # | Que | Donde | Por que importa |
|---|---|---|---|
| 1 | ~~Publicar la rama `main` del kit~~ HECHO (6-dic-2026: `main` = `39c68aa6`). Original: **Publicar la rama `main` del kit** (5 commits por delante de GitHub: `b61a072` migracion, `3226cd0` fix del build, `c118737` registro, `b5a9b67` `dist/`, `fd2abed2` merge) | `Jeff-Aporta/is-webcomponents` | GitHub sigue en `95ee962f…`: el CDN no sirve todavia el nucleo migrado y la LIB `iswc-ui` no tiene de donde pedir el nucleo. Lo publica el orquestador. |
| 2 | ~~Subir el puntero del kit~~ HECHO (6-dic-2026, `base/PINES.json` y el submódulo). Original: **Subir el puntero del kit** en este repo maestro (`base/PINES.json` y el submódulo `base/is-webcomponents/`) | este repo | El maestro fija `95ee962f…` (el `main` de antes de la migracion). Cuando el kit publique, hay que actualizar el pin. |
| 3 | ~~Alinear `iswc-datos`~~ HECHO (6-dic-2026, `iswc-datos@03c4d343`): importa del kit solo `.min.mjs` (pin del kit `4567b90c`) y pide por tag (`pedirTag`) los controles que viven en `iswc-ui`; guardian `W-DATOS-05`. `iswc-ui@92595427` tambien alineada (`helpers/` y `media/icon`). `iswc-medios` ya estaba bien. Registro del kit en `74794341`. Resto en `iswc-ui`: `collect-iswc-tags.js`, `previews/_kit/*.js` y `styles/palette-*.js` siguen dando 404 (es el punto 5, del kit) | `Jeff-Aporta/iswc-datos` | La vista `admin-agentes` de `iswc-views` ya usa el `iswc-data-grid` real. |
| 4 | **Alinear las apps que importan del kit componentes movidos**: `projs/cocontable` (`iswc-preview-controls`, `iswc-callout`) y `transversales/dsh-full` (`iswc-preview-controls`, `iswc-callout`) | esos repos | Mismo motivo que el anterior: hoy funcionan porque el pin viejo aun los tiene. |
| 5 | **Publicar en el kit las rutas que la LIB referencia y el kit no publica**: `styles/palette-build.js`, `styles/palette-registry.js`, `previews/_kit/anatomia.js`, `previews/_kit/render.js`, `cdn/collect-iswc-tags.js` | `Jeff-Aporta/is-webcomponents` | Rompen la **galeria** de la LIB (no los componentes). |
| 6 | **Meter `iswc-medios` e `iswc-datos` en el mapa** (`agents/scripts/ecosistema.json` del kit) | kit | estan en el registro de plugins, pero no en el mapa: sus md y sus demos no salen en `INDICE.md` ni en ninguna skill. |
| 7 | **Refrescar la copia del registro** ([[registry/plugins.json|registry/plugins.json]]) cuando cambie el registro del kit | este repo | Es una copia: se queda vieja si no se copia. |

## 3-bis. Repos apartados (11-dic-2026)

Los clones viejos **no se borran**: se apartan (`zz-vacio-<nombre>`, privados y archivados).
Su contenido vive en los plugins nuevos y el consumo vivo ya no los pide.
Detalle: [[agents/specs/APARTADOS|APARTADOS.md]].

| Repo viejo | GitHub ahora | Su contenido vive en |
|---|---|---|
| `iswc-ui` | `zz-vacio-iswc-ui` | `iswc-ui-kit` |
| `iswc-medios` | `zz-vacio-iswc-medios` | `iswc-ui-kit` |
| `iswc-views` | `zz-vacio-iswc-views` | `iswc-ui-kit` |
| `iswc-datos` | `zz-vacio-iswc-datos` | `iswc-data-kit` |
| `iswc-diagrams` | `zz-vacio-iswc-diagrams` | `iswc-data-kit` |

## 4. Como se comprueba este estado

```bash
# el mapa del kit es cierto (y el indice esta al dia)
cd <kit> && deno task verificar:ecosistema        # -> verificar-ecosistema: OK

# el maestro: los pines del CDN y el indice maestro
node agents/scripts/ecosystem/verify-structure.mjs
node <dsh-agentes>/herramientas/migrar-agents.mjs <ruta-del-maestro> --verificar-indice
```

Si el verificador dice «checkout no encontrado (no se comprueba)» para un repo hermano, es un **aviso**,
no un rojo: ese repo no esta en esta maquina. Se le dice donde esta la raiz del estudio con
`RAIZ_ESTUDIO=<raiz-estudio>`.

## 5. Documentos relacionados

- [[agents/ARQUITECTURA|ARQUITECTURA.md]] — la arquitectura final y el flujo de carga.
- [[agents/specs/ecosistema/spec|ecosistema/spec.md]] — las reglas del ecosistema.
- [[agents/specs/iswc-full-estructura|iswc-full-estructura.md]] — la estructura del maestro y el aviso del CDN.
- [[registry/README|registry/README.md]] — la copia del registro de plugins.

---
title: registro — copia del registro de plugins del kit
description: "Copia del registro de plugins del kit (que plugin trae cada tag, de que repo y con que SHA). La fuente unica es el kit: base/is-webcomponents/scripts/plugins.json."
Estado: vigente
Autor: Jeff Aporta
tags: [iswc-full, registro, plugins, pins]
aliases: [registro]
---

# registro — copia del registro de plugins del kit

Este carpeta tiene **una copia** del registro de plugins del kit: que plugin trae cada tag, de que repo
sale y con que SHA (40 hex) se descarga.

## 1. La fuente unica es el kit

| Que | Donde | Que es |
|---|---|---|
| **Fuente (la que manda)** | `base/is-webcomponents/scripts/plugins.json` | El registro del kit: `plugins[]` (plugin, repo, rama, prefijo, SHA, tags) y `consumidores[]` (quien pinnea a quien, en que archivo y con que comando se sube el pin). |
| **Publicado (lo que ve el loader)** | `base/is-webcomponents/dist/cdn/plugins.json` | La parte publica del registro: el loader la pide una vez por pagina para saber de que plugin sale cada tag. Lo escribe el build del kit. |
| **Copia (este repo)** | [`plugins.json`](plugins.json) | Una copia de la fuente, para tener el estado a mano sin entrar al kit. **No se edita aqui.** |

Un plugin se registra **en el kit** (el `sha` de 40 hex y sus `tags`). El guardian
`base/is-webcomponents/tests/gobernanza/registro-consumidores.test.ts` lo vigila (C1..C5: todo plugin
dice de donde viene y con que pin; todo consumidor declara a quien pinnea; el pin del consumidor es el
del registro; un tag lo trae un solo plugin).

## 2. Como se refresca la copia

No hay script: la copia se hace a mano y se anota en la cabecera del propio JSON (la clave `_cabecera`).
Pasos:

1. Abrir el registro del kit: `base/is-webcomponents/scripts/plugins.json` (en el checkout del kit; en el
   PC, `<raiz-local>\transversales\iswc-base\scripts\plugins.json`).
2. Copiar el fichero a `registro/plugins.json` de este repo.
3. Anadir (o actualizar) la clave `_cabecera` con la fecha y el commit del kit del que se copio.
4. Comprobar que el JSON se lee: `node -e "console.log(Object.keys(require('./registro/plugins.json')))"`.

> La copia es **informativa**: si se desincroniza, el kit manda. El loader **nunca** lee este repo: lee
> el registro publicado por el CDN del kit.

## 3. Que hay en la copia

Seis plugins (el nucleo mas las LIBs y APPs del ecosistema) y ocho consumidores con su pin declarado:

| Plugin | Prefijo | Tags | SHA |
|---|---|---|---|
| `crm` | `crm-` | 26 | `1f91ea4d08800253ef0e45d57bf1ede87406750b` |
| `muestralo-cli` | `m2-` | 25 | `d00efe6118e343a3d133c983d6500f721bb8a9ff` |
| `iswc-medios` | `iswm-` | 23 | `8c1223cd194bbe6375ba0ba73200888e4470852f` |
| `iswc-datos` | `iswdt-` | 14 | `d4b658163bbc08b55cec901f9caa22138ac1ff0f` |
| `diagrams` | `iswd-` | 35 | `1d56c75e0b649046728e04ec0acde4d71659607b` |
| `iswc-ui` | `iswu-` | 130 | `e78ba8580df128d65a649d086be01bb410666fab` |

El detalle de cada repo (publicado o no, y lo que falta) esta en
[[agents/specs/ESTADO-ECOSISTEMA|ESTADO-ECOSISTEMA.md]]; la arquitectura, en
[[agents/ARQUITECTURA|ARQUITECTURA.md]].

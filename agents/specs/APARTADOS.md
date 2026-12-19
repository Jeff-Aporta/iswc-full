---
title: Repos apartados del ecosistema ISWC (no se borran)
description: "Los clones antiguos del ecosistema ISWC que se apartaron el 11-dic-2026: donde vive ahora su contenido, como queda en GitHub y que se migro para que nada dependa de ellos."
tags: [iswc-full, apartados, repos, consolidacion]
Estado: vigente
Autor: Jeff Aporta
aliases: [apartados-iswc, APARTADOS]
---

# Repos apartados del ecosistema ISWC

> Regla dura del autor: **un repo que caduca se aparta, nunca se borra**.
> Un repo apartado se renombra a `zz-vacio-<nombre>`, queda **PRIVADO** y **archivado**, y conserva su contenido y su historial.

## 1. Que se apartó (11-dic-2026)

La consolidación 6 → 3 ya estaba hecha (ver [`base/CONSOLIDACION.md`](../../base/CONSOLIDACION.md)):
los componentes de `iswc-ui`, `iswc-medios` y `iswc-views` viven en `iswc-ui-kit`, y los de
`iswc-datos` e `iswc-diagrams` viven en `iswc-data-kit`. Lo que quedaba era apartar los clones.

| Repo viejo | GitHub ahora | Su contenido vive en | Tags |
|---|---|---|---|
| `iswc-ui` | `Jeff-Aporta/zz-vacio-iswc-ui` | `Jeff-Aporta/iswc-ui-kit` | `iswu-` y `iswc-*` de interfaz |
| `iswc-medios` | `Jeff-Aporta/zz-vacio-iswc-medios` | `Jeff-Aporta/iswc-ui-kit` | `iswm-` y `iswc-*` de medios |
| `iswc-views` | `Jeff-Aporta/zz-vacio-iswc-views` | `Jeff-Aporta/iswc-ui-kit` | vistas y plantillas (`views/`) |
| `iswc-datos` | `Jeff-Aporta/zz-vacio-iswc-datos` | `Jeff-Aporta/iswc-data-kit` | `iswdt-` |
| `iswc-diagrams` | `Jeff-Aporta/zz-vacio-iswc-diagrams` | `Jeff-Aporta/iswc-data-kit` | `iswd-` |

El **checkout duplicado del CRM** (el `muestralo-crm` que estaba dentro de `muestralo-full/base/`)
tambien se aparto: el checkout vivo es `projs/crm` (el repo de GitHub **no** se toca, porque es el del
plugin `crm-` del registro).

## 2. Que se comprovo

- Los tags de los clones viejos estan **todos** en los plugins nuevos (154 de `iswc-ui` + `iswc-medios` en
  `iswc-ui-kit`; 50 de `iswc-datos` + `iswc-diagrams` en `iswc-data-kit`; ninguno se queda fuera).
- Las vistas y plantillas de `iswc-views` estan en `iswc-ui-kit/views/` (mismo contenido, mismo SHA de pin).
- El consumo vivo se migro **antes** de poner los repos privados: la plantilla `admin-agentes` se pide
  al `iswc-ui-kit` y los diagramas `iswd-*` al `iswc-data-kit` (por CDN, con pin SHA de 40 hex).

## 3. En disco

Los clones se quedan en `transversales/_apartados/` (la carpeta de apartados del estudio), cada uno con su
`AVISO-APARTADO.md`. **No se borra nada**: ni el repo, ni su historial, ni sus ficheros.

En GitHub cada repo queda:

- renombrado a `zz-vacio-<nombre>` (el nombre viejo sigue funcionando: GitHub redirige),
- **privado** y **archivado**,
- con la descripcion `SIN USO: repo vacio apartado al renombrar (<fecha>). Su contenido vive en <repo destino>. Se archiva en el corte.`

## 4. Lo que queda

- El **pin del registro** del kit (`iswc-base/agents/scripts/plugins.json`) ya no lista estos repos como
  consumidores: se pinnan los plugins nuevos.
- Los **consumidores** que pedian los repos viejos por CDN se migraron a los plugins nuevos.
- La `base/PINES.json` del meta repo guarda el historial de la consolidación (sección `consolidation.before`).

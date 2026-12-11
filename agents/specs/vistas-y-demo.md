---
title: Vistas y demo — la regla del autor (10-dic-2026)
tags: [iswc, vistas, demo]
---

# Vistas (`view/`) y demo (`demo/`): la regla del autor (10-dic-2026)

> «Una **vista** es un componente que representa todo un layout o estructura de una parte de la
> app a la que se accede por navegación (un panel de un tab panel, home, contact us, conjuntos de
> formularios que forman por completo una vista). Es como navegación por carpetas pero solo para
> auditar vistas: todas las vistas en `view/`; en `view/` no puede haber carpeta sin `index.html` y
> **no se definen componentes ahí**, solo se montan vistas. En `demo` deben presentarse por completo
> como componentes: `demo` es el playground de **todos** los componentes incluyendo vistas.
> Aplicar en todos los front.»

## R1. `view/` contiene SOLO vistas

- Cada carpeta inmediatamente dentro de `view/` es una **vista** y tiene `index.html` en su raíz.
- En `view/` **no se define ningún componente**: ni `.ts`/`.scss` de componente, ni carpeta
  `components/`. Tampoco la lógica sin DOM (`utils/`): vive en `src/js/`.
- En `view/<v>/` solo queda: `index.html`, `README.md` (opcional) y los recursos de la página
  (imágenes, `.json` de la página). Los `.md`/`.json` de la ficha de un componente también salen
  de `view/`: la ficha vive con el componente, en `src/js/components/`.

## R2. `demo/` es el playground de TODO (raíz del repo)

- `demo/` vive en la **raíz** del repo (no dentro de `view/`): `demo/index.html` (el playground) y
  `demo/manifest.json` (el catálogo de fichas `iswc-preview/v1`).
- El playground presenta **todos** los componentes del repo (los de `APP_TAGS` y los de
  `VIEW_TAGS`) y **también las vistas**: cada vista se presenta en el playground con su ficha y
  con su página (`demo/<v>/index.html` = la vista aislada con datos de muestra).
- Si el repo tenía la galería en la raíz (`index.html`), la galería pasa a `demo/index.html` y la
  raíz `index.html` **redirige** a `demo/` conservando `?s=` y el ancla (es el patrón que ya usaba
  `view/demo/index.html`).

## R3. Rutas y registro

- `src/js/kit-tags.ts`: `RUTAS[tag]` apunta al módulo **nuevo** (bajo `src/js/components/…`) y
  `VIEW_TAGS.<v>` sigue declarando los tags de la vista.
- El build no deja nada en `dist/cdn/view/…`: todo lo que se publica vive bajo `dist/cdn/js/…`.
- Ninguna ruta local en lo versionado: los pines siguen siendo por CDN con SHA.

## R4. Pruebas (WHAT): el guardián de la regla

En cada front, una prueba (mínimo, del QUÉ) que comprueba:

1. **W-VD-01** toda carpeta de `view/` tiene `index.html`.
2. **W-VD-02** en `view/` no hay componentes: ni `.ts`/`.scss` de componente ni `components/`.
3. **W-VD-03** `demo/` existe en la raíz, con `index.html` y `manifest.json`.
4. **W-VD-04** el catálogo de `demo/` lista **todos** los tags registrados (componentes y vistas).
5. **W-VD-05** el playground presenta las vistas (hay una entrada/embed por cada vista).

Las pruebas del estándar viejo (que exigían `view/<v>/components/` o `view/<v>/demo/`) **se borran**
(estaban rotas por el refactor) y se siembran las de arriba.

## Dónde se aplica

Todos los front del ecosistema: el kit (`is-webcomponents`), los plugins (`iswc-ui-kit`,
`iswc-data-kit`, `iswc-docs-kit`) y las apps (`iswc-diagrams`). Los repos **archivados**
(`iswc-ui`, `iswc-datos`, `iswc-medios`, `iswc-docs`, `iswc-views`) no se tocan.

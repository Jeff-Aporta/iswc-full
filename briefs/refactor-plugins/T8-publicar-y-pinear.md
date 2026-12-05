---
title: "T8 — Publicar la LIB iswc-ui y pinearla en los consumidores"
tags: [iswc, iswc-ui, brief, publish]
---

GOAL: El repo `Jeff-Aporta/iswc-ui` existe en GitHub con Pages sirviendo su demo, su SHA publicado esta en el registro del kit, y los consumidores que lo necesitan ya lo pinean.

PLAN: planes/REFACTOR-PLUGINS.md#6

ESTÁNDARES: /root/work/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar; si en tu nodo esta en otra ruta, usa la de tu nodo)

---

## OBJETIVO

Publicar la LIB y fijar su pin. Sin esto, T7 no puede escribir el SHA en el registro.

## QUE HACER

1. **Commit y push de la LIB** (autor unico, sin co-autores):

   ```bash
   cd <raiz-local>/transversales/iswc-ui
   git -c core.safecrlf=false add <rutas>
   git status --short
   git commit -m "feat(iswc-ui): los dominios de interfaz separados del nucleo (protocolo 17, filas 1-3)"
   git push origin main
   ```

   **Nunca** `git add -A`. Antes de pushear:
   `git log --format=%B <rango> | grep -i '^co-authored-by:'` no debe salir nada.

2. **Crea el repo y activa Pages** (protocolo 17, paso 6):

   ```bash
   gh repo create Jeff-Aporta/iswc-ui --public --source . --push
   gh api -X POST repos/Jeff-Aporta/iswc-ui/pages -f "source[branch]=main" -f "source[path]=/"
   ```

   A los ~2 minutos, `https://jeff-aporta.github.io/iswc-ui/` debe cargar la demo.

3. **Anota el SHA del pin**:

   ```bash
   git rev-parse HEAD
   ```

   Ese SHA (40 hex) es el pin. Se escribe en el registro del kit (T7, paso 3).

4. **Pinea los consumidores** (el pin de un plugin vive en **un** sitio por consumidor, y el del
   kit en el otro):

   - La LIB `iswc-ui` pinnea el **kit**: en su `deno.json`, el import del kit pasa al SHA nuevo
     (`deno task pin --nuevo=<sha>`).
   - El **nucleo** (kit) ya tiene el SHA de `iswc-ui` en `scripts/plugins.json` (T7).
   - Si hay demos del nucleo que cargan un plugin, su SHA va en el fichero del demo (por ejemplo
     `demos/diagramas/_plugin.js` -> `PLUGIN_SHA`).
   - Los otros plugins (`iswc-diagrams`, `iswc-datos`, `iswc-medios`) y las apps (CRM, CLI) que
     usen tags de `iswc-ui` se actualizan con su propio `deno task pin --nuevo=<sha>`.

5. **Consumidores que usan tags de `iswc-ui`**: lista en el informe **todos** los que aparecen
   en el paso 8 de T7, y actualiza los que ya existen y son de este estudio. Los que no, se
   listan como pendientes con su repo.

6. **Comprueba la carga real**: en la demo del kit (o una pagina de prueba) pide un tag de `iswc-ui`
   (por ejemplo `await L.load('iswc-card')`) y comprueba que llega de `iswc-ui@<sha>` y no del kit.

7. **Si el push falla con "CONNECT tunnel failed, response 403"**: el proxy del entorno esta
   bloqueando GitHub. Reintenta **sin proxy**
   (`env -u https_proxy -u HTTPS_PROXY -u http_proxy -u HTTP_PROXY -u all_proxy -u ALL_PROXY git push …`).

## CRITERIOS DE ACEPTACION

- [ ] `gh repo view Jeff-Aporta/iswc-ui` responde y el repo es publico.
- [ ] `https://jeff-aporta.github.io/iswc-ui/` carga la demo (o el informe dice que Pages tarda).
- [ ] El SHA publicado (40 hex) esta anotado y escrito en el registro del kit.
- [ ] `deno.json` de la LIB pinnea el kit con un SHA de 40 hex.
- [ ] La lista de consumidores con tags de `iswc-ui` esta en el informe, con lo que se actualizo y
      lo que queda pendiente.
- [ ] Ningun commit tiene trailer de co-autor (verificado con `git log --format=%B … | grep -i
      '^co-authored-by:'`).
- [ ] La demo del kit pide un componente de `iswc-ui` y lo carga desde su repo.

## QUE NO HACER

- **No** publiques con un SHA sin publicar (jsDelivr 404).
- **No** borres ni renombres ningun repo (ni siquiera los que "sobran": se apartan, no se borran).
- **No** uses `git add -A`.
- **No** comitees con co-autores.
- **No** cambies la visibilidad de un repo existente.

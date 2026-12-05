---
title: "T7 — Registrar iswc-ui en el kit"
tags: [iswc, iswc-base, brief, plugins]
---

GOAL: El kit declara `iswc-ui` en `scripts/plugins.json` con su SHA publicado y sus tags, `dist/cdn/plugins.json` lo publica, y el catalogo, el indice y la skill del kit apuntan a sus componentes.

PLAN: planes/REFACTOR-PLUGINS.md#6

ESTÁNDARES: /root/work/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar; si en tu nodo esta en otra ruta, usa la de tu nodo)

---

## OBJETIVO

El kit es el **registro** de los plugins: es lo que hace que `L.load('iswc-card')` traiga el
componente de `iswc-ui` sin que la pagina sepa nada. Este brief deja el registro y los indices
coherentes.

> Es la **seccion 2.1 del protocolo 17** mas el punto 7 de "lo que hay que ajustar en el nucleo".

## QUE HACER

1. **Worktree limpio** del nucleo (nunca el checkout principal).

2. **Publica primero la LIB** (T8) y toma su **SHA publicado** (40 hex). Un SHA que no este en
   GitHub da 404 en jsDelivr: el pin tiene que existir **antes** de escribirlo.

3. **Registra el plugin** en `scripts/plugins.json` del kit:

   ```jsonc
   {
     "app": "ui",
     "repo": "Jeff-Aporta/iswc-ui",
     "rama": "main",
     "prefijo": "iswu-",
     "sha": "<40 hex del commit publicado>",
     "tags": ["iswc-card", "iswc-dialog", "iswc-button", "…"]
   }
   ```

   - La lista `tags` **debe ser exactamente** la `registra` del build de la LIB
     (`src/utils/build.ts` -> `plugin.registra`). Si difieren, el enrutador pide un tag que el
     plugin no registra y la carga falla.
   - El **SHA de un plugin vive en un solo sitio**: el registro. No lo pongas tambien en el codigo
     del nucleo ni en el HTML.

4. **Verifica el registro** con el script del runbook:

   ```bash
   node <kit>/agents/runbooks/scripts/preparar-nucleo-para-plugins/registro.mjs --base . --plugin <lib> --repo Jeff-Aporta/iswc-ui
   ```

   Salida esperada: `"ok": true` (codigo 0): todo plugin con `sha` declara tags, lo publicado en
   `dist/cdn/plugins.json` sale del registro y los tags del plugin estan dentro.

5. **Reconstruye el dist** (el gate **NO** rebuildea: si no, el loader leeria el registro viejo):

   ```bash
   deno task build && deno task bundle
   ```

   Comprueba que `dist/cdn/plugins.json` **existe** y contiene la entrada de `iswc-ui`.

6. **El catalogo del kit** (punto 7 del protocolo):
   - `src/manifest.ts`: cada componente movido se marca como **"Plugin"** y **pierde**
     `script`/`style`/`page` (el schema lo prohibe). El script de migracion lo hace con
     `--sha-plugin`; si no lo hizo, se hace aqui, **a mano y con cuidado**.
   - `manifest.js` (el de la raiz) y `src/previews/catalog.ts`: **quitar** las entradas de los
     componentes movidos (el kit ya no los publica).
   - `agents/skills/iswc-base/SKILL.md` (bloque `<!-- catalogo:inicio -->`) y
     `agents/skills/iswc-base/catalog.md`: la fila de cada componente movido pasa a enlazar **su
     `.md` en el repo del plugin** (`https://github.com/Jeff-Aporta/iswc-ui/blob/main/<ruta>.md`).
     El generador `scripts/sondas/sync-skill-catalog.mjs` **conserva** esas filas.
   - `INDICE.md`: los componentes movidos se marcan *"plugin <repo>"* con enlace a su `.md`.
   - `agents/specs/componentes.md`: la seccion del dominio dice que ya no vive en el kit.

7. **Los consumidores** (protocolo 17, paso 8): busca en el checkout del nucleo quien hace
   `L.load('<tag movido>')` o importa `@jeff-aporta/iswc-base/components/<dominio movido>/` y
   **anotalo en el informe**. **NO los cambies todavia**: con el loader siguen funcionando.

8. **Verifica la carga**:

   ```bash
   deno task test -- --solo=gobernanza/loader-plugin-tags
   ```

   Las cuatro pruebas en verde: el registro mapea tag -> plugin; `loadPlugin` acepta `registra`;
   pedir un tag de plugin carga su plugin; el registro es coherente con lo publicado.

9. **Prueba real**: en la demo del kit, un componente movido (por ejemplo `iswc-card`) carga y
   funciona; `deno task test:all` del kit en verde.

## CRITERIOS DE ACEPTACION

- [ ] `scripts/plugins.json` tiene la entrada de `iswc-ui` con `sha` de 40 hex **publicado** y su
      lista `tags`.
- [ ] La lista `tags` del registro es **identica** a la `registra` del build de la LIB (se dice en el
      informe).
- [ ] `dist/cdn/plugins.json` existe y contiene la entrada (se reconstruyo con `deno task build` +
      `deno task bundle`).
- [ ] `src/manifest.ts` marca los componentes movidos como "Plugin" y sin `script`/`style`/`page`.
- [ ] `manifest.js` y `src/previews/catalog.ts` ya no listan los componentes movidos.
- [ ] La skill del kit (`SKILL.md` + `catalog.md`) enlaza cada componente movido a su `.md` en el
      repo del plugin; `INDICE.md` los marca como plugin.
- [ ] `gobernanza/loader-plugin-tags`: 4/4 verde. `deno task test:all` del kit en verde.
- [ ] El informe lista los consumidores encontrados (paso 8).

## QUE NO HACER

- **No** escribas un SHA que no este publicado (jsDelivr da 404).
- **No** pongas el SHA del plugin en un segundo sitio (ni en el HTML, ni en el codigo del nucleo).
- **No** edites `dist/` a mano: se genera.
- **No** renombres los tags a `iswu-*`.
- **No** uses `git add -A` ni comitees con co-autores.

---
title: "T4 — Crear la LIB iswc-ui"
tags: [iswc, iswc-ui, plugin, brief]
---

GOAL: Existe la LIB `iswc-ui` con su esqueleto completo del estandar iswc-foundation, construida y con su gate en verde, y su `plugin.json` publica los tags que declara.

PLAN: planes/REFACTOR-PLUGINS.md#4

ESTÁNDARES: /root/work/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar; si en tu nodo esta en otra ruta, usa la de tu nodo)

---

## OBJETIVO

Crear el repo del plugin de interfaz (`iswc-ui`) con la **herramienta oficial**, no a mano.

> Este brief es el **paso 1 del protocolo 17** (crear el repo de la LIB). Es el paso que el protocolo
> marca como *"PROHIBIDO armar el esqueleto a mano"*.

## QUE HACER

1. **Lee el runbook** `crear-lib-iswc.md` del kit
   (`agents/runbooks/crear-lib-iswc.md`) y el protocolo 17 §3, paso 1. No improvises: el runbook
   tiene el formato del informe y los errores a fichero.

2. **Crea la LIB** (desde la URL, sin clonar el kit):

   ```bash
   cd <raiz-local>/transversales
   deno run -A --reload=https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/ \
     https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/dist/cdn/skills/iswc-foundation/tools/create-iswc-lib.mjs \
     iswc-ui --prefijo=iswu --titulo="Interfaz ISWC" --repo-lib=Jeff-Aporta/iswc-ui
   ```

   - `--prefijo=iswu` es el prefijo del **registrador** (los tags siguen siendo `iswc-*`).
   - `--repo-lib` es el repo de la LIB **nueva** (`--repo` seria el repo DEL KIT: no se usa).
   - Si el proxy bloquea jsDelivr o GitHub, quita el proxy de la llamada.
   - **Si el comando falla: PARA** con su salida exacta (`[[ENCARGO DETENIDO: <salida>]`).
     **No** copies el esqueleto de `iswc-diagrams` a mano.

3. **Comprueba que el esqueleto esta completo** (esto es lo que verifica el runbook):

   ```bash
   ls iswc-ui/deno.json iswc-ui/src/js/kit-tags.ts iswc-ui/view/demo/manifest.json \
      iswc-ui/index.html iswc-ui/scripts iswc-ui/specs
   cat iswc-ui/view/demo/manifest.json     # debe ser []
   ```

4. **Gate de la LIB**:

   ```bash
   cd <raiz-local>/transversales/iswc-ui
   deno install && deno task build && deno task test:all
   ```

   Si `test:all` sale rojo:
   - rojo por iconos -> `deno task icons` (necesita red) y repite;
   - rojo de build -> copia el error de esbuild entero (suele ser un import sin resolver o un
     parcial SCSS que falta en `scripts/vendor/vendor-scss.mjs`);
   - rojo de e2e por Stagehand -> necesita red y una API de LLM: **no es un fallo del script**,
     anótalo en el informe y sigue.

5. **Declara en `src/utils/build.ts` de la LIB** el bloque `plugin:` con `app: 'ui'`,
   `repo: 'Jeff-Aporta/iswc-ui'` y `registra: [...APP_TAGS]` (lo pone la plantilla: **comprueba
   que esta**). Sin `registra`, el enrutador no reconocera los tags `iswc-*` del plugin.

6. **Aplica `comparar-estructura.mjs`** contra una LIB ya buena (`iswc-medios` o `iswc-diagrams`):

   ```bash
   deno run -A --reload=https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/ \
     https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/dist/cdn/skills/iswc-foundation/tools/comparar-estructura.mjs \
     --referencia <raiz-local>/transversales/iswc-medios --candidato <raiz-local>/transversales/iswc-ui
   ```

   Salida esperada: *"VERDE: la arquitectura coincide"*.

7. **Inicializa git** en la LIB: `git init -b main`, `.gitignore` (lo trae la plantilla), primer
   commit: `chore(iswc-ui): esqueleto de la LIB de interfaz (protocolo 17, paso 1)`. **Sin**
   co-autores.

## CRITERIOS DE ACEPTACION

- [ ] `<raiz-local>/transversales/iswc-ui` existe con `deno.json`, `src/js/kit-tags.ts`,
      `view/demo/manifest.json` (vacio `[]`), `index.html`, `scripts/`, `specs/` y `.gitignore`.
- [ ] `deno task build` termina en 0 y `deno task test:all` dice `peor exit = 0` (o el informe
      explica exactamente que se salto y por que).
- [ ] `comparar-estructura.mjs` dice *"VERDE: la arquitectura coincide"*.
- [ ] `src/utils/build.ts` tiene `plugin: { app: 'ui', repo: 'Jeff-Aporta/iswc-ui', …, registra: [...] }`.
- [ ] La LIB tiene **un** commit inicial, sin trailer de co-autor, y **no** se ha pusheado todavia
      (publicar es T8).

## QUE NO HACER

- **No** copies ficheros a mano ni inventes `build.ts`, `tsconfig.json` o `kit-tags.ts`: la
  herramienta los genera.
- **No** muevas todavia ningun componente del nucleo (eso es T5).
- **No** cambies los tags a `iswu-*`: los tags del ecosistema siguen siendo `iswc-*`.
- **No** publiques el repo ni actives Pages todavia (T8).
- **No** uses `git add -A` ni comitees con co-autores.

---
title: "T5 — Mover los 8 dominios de interfaz a la LIB iswc-ui"
tags: [iswc, iswc-ui, plugin, brief]
---

GOAL: Los 8 dominios de interfaz estan en `iswc-ui/src/js/components/iswu/` con sus 4 archivos por componente, han desaparecido del nucleo, y el verificador del protocolo 17 pasa los pasos 2 a 5.

PLAN: planes/REFACTOR-PLUGINS.md#4

ESTÁNDARES: /root/work/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar; si en tu nodo esta en otra ruta, usa la de tu nodo)

---

## OBJETIVO

Mover del nucleo a la LIB `iswc-ui` los 8 dominios de interfaz:
**actions, code, feedback, forms, isp, layout, navigation, overlays** (122 componentes; **menos**
`overlays/pdf-viewer.*`, que ya vive en `iswc-medios`).

> Este brief es los **pasos 2 a 5 del protocolo 17**. El trabajo pesado lo hace el script
> `migrar-a-plugin.mjs`: **PROHIBIDO copiar ficheros a mano**.

## QUE HACER

1. **Worktree limpio** (el nucleo lo tocan otros agentes):

   ```bash
   cd <raiz-local>/transversales/iswc-base
   git fetch origin main
   git worktree add <raiz-local>/transversales/WT/iswc-ui -b feat/iswc-ui origin/main
   ```

   Trabaja **siempre** en el worktree, nunca en el checkout principal. El worktree va **fuera** del
   repo del nucleo (carpeta hermana), no dentro.

2. **Simula primero** (el script es idempotente):

   ```bash
   deno run -A --reload=https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/ \
     https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/dist/cdn/skills/iswc-foundation/tools/migrar-a-plugin.mjs \
     --base <raiz-local>/transversales/WT/iswc-ui \
     --plugin <raiz-local>/transversales/iswc-ui \
     --dominios actions,code,feedback,forms,isp,layout,navigation,overlays \
     --excluir overlays/pdf-viewer,overlays/pdf-viewer.ts \
     --repo-plugin Jeff-Aporta/iswc-ui \
     --simular
   ```

   Salida esperada: `ok: true`, `errores: []`. Revisa **subcomponentes** y **avisos** (imports
   estaticos que el nucleo no puede tener) y **anotalos**: algunos son el trabajo de T6.

3. **Ejecuta sin `--simular`** (mismo comando). El script copia los 4 archivos de cada componente,
   borra el dominio del nucleo (`git rm -r`), reescribe los imports, llena `APP_TAGS`/`RUTAS` de
   `src/js/kit-tags.ts` de la LIB y genera `view/demo/manifest.json`.

4. **Verifica cada paso con el verificador** (el verificador manda; si sale con codigo 1, **no** sigas):

   ```bash
   node <kit>/agents/skills/iswc-migrar-plugin/verificar-plugins.mjs --paso 2 --base <worktree> --plugin <lib> --repo Jeff-Aporta/iswc-ui --dominios actions,code,feedback,forms,isp,layout,navigation,overlays
   node <kit>/agents/skills/iswc-migrar-plugin/verificar-plugins.mjs --paso 3 …
   node <kit>/agents/skills/iswc-migrar-plugin/verificar-plugins.mjs --paso 4 …
   node <kit>/agents/skills/iswc-migrar-plugin/verificar-plugins.mjs --paso 5 …
   ```

   Si el verificador no esta en el kit, bajalo del CDN
   (`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha>/dist/cdn/skills/iswc-migrar-plugin/`).
   Tras 3 intentos con el mismo fallo: `[[ENCARGO DETENIDO: paso N: <la linea FALLA>]]`.

5. **Comprueba que el nucleo quedo limpio** y que la LIB compila:

   ```bash
   cd <worktree> && deno task typecheck
   cd <lib>      && deno task build && deno task test:all
   ```

   El typecheck del nucleo debe decir `typecheck: PASS` (misma linea base). Si **no**: mira los
   **avisos** del informe del script (un import estatico a un componente movido no se puede
   convertir solo: se avisa y se revisa a mano). No cambies la logica de un componente: eso es T6.

6. **Comprueba que no se perdio el icono** (el riesgo R7 del plan): el nucleo **debe** seguir
   teniendo `media/icon.ts` y `media/icon-explorer.ts`, y la LIB **no** debe tenerlos.
   Mismo con `helpers/` y `preview/`: **se quedan** en el nucleo.

7. **Limpia los tests** de los componentes movidos **del nucleo** (prueban algo que ya no esta) y
   siembra los minimos en la LIB (los 4 archivos, la ficha y su linea en la galeria). Los guardianes
   del kit que miran "los componentes del kit" (umbrales de cantidad, catalogos, smoke) se adaptan.

8. **Informe** con el formato fijo del protocolo 17 §4: componentes movidos (N y la lista de tags),
   subcomponentes, avisos, errores, y el resultado de cada verificacion (codigo 0/1).

## CRITERIOS DE ACEPTACION

- [ ] En `iswc-ui/src/js/components/iswu/` estan los 8 dominios con los 4 archivos por componente.
- [ ] En el nucleo **no** quedan `actions/`, `code/`, `feedback/`, `forms/`, `isp/`, `layout/`,
      `navigation/` ni `overlays/` (salvo lo excluido: `pdf-viewer`).
- [ ] En el nucleo **si** quedan `media/icon*`, `helpers/` y `preview/`.
- [ ] `verificar-plugins.mjs` sale con codigo 0 en los pasos 2, 3, 4 y 5.
- [ ] `deno task typecheck` del nucleo: PASS. `deno task test:all` de la LIB: `peor exit = 0`.
- [ ] `src/js/kit-tags.ts` de la LIB declara `APP_TAGS` con **todos** los tags movidos (los
      subcomponentes tambien) y `registra: [...APP_TAGS]` esta en `src/utils/build.ts`.
- [ ] `git status` del worktree muestra los cambios; **nada** commiteado todavia (commit en T7/T8).

## QUE NO HACER

- **No** copies ficheros a mano ni reescribas imports a mano: lo hace `migrar-a-plugin.mjs`.
- **No** cambies la logica de un componente al moverlo (protocolo 17 §0.1).
- **No** renombres tags ni los cambies a `iswu-*`.
- **No** muevas `media/icon`, `helpers/` ni `preview/`.
- **No** toques el checkout principal del nucleo (solo el worktree).
- **No** uses `git add -A` ni comitees con co-autores.

---
title: "T1 — Alinear el checkout del nucleo con origin/main"
tags: [iswc, iswc-base, brief]
---

GOAL: El checkout del nucleo tiene el mismo commit que `origin/main` del kit, con los cambios del otro agente conservados en una rama o stash, y el arbol limpio.

PLAN: planes/REFACTOR-PLUGINS.md#2

ESTÁNDARES: C:/Users/jeffr/.dsh/repos/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar)

---

## OBJETIVO

El checkout local de `iswc-base` (el repo `Jeff-Aporta/is-webcomponents`) esta **muy atrasado**
(commit `a9287d5d` frente a `origin/main` = `95ee962f`) y tiene **39 ficheros modificados sin
commitear** (casi todos `demos/`). Por eso parece que la migracion a plugins no se ha hecho, cuando
el master real ya la tiene.

El objetivo es que el nucleo, en este estudio, apunte al master real **sin perder el trabajo del otro
agente**.

## QUE HACER

1. **Medir antes de tocar** (y anotar en el informe):

   ```bash
   cd <raiz-local>/transversales/iswc-base
   git status --porcelain
   git log --oneline -1
   git log --oneline origin/main -1
   git worktree list
   ```

2. **Guardar el trabajo ajeno** (nunca lo borres, nunca lo aplastes):

   ```bash
   git -c core.safecrlf=false stash push -u -m "iswc-full/T1: trabajo local del nucleo (respaldo, 2026-12-05)"
   ```

   Si el stash falla, **NO** hagas `git checkout .` ni `git reset --hard`: para y reporta.
   Deja **siempre** una rama con el trabajo **antes** del stash:
   `git branch respaldo/local-2026-12-05 HEAD`.

3. **Traer el master**:

   ```bash
   git fetch origin main
   git merge --ff-only origin/main
   ```

   Si el fetch falla por el proxy del entorno, reintenta **sin proxy**:
   `env -u https_proxy -u HTTPS_PROXY -u http_proxy -u HTTP_PROXY -u all_proxy -u ALL_PROXY git fetch origin main`
   (en Windows: quita las variables `HTTP_PROXY`/`HTTPS_PROXY` del entorno de esa llamada).

4. **Comprobar el resultado**:

   ```bash
   git log --oneline -1
   git ls-files 'src/components/*' | cut -d/ -f3 | sort | uniq -c
   ls agents
   test -f scripts/plugins.json && echo REGISTRO_OK
   ```

   Lo que tiene que salir: los dominios **sin** `charts`, `data-viz`, `data`, `files` y con `media/`
   solo de 1 componente; y la carpeta `agents/` presente.

5. **Actualizar el worktree del otro agente** (`<raiz-local>/_wt-iswc-trigger`): **NO lo toques**.
   Solo anota en el informe que existe y que esta en otro commit (es trabajo de otro agente).

6. **Traer el stash** si el trabajo ajeno es compatible (todo `demos/`, nada de codigo de `src/`):
   `git stash pop` y comprueba `git status`. Si **choca**, **no lo fuerces**: deja el stash
   (**no lo borres**) y reporta el conflicto exacto.

## CRITERIOS DE ACEPTACION

- [ ] `git log --oneline -1` = el mismo commit que `git log --oneline origin/main -1`.
- [ ] La carpeta `agents/` existe con `specs/`, `skills/`, `runbooks/` y `scripts/`.
- [ ] `scripts/plugins.json` existe y lista los plugins con `sha` y `tags`.
- [ ] El trabajo del otro agente esta **conservado**: en un stash, en la rama
      `respaldo/local-2026-12-05`, o aplicado sin conflicto. **Nunca perdido**.
- [ ] `git stash list` muestra el stash (si lo hay) con su mensaje.
- [ ] No hay ni un solo cambio en el arbol de **otro** checkout (worktrees, `iswc-diagrams`).
- [ ] El informe dice, con comandos y salidas, que se hizo en cada paso.

## QUE NO HACER

- **No** hagas `git reset --hard`, `git checkout .` ni `git clean -fd`: se perderia el trabajo ajeno.
- **No** borres el stash, ni la rama de respaldo, ni ninguna carpeta.
- **No** toques `<raiz-local>/_wt-iswc-trigger` (worktree de otro agente).
- **No** hagas `git push` en este brief (el push lo hace el orquestador; ademas el arbol puede
  tener trabajo ajeno).
- **No** uses `git add -A`.
- **No** commitees los cambios del otro agente como si fueran tuyos.

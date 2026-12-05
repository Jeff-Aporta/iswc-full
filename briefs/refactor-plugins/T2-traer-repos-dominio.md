---
title: "T2 — Traer los repos de dominio al estudio"
tags: [iswc, iswc-base, iswc-diagrams, iswc-datos, iswc-medios, brief]
---

GOAL: En el estudio hay un checkout al dia de `iswc-base`, `iswc-diagrams`, `iswc-datos` y `iswc-medios`, y los tres plugins declarados en `scripts/plugins.json` del kit existen con el commit pineado.

PLAN: planes/REFACTOR-PLUGINS.md#5

ESTÁNDARES: /root/work/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar; si en tu nodo esta en otra ruta, usa la de tu nodo)

---

## OBJETIVO

En el PC faltan dos repos de plugin (`iswc-datos`, `iswc-medios`) y el checkout de `iswc-diagrams`
esta atrasado (locally en `43cfabb` frente a `origin/main` = `2729f81`). Ademas, el master
`iswc-full` debe acabar con los cuatro repos como **submodulos** de `base/`.

## QUE HACER

1. **Leer el registro** del kit para saber que SHA hay que tener en cada repo:

   ```bash
   cat <raiz-local>/transversales/iswc-base/scripts/plugins.json
   ```

   Anota, para cada plugin, el **repo**, el **sha** (40 hex) y el **prefijo**.

2. **Clonar los que falten** (hermanos del nucleo, en `<raiz-local>/transversales/`):

   ```bash
   cd <raiz-local>/transversales
   git clone https://github.com/Jeff-Aporta/iswc-datos.git
   git clone https://github.com/Jeff-Aporta/iswc-medios.git
   ```

   Si el proxy bloquea GitHub, quita el proxy de esa llamada (`env -u https_proxy …` en Linux;
   en PowerShell, quita `$env:HTTPS_PROXY`/`$env:HTTP_PROXY` de la sesion).

3. **Actualizar `iswc-diagrams`** (tiene trabajo local: NO lo aplastes):

   ```bash
   cd <raiz-local>/transversales/iswc-diagrams
   git status --porcelain
   git fetch origin main
   git merge --ff-only origin/main
   ```

   Si el arbol tiene cambios ajenos: guárdalos como en T1 (rama + stash) y **no** los aplastes.

4. **Comprobar los pines**: el commit de cada checkout tiene que coincidir con el `sha` del registro.

   ```bash
   for r in iswc-diagrams iswc-datos iswc-medios; do
     echo "$r -> $(git -C <raiz-local>/transversales/$r rev-parse HEAD)"
   done
   ```

5. **Anotar el estado de cada repo** en `<raiz-local>/transversales/iswc-full/registro/plugins.json`
   (campo `estado.local`: el commit que hay en disco). **No** cambies los `sha`: son los pines
   publicados.

6. **No montes todavia los submodulos** si el master aun no tiene `.gitmodules` (es T0/T0-bis).
   Si T0 ya lo hizo, ejecuta:

   ```bash
   cd <raiz-local>/transversales/iswc-full
   git submodule add https://github.com/Jeff-Aporta/iswc-diagrams.git base/iswc-diagrams
   git submodule add https://github.com/Jeff-Aporta/iswc-datos.git  base/iswc-datos
   git submodule add https://github.com/Jeff-Aporta/iswc-medios.git base/iswc-medios
   git -c core.safecrlf=false add .gitmodules base/
   git commit -m "chore(base): los repos de dominio como submodulos del master"
   ```

   (El nucleo `iswc-base` tambien entra como submodulo: `base/iswc-base` -> `Jeff-Aporta/is-webcomponents`.)

## CRITERIOS DE ACEPTACION

- [ ] `<raiz-local>/transversales/` contiene los 4 checkouts (`iswc-base`, `iswc-diagrams`,
      `iswc-datos`, `iswc-medios`).
- [ ] Cada `git rev-parse HEAD` coincide con el `sha` del registro del kit, **o** el informe explica
      por que no (por ejemplo: el registro apunta a un commit posterior al publicado en Pages).
- [ ] Ningun checkout tiene trabajo local sin guardar (si lo tenia, esta en una rama o stash).
- [ ] `iswc-full/.gitmodules` lista los submodulos y `git submodule status` sale limpio.
- [ ] No se ha hecho `git push` y no se ha publicado nada.

## QUE NO HACER

- **No** clones con `--depth 1`: hace falta el historial para los pines y los SHA.
- **No** borres ni renombres ninguna carpeta existente (`iswc-base`, `iswc-diagrams`).
- **No** cambies los `sha` del registro para que cuadren: el registro manda (SHA publicado).
- **No** hagas `git add -A`.
- **No** publiques repos nuevos todavia (eso es T8).

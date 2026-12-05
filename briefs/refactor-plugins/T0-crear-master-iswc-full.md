---
title: "T0 — Crear el master iswc-full"
tags: [iswc, iswc-full, brief]
---

GOAL: El repo `iswc-full` existe en GitHub, con su arbol (agents/, base/, registro/, planes/, briefs/), su README, su AGENTS.md y su .gitmodules, y el working tree esta limpio.

PLAN: planes/REFACTOR-PLUGINS.md#5

ESTÁNDARES: C:/Users/jeffr/.dsh/repos/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar)

---

## OBJETIVO

Que `<raiz-local>/transversales/iswc-full` deje de estar vacia y pase a ser el **meta repo** del
ecosistema ISWC: el lugar donde viven el nucleo y sus repos-plugin, el mapa del ecosistema y los
encargos. Modelo: `<raiz-local>/transversales/muestralo-full` (que ya tiene `agents/`, `base/`,
`plantillas/`, `registro/`, `apps/` y `.gitmodules`).

## QUE HACER

1. **Modelarse en `muestralo-full`**: lee `agents/ARQUITECTURA.md` y `agents/specs/PLAN-REORGANIZACION.md`
   de ese repo antes de escribir nada. El arbol de `iswc-full` esta en el §5 de este plan.
2. **Inicializar el repo** en la carpeta que YA existe (no la borres ni la muevas):

   ```bash
   cd <raiz-local>/transversales/iswc-full
   git init -b main
   ```

   Si ya hay `.git` (no deberia: la carpeta esta vacia), NO lo reinicies: comprueba con
   `git status` y continua.

3. **Crear el arbol**:

   ```
   iswc-full/
     README.md
     AGENTS.md
     .gitattributes
     .gitignore
     .gitmodules
     agents/ARQUITECTURA.md
     agents/specs/README.md
     agents/specs/PLUGIN-CATEGORIAS.md
     agents/specs/ESTADO-ECOSISTEMA.md
     agents/runbooks/README.md
     agents/scripts/README.md
     base/            (vacio: los sub-repos entran como submodulos en T2)
     registro/README.md
     registro/plugins.json
     plantillas/README.md
     planes/          (ya existe: el plan)
     briefs/          (ya existe: estos briefs)
     briefs/refactor-plugins/README.md
   ```

4. **Escribir `README.md`** (la portada): que es el master del kit ISWC, que el nucleo es
   `Jeff-Aporta/is-webcomponents`, que los plugins son `iswc-diagrams` / `iswc-datos` /
   `iswc-medios` / `iswc-ui`, y que el plan manda: `planes/REFACTOR-PLUGINS.md`.
5. **Escribir `AGENTS.md`** (el indice maestro que leen los agentes): las reglas del equipo
   (commits sin co-autores; los repos se apartan, no se borran; nada de rutas de maquina en lo
   versionado: se usa `<raiz-local>`; no `git add -A`) y la tabla de repos con su papel.
6. **Escribir `agents/ARQUITECTURA.md`**: la tabla de repos (§5 del plan), el arbol, el flujo de
   carga (pagina -> kit -> registro -> plugin) y la regla de que el nucleo no importa plugins.
7. **Escribir `agents/specs/PLUGIN-CATEGORIAS.md`**: las 3 categorias con su definicion, que
   dominios cubre cada una y que repos las sirven.
8. **Escribir `registro/plugins.json`**: una **copia legible** del registro del kit, con la misma
   forma (`app`, `repo`, `rama`, `prefijo`, `sha`, `tags`). La **fuente unica** es
   `scripts/plugins.json` del kit; este fichero se regenera (ver T10), no se edita a mano.
9. **Escribir `.gitignore`** (base comun: `node_modules/`, `.tmp/`, `.env*`, `*.log`, `.DS_Store`,
   `dist/` en las carpetas de sub-repos) y `.gitattributes` (copy: sin `git add -A`).
10. **Publicar** (solo si el encargo lo pide): `gh repo create Jeff-Aporta/iswc-full --private --source . --push`.
    Si no lo pide: **no publiques**; deja el repo local con el commit inicial y dilo.

## CRITERIOS DE ACEPTACION

- [ ] `<raiz-local>/transversales/iswc-full` tiene el arbol del punto 3.
- [ ] `git status` sale limpio y `git log --oneline -1` muestra **un** commit con el mensaje
      `chore(master): el master del kit ISWC (iswc-full)`.
- [ ] El commit **no** lleva `Co-Authored-By:` ni ningun trailer de co-autor.
- [ ] `README.md`, `AGENTS.md` y `agents/ARQUITECTURA.md` nombran los 5 repos (kit + 4 plugins) y
      el plan.
- [ ] No aparece **ninguna ruta absoluta de maquina** en los ficheros versionados (se usa `<raiz-local>`).
- [ ] `grep -riE "D:[/\\\\]VPS|C:[/\\\\]Users" README.md AGENTS.md agents/` no devuelve nada.

## QUE NO HACER

- **No** muevas ni borres `iswc-base` ni `iswc-diagrams`: aqui solo se crea el master (T2 los mete).
- **No** clones ni submodulos todavia: `base/` queda vacio.
- **No** copies el codigo de los plugins dentro de `base/`: van como submodulos.
- **No** uses `git add -A`: adds por rutas.
- **No** escribas el mensaje del commit con un co-autor.
- **No** publiques en GitHub si el encargo no lo pide, y **no** hagas publico el master (es privado).

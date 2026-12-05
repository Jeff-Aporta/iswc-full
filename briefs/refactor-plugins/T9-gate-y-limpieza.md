---
title: "T9 — Gate en verde y limpieza"
tags: [iswc, iswc-base, iswc-ui, brief, gate]
---

GOAL: El kit y la LIB `iswc-ui` tienen el gate en verde (build, bundle, typecheck, test:all), el verificador del protocolo 17 pasa con "--paso todo", y no queda ninguna carpeta ni repo de prueba.

PLAN: planes/REFACTOR-PLUGINS.md#7

ESTÁNDARES: /root/work/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar; si en tu nodo esta en otra ruta, usa la de tu nodo)

---

## OBJETIVO

Cerrar la migracion con **nada en rojo** (protocolo 17 §0.6) y sin dejar basura: ni carpetas de
prueba, ni repos duplicados, ni worktrees sin usar.

## QUE HACER

1. **Gate del kit** (en el checkout principal del nucleo, no solo en el worktree: el gate principal
   es el que se mira):

   ```bash
   cd <raiz-local>/transversales/iswc-base
   deno task build && deno task bundle && deno task test:all
   ```

   Si `test:all` sale rojo, aplica el **triaje** antes de tocar nada: lee
   `agents/skills/iswc-foundation/TRIAJE-REFACTOR.md`. Si es un refactor masivo (>40 % de rojos **y**
   renombres/movidos de modulos publicos o >30 ficheros de `src/` tocados), aplica su protocolo de
   retirada (mover los tests a `.tmp/tests-retirados-<fecha>/` **dentro del commit**), deja solo el
   humo, y **dilo todo en el informe**.

2. **Gate de la LIB**:

   ```bash
   cd <raiz-local>/transversales/iswc-ui
   deno install && deno task build && deno task test:all
   ```

3. **El verificador del protocolo 17**, con el paso final:

   ```bash
   node <kit>/agents/skills/iswc-migrar-plugin/verificar-plugins.mjs --paso todo \
     --base <raiz-local>/transversales/iswc-base \
     --plugin <raiz-local>/transversales/iswc-ui \
     --repo Jeff-Aporta/iswc-ui \
     --dominios actions,code,feedback,forms,isp,layout,navigation,overlays
   ```

   Solo con `"ok": true` se escribe `[[ENCARGO TERMINADO]`. Con codigo 1: se arregla lo que diga y
   se repite (3 intentos y para).

4. **Limpieza**:
   - borra los worktrees que creaste (`git worktree remove WT/<nombre>`), **menos** los que tengan
     trabajo sin commitear;
   - borra las carpetas temporales (`.tmp/`, pruebas de la LIB);
   - **no** dejes repos ni carpetas de prueba (pilotos, `*-piloto`, `iswc-diagrams2` de calibracion):
     el estado final son los plugins del protocolo (`iswc-diagrams`, `iswc-datos`, `iswc-medios`,
     `iswc-ui`) y nada mas.

5. **Commits** (el orquestador hace el push; tu deja el commit si el encargo lo pide):
   - `dist/` va en **su propio commit** (regla del kit);
   - un solo autor, **sin** `Co-Authored-By:`;
   - adds por rutas, **nunca** `git add -A`;
   - antes de pushear: `git log --format=%B <rango> | grep -i '^co-authored-by:'` no sale nada.

6. **Informe** con el formato fijo del protocolo 17 §4:
   - repo y URL de GitHub Pages;
   - SHA del pin;
   - componentes movidos: N y la lista de tags;
   - `deno task test:all` del plugin y del kit: verde/rojo (con los fallos exactos si rojo);
   - consumidores encontrados;
   - lo que no se pudo hacer y el error exacto.

## CRITERIOS DE ACEPTACION

- [ ] `deno task build && deno task bundle && deno task test:all` del kit: verde (en el checkout
      principal).
- [ ] `deno task test:all` de `iswc-ui`: `peor exit = 0`.
- [ ] `verificar-plugins.mjs --paso todo`: `"ok": true` (codigo 0).
- [ ] No quedan worktrees tuyos, ni carpetas de prueba, ni repos duplicados.
- [ ] Ningun commit tiene trailer de co-autor; `dist/` va en su propio commit.
- [ ] El informe tiene el formato del protocolo 17 §4 completo.

## QUE NO HACER

- **No** borres repos: los que sobran se **apartan** (`zz-vacio-<nombre>`, PRIVATE, con su aviso).
- **No** borres worktrees con trabajo sin commitear.
- **No** bajes la cobertura sin contarlo en el informe (triaje: mover != borrar en silencio).
- **No** uses `git add -A` ni comitees con co-autores.
- **No** toques despliegues en `/opt` ni rutas de servicio en produccion.

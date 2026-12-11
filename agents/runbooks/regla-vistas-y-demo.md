---
name: regla-vistas-y-demo
description: Aplicar la regla del autor (10-dic-2026) a un front ISWC — view/ solo vistas y demo/ como playground de todos los componentes, incluidas las vistas. Úsala cuando un front tenga componentes dentro de view/, cuando el catálogo de la galería viva en view/demo/, o cuando haya que mover la galería a demo/ en la raíz.
---

# Regla de vistas y demo en un front ISWC

Qué se aplica: [`agents/specs/vistas-y-demo.md`](../agents/specs/vistas-y-demo.md).
Rutas: PC `D:/VPS/transversales/<repo>` · VPS `/root/work/transversales/iswc-full/base/<repo>`.

## Pasos (uno por acción, con su verificación)

1. **Ver el estado del repo** (antes de tocar nada):
   `git -C <repo> status -s` y `git -C <repo> log --oneline -n 5`.
   Si hay cambios sin commitear de otro agente, no se tocan: se informan.

2. **Clonar/alinear el repo** (si no está en `base/`):
   `git clone https://github.com/Jeff-Aporta/<repo>.git base/<repo>` y
   `git -C base/<repo> fetch origin && git -C base/<repo> merge origin/main`.
   Si el repo está DIVERGIDO (commits de los dos lados), se integrates el remoto ANTES de
   diagnosticar: si el merge choca (los dos lados movieron los mismos ficheros), se PARA y se
   informa; no se resuelve a ciegas.

3. **Ver qué hay hoy**:
   `ls <repo>/view/*/` y `find <repo>/view -name '*.ts' -o -name '*.scss'`.
   Cada componente dentro de `view/` es uno que hay que mover.

4. **Mover los componentes** (comando por repo, con `git mv`):
   - `view/<v>/components/*.ts|.scss|.md|.json` → `src/js/components/<prefijo>/<v>/`
   - `view/<v>/utils/*.ts` → `src/js/` (la lógica sin DOM)
   - `view/<v>/demo/` → `demo/<v>/`
   - `view/demo/manifest.json` → `demo/manifest.json`
   Verificación: `find <repo>/view -name '*.ts' -o -name '*.scss'` sale VACÍO y
   `ls <repo>/view/*/index.html` lista una entrada por vista.

5. **Mover la galería**:
   - la galería de la raíz (`index.html`) → `demo/index.html` (más su `manifest.json`)
   - el `index.html` de la raíz pasa a redirigir a `demo/` conservando `?s=` y el ancla:
     `<script>location.replace(new URL('./demo/' + location.search + location.hash, location.href).href);</script>`
   - EXCEPTO si la raíz es la PORTADA del sitio (docs-kit): ahí la raíz se queda y el
     playground se enlaza desde ella.
   Verificación: `grep -n 'location.replace' <repo>/index.html` y `ls <repo>/demo`.

6. **Ajustar el registro y el build**:
   - `src/js/kit-tags.ts`: `RUTAS[tag]` apunta al módulo nuevo (`js/components/...`); quitar
     el caso especial `view/<v>/components/`.
   - el build publica `demo/manifest.json` y las páginas `demo/**`; nada en `dist/cdn/view/`.
   Verificación: `grep -rn "view/" <repo>/src/utils/build.ts` no deja rutas de componentes.

7. **Pruebas (regla del autor)**: las que exigen el estándar viejo
   (`view/<v>/components/`, `view/<v>/demo/`) están ROTAS POR REFACTOR: se BORRAN y se siembra
   la prueba mínima del QUÉ (`vistas-y-demo.test.ts`, W-VD-01..05): index.html por vista, sin
   componentes en `view/`, `demo/` en la raíz con index+manifest, el manifest lista todos los
   tags (APP_TAGS + VIEW_TAGS) y el playground presenta las vistas. NUNCA se saltan pruebas.

8. **Gate** (siempre en turno pesado):
   `turno-pesado deno task check` · `turno-pesado deno task build` · `turno-pesado deno task test:all`.
   Si `check` sale en rojo con MUCHOS errores de tipos y el repo hermano también los tiene:
   es deuda previa (campaña de tipado fuerte), NO del refactor — se comprueba comparando el
   mismo comando en el commit anterior (`git worktree add --detach /tmp/x HEAD`) y se informa.

9. **Índice del maestro** (el gate del meta repo):
   `node /root/.dsh/repos/dsh-agentes/herramientas/migrar-agents.mjs . --aplicar` y
   `... --verificar-indice` → debe salir «0 huérfanos».
   Ojo: la app de diagramas ya no vive en el maestro (se absorbió en iswc-data-kit).

10. **Publicar**: commit en ESPAÑOL, selectivo, SIN `Co-Authored-By`; `git push origin main`
    sin `--force`. En el maestro, el puntero del submódulo debe apuntar a un commit PUBLICADO
    (si no, `git submodule update` falla): si el repo del kit está divergido, publicar una RAMA
    (`git push origin HEAD:refs/heads/<rama>`) y dejar la integración para quien lo supervise.

## Qué hacer si falla

- **El gate falla por rutas viejas** → la prueba está rota por el refactor: se borra y se
  siembra la del QUÉ (paso 7).
- **El build no encuentra un módulo** → quedó un `RUTAS[tag]` o un import con la ruta vieja
  (`view/<v>/components/…`): se arregla el código, no la prueba.
- **El merge con origin/main choca** → los dos lados movieron los mismos ficheros: NO se
  resuelve a ciegas; se informa con los ficheros en conflicto.
- **El typecheck sale con cientos de errores** → deuda previa del repo (se mide contra HEAD).

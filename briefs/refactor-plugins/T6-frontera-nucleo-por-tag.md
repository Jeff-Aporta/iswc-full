---
title: "T6 — Convertir los 8 imports de la frontera del nucleo en peticiones por tag"
tags: [iswc, iswc-base, brief, loader]
---

GOAL: El nucleo no importa ni un solo componente de `iswc-ui`: los 8 imports de la frontera estan convertidos en `static deps` o `iswcLoader.ensure(<tag>)`, y el guardian `nucleo-fronteras` sale en verde.

PLAN: planes/REFACTOR-PLUGINS.md#4.3

ESTÁNDARES: /root/work/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar; si en tu nodo esta en otra ruta, usa la de tu nodo)

---

## OBJETIVO

El nucleo ya no puede **importar** un plugin. Los 4 ficheros del nucleo que importaban componentes
que ahora viven en `iswc-ui` deben pedirlos **por tag**, que es como los trae el loader.

> Esto es la **seccion 2 del protocolo 17** aplicada a la frontera nueva. El trabajo ya esta medido:
> son **8 imports** en **4 ficheros**. No los descubras de nuevo: estan aqui.

## QUE HACER

1. **Worktree limpio** desde `origin/main` (el nucleo lo tocan otros agentes):

   ```bash
   cd <raiz-local>/transversales/iswc-base
   git fetch origin main
   git worktree add <raiz-local>/transversales/WT/frontera -b feat/frontera-nucleo origin/main
   ```

2. **Los 8 imports a convertir** (medidos; no hay mas):

   | Fichero del nucleo | Importa | Como se convierte |
   |---|---|---|
   | `src/components/helpers/lightbox.ts` | `actions/share-button` | `static deps = […, 'iswc-share-button']` |
   | `src/components/helpers/md-editor.ts` | `forms/switch` | `static deps = […, 'iswc-switch']` |
   | `src/components/helpers/md-editor.ts` | `layout/dialog` | `static deps = […, 'iswc-dialog']` |
   | `src/components/preview/examples-carousel.ts` | `layout/card` | `static deps = […, 'iswc-card']` |
   | `src/components/preview/examples-carousel.ts` | `navigation/tab-group` | `static deps = […, 'iswc-tab-group']` |
   | `src/components/preview/playground.ts` | `code/code` | `static deps = […, 'iswc-code']` |
   | `src/components/preview/playground.ts` | `layout/details` | `static deps = […, 'iswc-details']` |
   | `src/components/preview/playground.ts` | `layout/preview-controls` | `static deps = […, 'iswc-preview-controls']` |

3. **Como se convierte** (mismo criterio que el protocolo 17 §2, tabla de las lineas 107-113):

   - si el componente usa el tag en su **plantilla** (render, shadow, plantilla):
     `static override deps = […, '<tag>']` en la clase;
   - si lo usa **perezoso** (un `import()` dinamico): `iswcLoader.ensure('<tag>')` y quita el
     `import()`;
   - **si hace falta mas: PARA y reportalo.** No reescribas logica.

   Ojo: `preview/preview-controls.ts` vive en el dominio `layout/` del nucleo, y
   `layout/preview-controls` es un tag del **nucleo** (no de `iswc-ui`): **no lo conviertas**.
   Verifica con `git ls-files 'src/components/preview/*'` y `git ls-files 'src/components/layout/*'`
   en el worktree **despues** de T5 y corrige la lista si el reparto cambio.

4. **Verifica que no queda ninguna frontera**:

   ```bash
   cd <worktree>
   grep -rn "components/\(actions\|code\|feedback\|forms\|isp\|layout\|navigation\|overlays\)/" src/components --include=*.ts
   ```

   Salida esperada: **vacia** (o solo los casos que el verificador acepte como excepción).

5. **El guardian manda**:

   ```bash
   deno task test -- --solo=gobernanza/nucleo-fronteras
   ```

   Las tres pruebas del guardian tienen que salir en verde. Si el guardian lista un cruce que queda,
   vuelve al punto 3.

6. **Comprueba que la pagina los carga**: en el worktree, el nucleo ya no publica esos tags, pero
   el loader los trae por el registro. El **guardia de carga de tags de plugin** tambien debe estar
   verde: `deno task test -- --solo=gobernanza/loader-plugin-tags`.

7. **Typecheck y gate del nucleo**:

   ```bash
   deno task typecheck
   deno task build && deno task bundle && deno task test:all
   ```

## CRITERIOS DE ACEPTACION

- [ ] Ningun `.ts` del nucleo importa un componente de `iswc-ui` (el grep del punto 4 sale vacio).
- [ ] Los 4 ficheros modificados declaran sus tags en `static deps` (o usan `iswcLoader.ensure`).
- [ ] `deno task test -- --solo=gobernanza/nucleo-fronteras`: 3/3 en verde.
- [ ] `deno task test -- --solo=gobernanza/loader-plugin-tags`: 4/4 en verde.
- [ ] `deno task typecheck`: PASS, sin subir la linea base de errores.
- [ ] `deno task test:all` en verde (o el informe dice exactamente que fallo y por que).
- [ ] El informe lista, uno a uno, los 8 imports convertidos: fichero -> tag declarado.

## QUE NO HACER

- **No** reescribas la logica de un componente para "arreglar" la frontera (protocolo 17 §0.1:
  si sientes que hay que cambiar logica, PARA y reportalo).
- **No** dejes un `import()` dinamico a un componente de plugin: el nucleo no importa plugins.
- **No** toques el checkout principal del nucleo (solo el worktree).
- **No** uses `git add -A` ni comitees con co-autores.

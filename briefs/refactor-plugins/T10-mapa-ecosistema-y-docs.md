---
title: "T10 — Mapa del ecosistema y documentacion"
tags: [iswc, iswc-full, brief, docs]
---

GOAL: El mapa del ecosistema (`scripts/ecosistema.json` del kit) incluye `iswc-ui` con sus componentes, `INDICE.md` y los bloques de las skills estan regenerados, y `iswc-full` documenta la arquitectura final.

PLAN: planes/REFACTOR-PLUGINS.md#5

ESTÁNDARES: C:/Users/jeffr/.dsh/repos/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar)

---

## OBJETIVO

Que ningun agente se pierda: los md de cada repo, las skills que los cubren, el mapa del ecosistema y
la documentacion del master quedan coherentes con la nueva distribucion.

## QUE HACER

1. **Lee el runbook** `indices-ecosistema-iswc.md` del kit
   (`agents/runbooks/indices-ecosistema-iswc.md`): el mapa se edita **solo** en
   `scripts/ecosistema.json`; `INDICE.md` y los bloques de las skills se **regeneran**.

2. **Edita la fuente del mapa** (en el worktree del kit):

   ```bash
   cd <worktree>
   # anade el proyecto iswc-ui a "libs[]":
   #   repo, rama, prefijo, skill, componentes (los tags), md (los .md de la LIB), demos
   # anade los .md de los componentes movidos como "mdExternos" de la skill que los cubre
   #   (la skill principal es agents/skills/iswc-base/SKILL.md)
   ```

   Reglas del runbook: los enlaces del kit van en **relative**; los de otro repo, en URL absoluta
   (raw si es publico, blob si es privado). Nada de rutas de maquina.

3. **Enlaza los ficheros nuevos** (un `.md` sin enlacar desaparece del indice):
   en este repo, los `.md` bajo `specs/` estan en `.gitignore`: usa `git add -f` para ellos.

4. **Regenera** (idempotente: la segunda vez debe decir "0 cambios"):

   ```bash
   deno task indice && deno task skills:ecosistema
   ```

5. **Verifica**:

   ```bash
   deno task verificar:ecosistema
   ```

   Salida esperada: `verificar-ecosistema: OK` (codigo 0). Si un repo hermano no esta en esta
   maquina, sale el aviso *"checkout no encontrado (no se comprueba)"*: es un aviso, no un rojo.
   Con `RAIZ_ESTUDIO=<raiz-estudio>` se le dice donde esta la raiz.

6. **Documenta en el master**:
   - `<raiz-local>/transversales/iswc-full/agents/ARQUITECTURA.md`: la tabla de repos con su
     estado real (publicados, con su SHA), el arbol final y el flujo de carga.
   - `<raiz-local>/transversales/iswc-full/registro/plugins.json`: **copia generada** del registro
     del kit (la fuente unica es el kit). Si hay un script que la genera, usalo; si no, copiala
     y anota en su cabecera que es una copia.
   - `<raiz-local>/transversales/iswc-full/agents/specs/ESTADO-ECOSISTEMA.md`: el estado de cada
     repo, su SHA, sus tags y lo que queda pendiente.

7. **Skills del perfil** (si el perfil `dsh-iswc` existe en este estudio): comprueba que la skill
   `iswc-migrar-plugin` (la del verificador) esta instalada y es **la misma** que la del kit. El
   instalador del perfil borra la carpeta de skills entera y la vuelve a llenar desde su repo: una
   skill que no este en el repo del perfil desaparece.

8. **Informe**: componentes indexados, skills tocadas, libs y apps en el mapa, verificador y gate.

## CRITERIOS DE ACEPTACION

- [ ] `scripts/ecosistema.json` del kit incluye `iswc-ui` con su repo, su prefijo, sus componentes,
      sus md y sus demos.
- [ ] `deno task indice` y `deno task skills:ecosistema` son idempotentes (la segunda vez: 0
      cambios).
- [ ] `deno task verificar:ecosistema` dice `OK` (codigo 0).
- [ ] `INDICE.md` lista los componentes movidos marcados como plugin, con enlace a su `.md` en el
      repo del plugin.
- [ ] `agents/ARQUITECTURA.md` y `agents/specs/ESTADO-ECOSISTEMA.md` del master reflejan el estado
      real (con los SHA).
- [ ] Ningun fichero versionado tiene rutas absolutas de maquina.
- [ ] El informe con el formato del runbook (punto 4 del runbook).

## QUE NO HACER

- **No** escribas `INDICE.md` ni los bloques de las skills **a mano**: se regeneran.
- **No** edites el mapa desde ningun sitio que no sea `scripts/ecosistema.json`.
- **No** edites `dist/` a mano.
- **No** uses `git add -A` (salvo `add -f` para los md de `specs/`, que estan ignorados).
- **No** comitees con co-autores.

---
title: "T3 — Ratificar las 3 categorias y el mapa de repos"
tags: [iswc, iswc-full, brief, decision]
---

GOAL: Existe `iswc-full/agents/specs/PLUGIN-CATEGORIAS.md` con las 3 categorias, que repos las sirven y que dominios van en cada una, y el autor lo ha ratificado por escrito.

PLAN: planes/REFACTOR-PLUGINS.md#4

ESTÁNDARES: C:/Users/jeffr/.dsh/repos/dsh-agentes/ESTANDARES.md (obligatorios: léelos antes de empezar)

---

## OBJETIVO

Cerrar **la unica decision de diseno** que queda antes de tocar codigo: en que repos viven los
componentes que quedan en el nucleo. El resto del plan es ejecucion.

El autor (5-dic) pide tres cosas que hay que compatibilizar:
(a) "3 categorias que envuelva [a] todos los grupos de componentes";
(b) "todos los componentes exportados a otros repos y pusheados para que desde base se enruten como plugin loader";
(c) "iswc base pasara su filosofia a solamente ser un core y un re enrutador".

## QUE HACER

1. **Leer la evidencia** antes de decidir:
   - `plans/REFACTOR-PLUGINS.md§4` (las 3 categorias y el grafo medido).
   - `../INFORME-REFACTOR-PLUGINS.md§B.4` (el grafo de dependencias, medido con comandos).
   - El protocolo 17 del kit: `agents/skills/iswc-foundation/references/17-protocolo-plugins.md§1`.

2. **Redactar** `<raiz-local>/transversales/iswc-full/agents/specs/PLUGIN-CATEGORIAS.md` con:

   - **Las 3 categorias**, con su definicion en una frase y su tabla:
     C1 DIAGRAMAS Y GRAFICOS (repo `iswc-diagrams`), C2 DATOS (repo `iswc-datos`),
     C3 MEDIOS (repo `iswc-medios`). Citar la fuente: protocolo 17 §1 (autor, 1-dic-2026).
   - **El reparto de los 11 dominios que quedan del nucleo**:
     `iswc-ui` (NUEVO) = `actions`, `code`, `feedback`, `forms`, `isp`, `layout`,
     `navigation`, `overlays` (122 componentes).
   - **Lo que se queda en el nucleo y por que**: `media/icon` (+ `icon-explorer`), `helpers/`,
     `preview/`. Con el motivo de cada uno (el icono es primitivo de todo; helpers son runtime;
     preview es la galeria del kit).
   - **Por que un solo repo nuevo** y no dos o tres: el grafo fuertemente conexo y la regla 3 del
     protocolo 17 (un plugin solo importa plugins anteriores).
   - **El grafo resultante**: `iswc-diagrams` (1) <- `iswc-datos` (2) <- `iswc-medios` (3) <-
     `iswc-ui` (4) <- nucleo.
   - **El nombre y el prefijo** del repo nuevo: repo `Jeff-Aporta/iswc-ui`, prefijo del registrador
     `iswu-` (los **tags** siguen siendo `iswc-*`: el kit no renombra tags).
   - **Lo que queda por decidir** (si el autor no lo dice): el nombre final del repo nuevo y si
     `forms/` va con la interfaz o con los datos. **Ponlo como pregunta abierta**, con la
     recomendacion y el motivo.

3. **Actualizar** `iswc-full/agents/ARQUITECTURA.md` para que la tabla de repos incluya `iswc-ui`
   (marcado como "pendiente de crear") y el estado de cada repo.

4. **Actualizar** `iswc-full/registro/plugins.json` con la **entrada prevista** de `iswc-ui`
   (con `sha` vacio y un campo `estado: "pendiente de publicar"`): el registro publico del kit es
   la fuente unica; este es la copia legible.

5. **Preguntar al autor** (una sola vez, con las 3 preguntas del punto 2) y **apuntar la respuesta**
   en el propio documento, con fecha. Sin respuesta, el brief se queda en "propuesta" y **no** se
   ejecuta T4.

## CRITERIOS DE ACEPTACION

- [ ] `agents/specs/PLUGIN-CATEGORIAS.md` existe y responde: que son las 3 categorias, que repo
      sirve cada una, que dominios se mueven a donde, que se queda en el nucleo y por que.
- [ ] El documento cita la fuente de cada decision (protocolo 17 §1; el grafo medido del informe).
- [ ] El documento separa **lo decidido** de **lo propuesto** (con la pregunta abierta).
- [ ] `agents/ARQUITECTURA.md` y `registro/plugins.json` son coherentes con el documento.
- [ ] La pregunta al autor esta feita y su respuesta (o la ausencia) consta en el documento.
- [ ] Ningun fichero versionado contiene rutas absolutas de maquina.

## QUE NO HACER

- **No** crees el repo `iswc-ui` ni muevas un solo componente: eso es T4/T5.
- **No** cambies la decision ya tomada por el autor (las 3 categorias del 1-dic) sin que lo diga.
- **No** inventes un cuarto repositorio de plugins: el grafo no lo permite.
- **No** edites a mano `scripts/plugins.json` del kit con un SHA inventado.

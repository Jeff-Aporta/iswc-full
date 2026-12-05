# Briefs del refactor a plugins

Un brief por tarea del plan [`../../../planes/REFACTOR-PLUGINS.md`].
Cada uno es **autonomo**: se puede dar a un sub-agente sin mas contexto.

| Brief | Tarea | Nodo | Riesgo |
|---|---|---|---|
| [T0](T0-crear-master-iswc-full.md) | crear el master `iswc-full` | PC | bajo |
| [T1](T1-alinear-checkout-nucleo.md) | alinear el checkout del nucleo con `origin/main` | PC | **alto** |
| [T2](T2-traer-repos-dominio.md) | traer los repos de dominio al estudio | PC | medio |
| [T3](T3-ratificar-categorias-y-mapa.md) | ratificar las 3 categorias y el mapa | PC | bajo |
| [T4](T4-crear-lib-iswc-ui.md) | crear la LIB `iswc-ui` | **VPS** | medio |
| [T5](T5-mover-dominios-a-iswc-ui.md) | mover los 8 dominios a `iswc-ui` | **VPS** | **alto** |
| [T6](T6-frontera-nucleo-por-tag.md) | convertir los 8 imports de la frontera | **VPS** | **alto** |
| [T7](T7-registrar-iswc-ui-en-el-kit.md) | registrar `iswc-ui` en el kit | **VPS** | medio |
| [T8](T8-publicar-y-pinear.md) | publicar y pinear | **VPS** | medio |
| [T9](T9-gate-y-limpieza.md) | gate en verde y limpieza | **VPS** | medio |
| [T10](T10-mapa-ecosistema-y-docs.md) | mapa del ecosistema y documentacion | PC/VPS | bajo |

Formato de cada brief: `GOAL:`, `PLAN:`, `ESTÁNDARES:`, y despues
`OBJETIVO` / `QUE HACER` (ficheros concretos) / `CRITERIOS DE ACEPTACION` / `QUE NO HACER`.

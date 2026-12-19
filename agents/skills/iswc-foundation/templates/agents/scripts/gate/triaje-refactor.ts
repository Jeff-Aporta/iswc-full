import type { TriageMeasure } from "./schemas.ts";
// @vendor 2026-12-02T22:55:00.000Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-foundation/templates/scripts/gate/triaje-refactor.ts
// @contexto INDICE.md · agents/skills/README.md
/**
 * triaje-refactor.ts — el UMBRAL del triaje de refactor (plan maestro «PLAN-TRIGGERS-AGENTES»
 * §3.3, punto 3): funciones puras, sin ficheros ni git, para que el agente (y las pruebas) decidan
 * con la misma regla.
 *
 * Regla (textual del plan): es refactor masivo si los rojos son **más del 40 %** del total **y** hay
 * renombres o movidos de módulos públicos **o** más de **30** archivos de `src/` tocados. Si no hay
 * marca de último verde, se decide con `git log`.
 *
 * El protocolo completo (qué hacer en cada caso) está en
 * `agents/skills/iswc-foundation/TRIAJE-REFACTOR.md`; este módulo solo decide la puerta de entrada.
 */

/** Proporción de tests rojos a partir de la cual se sospecha un refactor masivo (más del 40 %). */
export const RED_PROPORTION_THRESHOLD = 0.4;

/** Archivos de `src/` tocados a partir de los cuales se sospecha un refactor masivo (más de 30). */
export const SRC_FILES_THRESHOLD = 30;


/** Proporción de rojos (0 si no corrieron pruebas). */
export function redProportion(m: TriageMeasure): number {
  if (!m || m.totalPruebas <= 0) return 0;
  return m.pruebasRojas / m.totalPruebas;
}

/** Si hubo un cambio estructural (renombre/movida de módulo público o muchos archivos de `src/`). */
export function structuralChange(m: TriageMeasure): boolean {
  return Boolean(m?.renombresOMovidosModulosPublicos) || (m?.archivosSrcTocados ?? 0) > SRC_FILES_THRESHOLD;
}

/**
 * ¿Es un refactor masivo? (la puerta del paso 0 del triaje).
 *
 * - más del 40 % de rojos, **y**
 * - renombres o movidos de módulos públicos **o** más de 30 archivos de `src/` tocados.
 *
 * Un fallo aislado NO es refactor masivo: no cumple ninguna de las dos condiciones.
 */
export function isMassiveRefactor(m: TriageMeasure): boolean {
  if (!m) return false;
  if (m.totalPruebas <= 0) return false;
  return redProportion(m) > RED_PROPORTION_THRESHOLD && structuralChange(m);
}

/** Por qué se decidió (para el informe del agente): una frase. */
export function triageReason(m: TriageMeasure): string {
  const p = redProportion(m);
  const pct = `${(p * 100).toFixed(1)} %`;
  const estructural = m?.renombresOMovidosModulosPublicos
    ? 'hay renombres o movidos de módulos públicos'
    : `${m?.archivosSrcTocados ?? 0} archivos de src/ tocados`;
  if (isMassiveRefactor(m)) {
    return `refactor masivo: ${pct} de rojos (> ${RED_PROPORTION_THRESHOLD * 100} %) y ${estructural}`;
  }
  const falta = p <= RED_PROPORTION_THRESHOLD
    ? `los rojos son ${pct} (no pasan del ${RED_PROPORTION_THRESHOLD * 100} %)`
    : `no hay cambio estructural (${estructural})`;
  return `no es refactor masivo: ${falta}`;
}

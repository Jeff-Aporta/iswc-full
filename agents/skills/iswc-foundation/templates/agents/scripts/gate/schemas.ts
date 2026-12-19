// @contexto INDICE.md · agents/skills/iswc-foundation/templates/agents/scripts/gate/README.md
/**
 * schemas.ts — los tipos y los schemas de `agents/skills/iswc-foundation/templates/agents/scripts/gate`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * Plantilla de tests DSH — los tipos de `plantilla-tests-dsh.ts` (Zod + `z.infer`).
 */

export type RedTestDsh = { /** Nombre/id de la prueba (el que sale en el reporte). */ nombre: string; /** Archivo de la prueba (relativo a la raíz del repo). */ archivo?: string; /** La salida del fallo (mensaje del reporte). */ salida?: string; };

export type CommitDsh = { sha: string; mensaje: string; fecha?: string; };

export type LastGreenDsh = { sha: string; rama?: string; fecha: string; };

export type DshTestsContext = { /** Nombre de la app (lo que va en la huella `tests-<app>-<sha8>`). */ app: string; /** Repositorio (`dueño/nombre` o la ruta local). */ repo: string; /** Rama actual. */ rama: string; /** SHA del commit que se está probando. */ sha: string; /** Pruebas que salieron rojas, con su salida. */ pruebasRojas: RedTestDsh[]; /** Pruebas que corrieron en total (para la proporción del triaje). */ totalPruebas?: number; /** Archivos de spec que el encargo tiene que leer. */ archivosSpec: string[]; /** Archivos de test implicados. */ archivosTest: string[]; /** Últimos commits del repo. */ commits: CommitDsh[]; /** Diff resumido desde el último verde (o el texto de que no hay marca). */ diffResumen?: string; /** La marca del último verde, si la hay. */ ultimoVerde?: LastGreenDsh; /** Contexto extra de la app (personalización): API, despliegue, endpoints. */ extra?: string; /** Dónde está el texto del triaje en ESTE repo (ruta relativa). */ rutaTriaje?: string; };

/**
 * Triaje de refactor — los tipos de `triaje-refactor.ts` (Zod + `z.infer`).
 */

export type TriageMeasure = { /** Pruebas que corrieron en total (la corrida completa, no solo las rojas). */ totalPruebas: number; /** Cuántas salieron rojas. */ pruebasRojas: number; /** Si hubo renombres o movidos de módulos públicos. */ renombresOMovidosModulosPublicos: boolean; /** Cuántos archivos de `src/` se tocaron desde el último verde. */ archivosSrcTocados: number; };

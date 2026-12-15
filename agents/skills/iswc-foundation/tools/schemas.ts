
/**
 * Tipos de `migrar-a-plugin`. (Estandar TIPADO-FUERTE: los tipos solo se declaran en `schemas.ts`.)
 */

/** Un dominio movido de la base al plugin. */
export type DominioMovido = { dominio: string; origen: string; destino: string; ficheros: number; excluidos: string[]; compartidos: string[]; tags: string[]; }

/** Un subcomponente (tag sin `.ts` propio) movido con su dominio. */
export type SubcomponenteMovido = { dominio: string; tag: string; ficha: string; }

/** Una entrada del manifiesto de la demo del plugin. */
export type ComponenteManifest = { tag: string; file: string; }

/** El informe que `migrar-a-plugin` escribe por stdout. */
export type InformeMigracion = { ok: boolean; simulado: boolean; base: string; plugin: string; app: string; prefijo: string; dominios: DominioMovido[]; componentes: ComponenteManifest[]; tags: string[]; ficherosCopiados: number; ficherosEliminados: number; importsReescritos: number; depsAnadidos: number; subcomponentes: SubcomponenteMovido[]; avisos: string[]; errores: string[]; }


/**
 * Tipos de `migrar-a-plugin`. (Estandar TIPADO-FUERTE: los tipos solo se declaran en `schemas.ts`.)
 */

/** Un dominio movido de la base al plugin. */
export interface DominioMovido {
  dominio: string;
  origen: string;
  destino: string;
  ficheros: number;
  excluidos: string[];
  compartidos: string[];
  tags: string[];
}

/** Un subcomponente (tag sin `.ts` propio) movido con su dominio. */
export interface SubcomponenteMovido {
  dominio: string;
  tag: string;
  ficha: string;
}

/** Una entrada del manifiesto de la demo del plugin. */
export interface ComponenteManifest {
  tag: string;
  file: string;
}

/** El informe que `migrar-a-plugin` escribe por stdout. */
export interface InformeMigracion {
  ok: boolean;
  simulado: boolean;
  base: string;
  plugin: string;
  app: string;
  prefijo: string;
  dominios: DominioMovido[];
  componentes: ComponenteManifest[];
  tags: string[];
  ficherosCopiados: number;
  ficherosEliminados: number;
  importsReescritos: number;
  depsAnadidos: number;
  subcomponentes: SubcomponenteMovido[];
  avisos: string[];
  errores: string[];
}

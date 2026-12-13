// @contexto INDICE.md · agents/skills/README.md
/**
 * servidor.schemas.ts — los tipos de `servidor.ts` (Zod + `z.infer`).
 */

export type Servidor = { base: string; apagar: () => Promise<void> };

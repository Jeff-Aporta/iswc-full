// @contexto INDICE.md · agents/skills/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import type { APP_TAGS, VIEW_TAGS } from './kit-tags.ts';

/** El estado de arranque de la app (el tema y la paleta). */
export type Estado = { theme?: unknown; palette?: unknown };

/** Un tag de la app (el de un componente o el de una vista). */
export type AppTag = (typeof APP_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];

/** Una vista de la app. */
export type Vista = keyof typeof VIEW_TAGS;

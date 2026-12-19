// @vendor 2026-10-13T14:13:48.240Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-foundation/templates/src/js/kit-tags.ts
// @contexto INDICE.md · agents/skills/README.md
/**
 * kit-tags.ts — REGISTRO ÚNICO de tags de la app (estándar iswc-foundation).
 *
 * Todo lo demás se deriva de aquí: el registrador (`__PREFIJO__Loader.min.mjs`, vía `registerApp`, lo escribe
 * `construirApp`), la galería de demos y los guardianes. Un componente nuevo se declara UNA vez, en la lista que le toca:
 *
 *   KIT_TAGS   → tags `iswc-*` del kit que la app pide al loader (solo padres registrables).
 *   SHELL_CRITICO → los de KIT_TAGS del primer pintado: su cierre se precarga desde el HTML (modulepreload).
 *   APP_TAGS   → componentes transversales → `dist/cdn/js/components/__PREFIJO__/<tag>.min.mjs`.
 *   VIEW_TAGS  → componentes de cada vista → `dist/cdn/view/<vista>/components/<tag>.min.mjs`.
 *
 * APP_TAGS y la unión de VIEW_TAGS son disjuntos: una vista no importa componentes de otra; lo
 * compartido sube a APP_TAGS. Se publica en `dist/cdn/js/kit-tags.min.mjs` para los hosts.
 */
export const KIT_TAGS = [
  'iswc-button',
  'iswc-callout',
  'iswc-card',
  'iswc-code',
  'iswc-dialog',
  'iswc-icon',
  'iswc-tag',
  'iswc-theme-toggle',
  'iswc-toast',
] as const;

/**
 * Shell crítico: tags del kit que se ven en el primer pintado (barra y toaster). El build lee su cierre de módulos en
 * `src/vendor/iswc-base/deps.json` (`tags[tag]`) y emite un `<link rel="modulepreload">` por ruta en cada HTML.
 */
export const CRITICAL_SHELL = ['iswc-theme-toggle', 'iswc-toast'] as const satisfies readonly (typeof KIT_TAGS)[number][];

export const PREFIX = '__PREFIJO__';

/**
 * @deprecated Renombrado a `PREFIX` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 5. No usar en código nuevo.
 */
export const PREFIJO = PREFIX;

export const APP_TAGS = ['__PREFIJO__-app'] as const;

export const VIEW_TAGS = {
  hola: ['__PREFIJO__-hello-world', '__PREFIJO__-hola'],
} as const satisfies Record<string, readonly `__PREFIJO__-${string}`[]>;

/**
 * Vista con la que arranca la app (la que pinta el shell en el primer pintado). Las demás se cargan al navegar:
 * el arranque mínimo NO baja el kit entero.
 */
export const INITIAL_VIEW: keyof typeof VIEW_TAGS = 'hola';

export type AppTag = (typeof APP_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];
export type View = keyof typeof VIEW_TAGS;

/** Carpeta publicada (relativa a `dist/cdn/`) de un componente propio; `null` si no es de la app. */
export function componentPath(tag: string): string | null {
  if ((APP_TAGS as readonly string[]).includes(tag)) return `js/components/${PREFIX}/`;
  for (const [vista, tags] of Object.entries(VIEW_TAGS)) {
    if ((tags as readonly string[]).includes(tag)) return `view/${vista}/components/`;
  }
  return null;
}

/** tag → ruta del módulo relativa a `dist/cdn/` (exige el prefijo de la app). */
export function routeMap(): Record<string, string> {
  const mapa: Record<string, string> = {};
  for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
    if (!tag.startsWith(`${PREFIX}-`)) throw new Error(`kit-tags: ${tag} no lleva el prefijo ${PREFIX}-`);
    mapa[tag] = `${componentPath(tag)}${tag}.js`;
  }
  return mapa;
}

/** Tags que el shell pide al arrancar: transversales + la vista inicial (las demás, al navegar). */
export const startupTags = (): string[] => [...APP_TAGS, ...VIEW_TAGS[INITIAL_VIEW]];

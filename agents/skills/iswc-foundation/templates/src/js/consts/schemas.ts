// @contexto INDICE.md · agents/skills/iswc-foundation/templates/src/js/consts/README.md
/**
 * schemas.ts — los tipos y los schemas de `agents/skills/iswc-foundation/templates/src/js/consts`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from '../base/zod.js';

// @vendor 2026-10-14T16:13:19.844Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-foundation/templates/src/js/consts/schemas.ts

/**
 * Componentes — forma de las `props` de cada componente y tipos auxiliares de la base.
 *
 * Regla: los tipos salen de `z.infer<>`; no hay `type`/`interface` sueltos fuera de `schemas.ts`.
 * Datos que vienen de fuera (API, URL, almacenamiento) se PARSEAN con su schema (`safeParse`),
 * nunca se castean con `as`.
 */

/** `<__PREFIJO__-app>`: el shell. Recibe la vista activa. */
export const __CLASE__AppPropsSchema = z.object({
  vista: z.string().default('hola'),
});
export type __CLASE__AppProps = z.infer<typeof __CLASE__AppPropsSchema>;

/** `<__PREFIJO__-hola>`: pantalla de bienvenida. `modal` abre/cierra el modal. */
export const __CLASE__HolaPropsSchema = z.object({
  modal: z.boolean().default(false),
});
export type __CLASE__HolaProps = z.infer<typeof __CLASE__HolaPropsSchema>;

/** Tarjeta de la portada (dominio de la vista `hola`). */
export const FeatureSchema = z.object({ icono: z.string(), titulo: z.string().min(1), texto: z.string().min(1) });
export type Feature = z.infer<typeof FeatureSchema>;

/** Comando para empezar, con su propósito. */
export const StartStepSchema = z.object({ comando: z.string().min(1), para: z.string().min(1) });
export type StartStep = z.infer<typeof StartStepSchema>;

/** Base (`componente.ts`): atributos e hijos del helper `el()`. */
export type Attributes = Record<string, unknown>;
export type Children = Array<Node | string | null | undefined> | Node | string | null | undefined;


/**
 * Demo — playground `iswc-preview/v1` de cada componente (`<tag>.json`) y el índice de la
 * galería (`view/demo/manifest.json`). La forma canónica completa vive en el kit
 * (`@iswc/component-schemas`, pineado en deno.json; los guardianes validan contra ella); aquí va lo
 * que la galería usa en runtime, con `.passthrough()` para no romper campos extra.
 */

/** `attr:x` escribe el atributo · `prop:x` la propiedad JS · `props:x` mezcla `{ x }` en `.props`. */
export const DemoControlSchema = z.object({
  control: z.enum(['select', 'text', 'boolean', 'number']),
  prop: z.string().regex(/^(?:(?:attr|prop|props):)?[\w-]+$/),
  label: z.string(),
  default: z.unknown().optional(),
  options: z.array(z.unknown()).optional(),
}).passthrough();
export type DemoControl = z.infer<typeof DemoControlSchema>;

export const DemoBlockSchema = z.object({
  kind: z.enum(['demo', 'html', 'callout', 'code', 'table', 'lede']).optional(),
  html: z.union([z.string(), z.array(z.string())]).optional(),
  target: z.string().optional(),
  props: z.record(z.string(), z.unknown()).optional(),
  controls: z.array(DemoControlSchema).optional(),
}).passthrough();
export type DemoBlock = z.infer<typeof DemoBlockSchema>;

/**
 * Marcador de candidato a iswc-base: componente general de la app (sin dominio) que se evalúa
 * periódicamente para subirlo al kit. Misma forma que `ReusoCandidatoSchema` del kit. Solo el nombre canónico
 * `iswc-base` (el histórico no se acepta: el codemod de nomenclatura del kit lo corrige con `--raiz=<app>`).
 */
export const DemoReuseSchema = z.object({
  candidato: z.literal('iswc-base'),
  motivo: z.string().trim().min(10),
  propuesta: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  cubre: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
}).strict();
export type DemoReuse = z.infer<typeof DemoReuseSchema>;

export const DemoDefinitionSchema = z.object({
  $schema: z.literal('iswc-preview/v1'),
  tag: z.string().regex(/^[a-z][a-z0-9]*-[a-z0-9-]+$/),
  category: z.string(),
  navTitle: z.string(),
  title: z.string(),
  storageKey: z.string(),
  sections: z.array(z.object({ id: z.string(), title: z.string().optional(), blocks: z.array(DemoBlockSchema) }).passthrough()).min(1),
  reuso: DemoReuseSchema.optional(),
}).passthrough();
export type DemoDefinition = z.infer<typeof DemoDefinitionSchema>;

/**
 * El índice de la galería: una línea por componente (`{ tag, file }`), con `file` relativo a
 * `view/demo/`. Admite el sufijo de cache-busting (`?v=<hash>`) que usa el build.
 */
export const DemoManifestSchema = z.array(z.object({ tag: z.string(), file: z.string().regex(/\.json(?:\?.*)?$/) }));
export type DemoManifest = z.infer<typeof DemoManifestSchema>;

/** Lo que la galería usa del loader del kit. */
export type LoaderGaleria = { load: (...t: string[]) => Promise<unknown>; selfBase: string };
export type WithProps = HTMLElement & { props?: Record<string, unknown> };


/**
 * Loader — lo que la app usa del loader del kit (`globalThis.iswcLoader`).
 * La forma canónica completa vive en el kit (`@iswc/loader-schemas`, pineado en deno.json);
 * aquí solo el subconjunto que la app llama, validado en runtime.
 */

const fn = <T>() => z.custom<T>((v) => typeof v === 'function');

export const LoaderAppSchema = z.object({
  registerApp: fn<(mapa: Record<string, string | { href: string; type?: 'module' | 'classic' }>, opts?: { installSheets?: boolean }) => unknown>(),
  load: fn<(...tags: string[]) => Promise<unknown>>(),
}).passthrough();
export type LoaderApp = z.infer<typeof LoaderAppSchema>;

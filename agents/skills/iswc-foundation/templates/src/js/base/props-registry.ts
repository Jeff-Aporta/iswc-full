// @vendor 2026-10-13T14:13:48.240Z Jeff-Aporta/is-webcomponents@main agents/skills/iswc-foundation/templates/src/js/base/props-registry.ts
// @contexto INDICE.md · agents/skills/README.md
/**
 * props-registry.ts — qué claves de `.props` reconoce cada tag. Lo que no está aquí se avisa.
 *
 * Al crear un componente con `props`: su schema va en `../consts/schemas.ts` y se
 * registra AQUÍ con una línea. Todo setter de `props` pasa por `revisarProps`.
 */
import { warnUnidentifiedProps, keysOf, installAttributeWatcher } from './zod.js';
import { __CLASE__AppPropsSchema, __CLASE__HolaPropsSchema } from '../consts/schemas.js';

const MAPA = new Map<string, ReadonlySet<string>>();

export function registerKeys(tag: string, esquema: { shape: object }): void {
  MAPA.set(tag, keysOf(esquema));
}

registerKeys('__PREFIJO__-app', __CLASE__AppPropsSchema);
registerKeys('__PREFIJO__-hola', __CLASE__HolaPropsSchema);

export function reviewProps(tag: string, valor: unknown): void {
  if (!valor || typeof valor !== 'object') return;
  const claves = MAPA.get(tag);
  if (claves) warnUnidentifiedProps(tag, claves, valor);
}

if (typeof document !== 'undefined') installAttributeWatcher('__PREFIJO__');

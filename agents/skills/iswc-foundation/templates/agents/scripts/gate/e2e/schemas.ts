// @contexto INDICE.md · agents/skills/iswc-foundation/templates/agents/scripts/gate/e2e/README.md
/**
 * schemas.ts — los tipos y los schemas de `agents/skills/iswc-foundation/templates/agents/scripts/gate/e2e`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';

/**
 * Harness — los tipos de `harness.ts` (Zod + `z.infer`).
 */

export type Pagina = {
  goto(url: string, o?: { waitUntil?: string }): Promise<unknown>;
  evaluate<T, A>(fn: (a: A) => T, arg: A): Promise<T>;
  on(evento: string, fn: (m: { type(): string; text(): string }) => void): void;
};

/**
 * ¿El evento de consola es un error?
 *
 * Playwright entrega `ConsoleMessage` (`type()`, `text()`), pero según la
 * versión del driver el evento puede llegar en crudo (`method`, `params`).
 * Se mira por duck typing: si trae `type()` y dice `error`, es un error.
 */
export function esErrorDeConsola(ev: unknown): boolean {
  if (typeof ev !== 'object' || ev === null) return false;
  const tipo = Reflect.get(ev, 'type');
  if (typeof tipo !== 'function') return false;
  const valor: unknown = Reflect.apply(tipo, ev, []);
  return valor === 'error';
}

/** El texto del evento de consola (vacío si el driver no lo trae). */
export function textoDeConsola(ev: unknown): string {
  if (typeof ev !== 'object' || ev === null) return '';
  const texto = Reflect.get(ev, 'text');
  if (typeof texto !== 'function') return '';
  const valor: unknown = Reflect.apply(texto, ev, []);
  return typeof valor === 'string' ? valor : '';
}

/**
 * MiniMax — los tipos de `minimax.ts` (Zod + `z.infer`).
 */

/** El `dev-token.json` del dev (la app lo trae como `dev-token.example.json`). */
export const DevTokenSchema = z.object({
  minimax: z.object({
    apiKey: z.string().min(10),
    model: z.string().default('MiniMax-M3'),
    baseUrl: z.string().url().default('https://api.minimax.io/v1'),
  }),
}).passthrough();
export type DevToken = z.infer<typeof DevTokenSchema>;

/** Las credenciales de MiniMax (la parte de `dev-token.json` que usa el gate). */
export type CredencialesMiniMax = DevToken['minimax'];

/** Un bloque de contenido de la API de MiniMax (texto, imagen o audio). */
export type Bloque = { type?: string; text?: string; mimeType?: string; data?: string; content?: unknown[]; input?: unknown };

/** Un mensaje de la conversación que se manda a la API. */
export const MensajeApiSchema = z.object({
  role: z.string().optional(),
  content: z.unknown().optional(),
}).passthrough();
export type MensajeApi = z.infer<typeof MensajeApiSchema>;

/** Lo que Stagehand pasa al generador (`generate({ messages, responseFormat, … })`). */
export const ParamsGeneradorSchema = z.object({
  systemPrompt: z.string().optional(),
  messages: z.array(MensajeApiSchema).optional(),
  responseFormat: z.object({ schema: z.unknown().optional() }).passthrough().optional(),
  temperature: z.number().optional(),
}).passthrough();
export type ParamsGenerador = z.infer<typeof ParamsGeneradorSchema>;

/**
 * Servidor — los tipos de `servidor.ts` (Zod + `z.infer`).
 */

export type Servidor = { base: string; apagar: () => Promise<void> };

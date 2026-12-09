import type { APP_TAGS, VIEW_TAGS } from "./kit-tags.ts";

export type Estado = { theme?: unknown; palette?: unknown };

export type AppTag = (typeof APP_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];

export type Vista = keyof typeof VIEW_TAGS;

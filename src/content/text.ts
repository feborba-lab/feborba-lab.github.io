import type { Lang } from './i18n.ts';

/** A text in both languages, for demo content that lives next to its code. */
export type Bi = Record<Lang, string>;
export const bi = (en: string, pt: string): Bi => ({ en, pt });

/**
 * Prices per million tokens, Claude API, as of December 2026.
 * Haiku 5.5 has a second, higher card for prompts over 100K tokens; nothing
 * on this site comes near that, so only the first card is listed.
 */
export interface Price { model: string; label: string; input: number; output: number; cacheRead: number; cacheWrite5m: number }

export const prices: Price[] = [
  { model: 'claude-sonnet-5-5', label: 'Sonnet 5.5', input: 2, output: 10, cacheRead: 0.1, cacheWrite5m: 2.5 },
  { model: 'claude-haiku-5-5', label: 'Haiku 5.5', input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite5m: 0.125 },
];

export interface Usage { input: number; output: number; cacheRead: number; cacheWrite: number }

export const costOf = (u: Usage, p: Price): number =>
  (u.input * p.input + u.output * p.output + u.cacheRead * p.cacheRead + u.cacheWrite * p.cacheWrite5m) / 1_000_000;

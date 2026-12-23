import { lerFase } from '../core/level.ts';
import type { Fase, FaseJSON } from '../core/types.ts';

const arquivos = import.meta.glob<FaseJSON>('./*.json', { eager: true, import: 'default' });

/** `VITE_ATE=5` monta uma página de teste só com os primeiros andares. */
const ate = Number((import.meta as { env?: Record<string, string> }).env?.VITE_ATE ?? Infinity);

export const FASES: Fase[] = Object.values(arquivos)
  .sort((a, b) => a.id - b.id)
  .slice(0, ate)
  .map(lerFase);

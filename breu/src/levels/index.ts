import { lerFase } from '../core/level.ts';
import type { Fase, FaseJSON } from '../core/types.ts';

const arquivos = import.meta.glob<FaseJSON>('./*.json', { eager: true, import: 'default' });

export const FASES: Fase[] = Object.values(arquivos)
  .sort((a, b) => a.id - b.id)
  .map(lerFase);

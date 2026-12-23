import type { Estilo } from './base.ts';
import { nanquim } from './nanquim.ts';
import { papel } from './papel.ts';
import { tinta } from './tinta.ts';

export const ESTILOS: Record<Estilo['id'], Estilo> = { tinta, papel, nanquim };

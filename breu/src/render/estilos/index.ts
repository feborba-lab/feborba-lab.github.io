import type { Estilo } from './base.ts';
import { bordado } from './bordado.ts';
import { nanquim } from './nanquim.ts';
import { papel } from './papel.ts';
import { tinta } from './tinta.ts';
import { tinta2 } from './tinta2.ts';
import { vitral } from './vitral.ts';

export const ESTILOS: Record<Estilo['id'], Estilo> = { tinta, tinta2, bordado, vitral, papel, nanquim };

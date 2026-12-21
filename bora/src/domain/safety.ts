// Regras de segurança. O Bora não cria déficit de calorias para quem não deve.
import type { Perfil } from './types.ts';

export interface Seguranca {
  /** true = sem meta de calorias; o app só registra o que a pessoa come. */
  semCalorias: boolean;
  motivos: string[];
}

type Entrada = Pick<Perfil, 'idade' | 'condicoes'>;

/** Avisos de saúde ligados aos hábitos. Não mudam as calorias: não há fórmula confiável para isso. */
export function avisosHabitos(h: Perfil['habitos']): string[] {
  const a: string[] = [];
  if (h.alcool === 'frequente') {
    a.push('Você bebe com frequência. O álcool tem calorias (7 kcal por grama), atrapalha a recuperação do treino e o sono. Vale conversar com um médico sobre isso.');
  } else if (h.alcool === 'social') {
    a.push('Anote as bebidas no Bora: o álcool tem calorias e costuma passar despercebido.');
  }
  if (h.fuma) {
    a.push('Quem fuma costuma ficar sem fôlego mais cedo. Comece o treino mais leve, aumente aos poucos e pare se faltar ar. Um médico pode ajudar a parar de fumar.');
  }
  return a;
}

export function avaliarSeguranca(p: Entrada): Seguranca {
  const motivos: string[] = [];
  if (p.idade < 18) motivos.push('Você tem menos de 18 anos: o corpo ainda está em crescimento.');
  if (p.condicoes.gestante) motivos.push('Na gestação a alimentação precisa de acompanhamento de profissional.');
  if (p.condicoes.lactante) motivos.push('Na amamentação as necessidades mudam e pedem acompanhamento de profissional.');
  if (p.condicoes.transtornoAlimentar) motivos.push('Contar calorias pode atrapalhar quem já teve transtorno alimentar.');
  if (p.condicoes.doencaDieta) motivos.push('Uma doença que afeta a dieta pede orientação de médico ou nutricionista.');
  return { semCalorias: motivos.length > 0, motivos };
}

export const AVISO_PROFISSIONAL =
  'O Bora não substitui médico, nutricionista ou educador físico. Em caso de dúvida sobre sua saúde, procure um profissional.';

export const AVISO_PARE_TREINO =
  'Sentiu dor no peito, tontura ou dor forte? Pare o treino agora e procure atendimento médico.';

export const ORIENTACAO_SEM_CALORIAS =
  'No modo sem calorias o Bora mostra o que você comeu, sem metas nem números. Converse com um nutricionista ou médico para montar o plano certo para você.';

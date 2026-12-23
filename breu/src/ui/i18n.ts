import type { Texto } from '../core/types.ts';

export type Idioma = 'pt' | 'en';

const TEXTOS = {
  jogar: { pt: 'Descer', en: 'Descend' },
  continuar: { pt: 'Continuar', en: 'Continue' },
  andares: { pt: 'Andares', en: 'Floors' },
  andar: { pt: 'Andar', en: 'Floor' },
  opcoes: { pt: 'Opções', en: 'Options' },
  voltar: { pt: 'Voltar', en: 'Back' },
  pausa: { pt: 'Pausa', en: 'Pause' },
  desfazer: { pt: 'Desfazer', en: 'Undo' },
  reiniciar: { pt: 'Reiniciar', en: 'Restart' },
  dica: { pt: 'Dica', en: 'Hint' },
  poder: { pt: 'Poder', en: 'Power' },
  esperar: { pt: 'Esperar um turno', en: 'Wait a turn' },
  historia: { pt: 'Ver a história', en: 'Watch the story' },
  fosforo: { pt: 'Fósforo', en: 'Match' },
  objetivo: { pt: 'Leve a Nina até a escada ⓘ', en: 'Take Nina to the stairs ⓘ' },
  objetivoVaga: { pt: 'Leve a Nina e a Vaga até a escada ⓘ', en: 'Take Nina and Vaga to the stairs ⓘ' },
  entendi: { pt: 'Entendi', en: 'Got it' },
  comoJogar: { pt: 'Objetivo: chegar à escada', en: 'Goal: reach the stairs' },
  rotuloEsperar: { pt: 'Esperar', en: 'Wait' },
  nina: { pt: 'Mexer a Nina', en: 'Move Nina' },
  luzinha: { pt: 'Mexer a Vaga', en: 'Move Vaga' },
  outraDica: { pt: 'Mais uma dica', en: 'Another hint' },
  fechar: { pt: 'Fechar', en: 'Close' },
  som: { pt: 'Som', en: 'Sound' },
  vibracao: { pt: 'Vibração', en: 'Vibration' },
  movimento: { pt: 'Reduzir movimento', en: 'Reduce motion' },
  idioma: { pt: 'Idioma: português', en: 'Language: English' },
  sim: { pt: 'ligado', en: 'on' },
  nao: { pt: 'desligado', en: 'off' },
  zerar: { pt: 'Começar do zero', en: 'Start over' },
  zerarAviso: { pt: 'Apaga as salas vencidas e as cenas vistas neste aparelho.', en: 'Erases the rooms you beat and the scenes you watched on this device.' },
  zerarSim: { pt: 'Apagar e recomeçar', en: 'Erase and restart' },
  fim: { pt: 'Fim', en: 'The end' },
  reverFim: { pt: 'Rever o fim', en: 'Watch the ending' },
  fimSub: { pt: 'Obrigado por descer até lá embaixo com ela.', en: 'Thank you for going all the way down with her.' },
  creditos: { pt: 'Desenhos, sons e música deste jogo são feitos em código.', en: 'The drawings, sounds and music in this game are made in code.' },
  fechado: { pt: 'ainda fechado', en: 'still closed' },
  sala: { pt: 'Sala. Deslize para andar, toque para mandar a Vaga, segure para esperar.', en: 'Room. Swipe to walk, tap to send Vaga, hold to wait.' },
} satisfies Record<string, Texto>;

export type Chave = keyof typeof TEXTOS;

let idioma: Idioma = 'pt';
export function definirIdioma(i: Idioma): void {
  idioma = i;
  document.documentElement.lang = i === 'pt' ? 'pt-BR' : 'en';
}
export const t = (k: Chave): string => TEXTOS[k][idioma];
export const tx = (x: Texto): string => x[idioma];

/** Uma frase por ato, no primeiro andar dele. */
export const HISTORIA: Record<number, Texto> = {
  1: { pt: 'Lá embaixo estava escuro. Segurei a barra da capa.', en: 'It was dark down there. I held on to the hem of my cape.' },
  21: { pt: 'Havia raízes. Cheiravam a terra molhada, como a nossa horta.', en: 'There were roots. They smelled of wet soil, like our garden.' },
  41: { pt: 'O mar estava em cima de mim. Eu ouvia as conchas.', en: 'The sea was above me. I could hear the shells.' },
  61: { pt: 'Pela primeira vez, andei sem ela.', en: 'For the first time, I walked without her.' },
  81: { pt: 'Ela voltou menor. Fingi que não vi.', en: 'She came back smaller. I pretended not to see.' },
};

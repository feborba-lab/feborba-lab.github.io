/** Aviso mostrado uma vez nas primeiras salas; tocar no objetivo mostra de novo. */
export const AVISOS: Record<number, { pt: string[]; en: string[] }> = {
  1: {
    pt: ['Arraste o dedo para a Nina andar.', 'A luz cria o chão. Toque na Nina para chamar a Vaga, a sua luz.'],
    en: ['Swipe to make Nina walk.', 'Light makes the floor. Tap Nina to call Vaga, your light.'],
  },
  2: {
    pt: ['Toque no botão VAGA e depois num anel para mandá-la até lá.', 'No escuro o chão é outro: às vezes aparece uma ponte.'],
    en: ['Tap the VAGA button, then a ring to send her there.', 'In the dark the floor is different: a bridge may appear.'],
  },
  3: {
    pt: ['O sapo persegue você no escuro.', 'Na luz ele vira pedra, e pedra se empurra: ande contra ela.'],
    en: ['The toad chases you in the dark.', 'In light it turns to stone, and stone can be pushed: walk into it.'],
  },
  4: {
    pt: ['A caixa não anda? Tire a luz do chão embaixo dela.', 'Errou? DESFAZER volta uma jogada. REINICIAR recomeça a sala.'],
    en: ['The box will not move? Take the light from the floor under it.', 'Made a mistake? UNDO takes back one move. RESTART starts over.'],
  },
  5: {
    pt: ['A laje abre a porta enquanto tiver peso em cima.', 'Siga o risco no chão para ver o que ela abre.'],
    en: ['The slab opens the door while something weighs on it.', 'Follow the groove to see what it opens.'],
  },
  7: {
    pt: ['O Olho só enxerga o que está iluminado, em linha reta.', 'O tracejado vermelho mostra por onde ele olha. Não deixe a luz ali com você.'],
    en: ['The Eye only sees what is lit, in straight lines.', 'The red dashes show where it looks. Do not be lit there.'],
  },
  9: {
    pt: ['O gato corre atrás da Vaga.', 'A seta vermelha mostra o próximo passo dele.'],
    en: ['The cat chases Vaga.', 'The red arrow shows its next step.'],
  },
  17: {
    pt: ['O touro abaixa a cabeça quando vê a Nina iluminada.', 'No turno seguinte ele corre até bater, mesmo que a luz mude. ESPERAR passa um turno.'],
    en: ['The ox lowers its head when it sees Nina lit.', 'Next turn it runs until it hits something, even if the light changes. WAIT passes a turn.'],
  },
  29: {
    pt: ['A semente só cresce no escuro, e a luz seca a planta.', 'Crescida, fecha o caminho ou faz ponte.'],
    en: ['The seed only grows in the dark, and light withers the plant.', 'Grown, it blocks a path or bridges a gap.'],
  },
  41: {
    pt: ['O espelho dobra a luz. Empurre-o para mandar o facho aonde quiser.'],
    en: ['A mirror bends light. Push it to send the beam where you need.'],
  },
  45: {
    pt: ['A alavanca sobe e desce a água.', 'No poço cheio não se anda, mas uma caixa boia.'],
    en: ['The lever raises and lowers the water.', 'You cannot walk in a full pool, but a box floats.'],
  },
  61: {
    pt: ['A Vaga não está aqui. No escuro também se anda.'],
    en: ['Vaga is not here. You can walk in the dark too.'],
  },
  63: {
    pt: ['Risque um fósforo: ele ilumina ao seu redor por três jogadas.', 'São poucos.'],
    en: ['Strike a match: it lights around you for three moves.', 'There are only a few.'],
  },
  68: {
    pt: ['Esbarre no sino para tocar.', 'Por um tempo, o que anda no escuro vai até o som.'],
    en: ['Bump into the bell to ring it.', 'For a while, whatever walks in the dark goes to the sound.'],
  },
  82: {
    pt: ['A Vaga pode entrar no lampião. Empurre o lampião e ela vai junto.'],
    en: ['Vaga can get inside a lamp. Push the lamp and she goes with it.'],
  },
};

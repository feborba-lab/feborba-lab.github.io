"""Fonte legível das salas do Ato 1: `python3 scripts/fases-ato1.py` grava os JSON.

Cada sala é desenhada à mão. Na grade, um caractere comum vale para as duas
versões; as letras abaixo descrevem casas que mudam com a luz:
  L = chão só na luz      B = chão só no breu
  W = parede na luz, chão no breu      P = parede na luz, placa 'a' no breu
"""
import json, pathlib

DUPLAS = {'L': ('.', '_'), 'B': ('_', '.'), 'W': ('#', '.'), 'P': ('#', 'a')}
DESTINO = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'levels'


def T(pt, en):
    return {'pt': pt, 'en': en}


def fase(n, nome, ideia, principal, grade, nina, dicas, vaga='junto', **extra):
    luz = [''.join(DUPLAS.get(c, (c, c))[0] for c in linha) for linha in grade]
    breu = [''.join(DUPLAS.get(c, (c, c))[1] for c in linha) for linha in grade]
    dados = {'id': n, 'nome': nome, 'ideia': ideia, 'principal': principal,
             'luz': luz, 'breu': breu, 'nina': nina, 'vaga': vaga, **extra, 'dicas': dicas}
    (DESTINO / f'{n:03}.json').write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n')


fase(1, T('Soleira', 'Threshold'),
     T('A luz presa lá no fundo é o único chão do caminho: chame-a.', 'The light held far away is the only floor: call it.'),
     ['vaga'], ['##>##',
                '#...#',
                '##.##',
                '##L##',
                '##L##',
                '#...#'], [2, 5],
     [T('Falta chão no meio. Quem pode levar luz até lá?', 'The middle has no floor. Who can bring light there?'),
      T('Toque em Vaga, ou em Nina, para chamá-la.', 'Tap Vaga, or Nina, to call her.'),
      T('Chame Vaga e suba até a escada.', 'Call Vaga and walk up to the stairs.')],
     vaga=[2, 1])

fase(2, T('Vá na frente', 'Go ahead'),
     T('Vaga passa por onde Nina não passa, e leva o chão consigo.', 'Vaga goes where Nina cannot, and takes the floor with her.'),
     ['vaga'], ['#>###',
                '#._##',
                '#L_##',
                '#L_##',
                '#L_##',
                '#.###'], [1, 5],
     [T('Toque numa casa na mesma linha ou coluna de Vaga. Ela voa sobre o vão.', 'Tap a tile in line with Vaga. She flies over the gap.'),
      T('Traga a luz para perto de Nina, pelo poço ao lado.', 'Bring the light down the shaft, close to Nina.'),
      T('Mande Vaga descer, suba até ficar ao lado dela e chame.', 'Send Vaga down, step up beside her and call.')],
     vaga=[2, 1])

fase(3, T('O que o escuro guarda', 'What the dark keeps'),
     T('Você vai achar que falta uma ponte; ela está lá, mas só quando Vaga não olha.', 'A bridge seems missing; it is there, only when Vaga is not looking.'),
     ['vaga'], ['##>##',
                '#...#',
                '##B##',
                '##B##',
                '#...#',
                '#...#'], [2, 4],
     [T('O contorno fraco no vão mostra o que existe no escuro.', 'The faint outline in the gap shows what exists in the dark.'),
      T('Enquanto Vaga está com você, o vão fica aceso.', 'While Vaga is with you, the gap stays lit.'),
      T('Mande Vaga para um canto de baixo e atravesse sem ela.', 'Send Vaga to a lower corner and cross without her.')])

fase(4, T('Parede de dia', 'Day wall'),
     T('A parede só existe enquanto é vista: recue a luz e ela nunca esteve ali.', 'The wall only exists while seen: pull the light back and it was never there.'),
     ['vaga', 'duplas'], ['##>##',
                          '#...#',
                          '##L##',
                          '##L##',
                          '##W##',
                          '##..#',
                          '##..#',
                          '##.##'], [2, 6],
     [T('A parede some quando a luz não chega nela.', 'The wall vanishes when light cannot reach it.'),
      T('Primeiro afaste Vaga para trás; depois a coluna fica livre para ela voar.', 'First move Vaga back; then the column is free for her to fly.'),
      T('Mande Vaga para a casa de baixo e, de lá, até o alto.', 'Send Vaga to the bottom tile, then from there to the top.')])

fase(6, T('Teimosa', 'Stubborn'),
     T('A caixa que não dá para empurrar cai sozinha quando você tira o chão de baixo dela.', 'The box you cannot push falls by itself once you take the floor from under it.'),
     ['vaga'], ['##>##',
                         '##L##',
                         '#..._'], [1, 2],
     [T('Empurrar não adianta. Olhe o contorno embaixo da caixa.', 'Pushing will not work. Look at the outline under the box.'),
      T('No escuro, ali não há chão.', 'In the dark there is no floor there.'),
      T('Mande Vaga para o vão da direita, longe da caixa.', 'Send Vaga over the gap on the right, far from the box.')],
     caixas=[[2, 1]])

fase(7, T('Duas metades', 'Two halves'),
     T('Leve a luz para chegar à caixa, mas mande-a de volta antes de empurrar: a caixa só enche o mundo em que cai.', 'Bring the light to reach the box, but send it back before pushing: a box only fills the world it falls into.'),
     ['caixa', 'vaga'], ['##>##',
                         '##B##',
                         '##_##',
                         '##B##',
                         '##.##',
                         '#...#',
                         '##L##',
                         '##.##'], [2, 7],
     [T('A caixa preenche só o mundo em que ela caiu.', 'The box only fills the world it fell into.'),
      T('A luz leva você até a caixa; depois ela atrapalha.', 'The light gets you to the box; then it is in the way.'),
      T('Depois de atravessar a primeira ponte, mande Vaga de volta ao começo.', 'After the first bridge, send Vaga back to the start.')],
     caixas=[[2, 4]])

fase(8, T('Claraboia', 'Skylight'),
     T('Quando a luz vai embora, o caminho inteiro se desenha.', 'When the light leaves, the whole path draws itself.'),
     ['vaga'], ['#####',
                '#BBB#',
                '#B_B#',
                '#B>B#',
                '#.###',
                '#.###',
                '#.###',
                '#.###'], [1, 4],
     [T('Olhe os contornos: há um desenho no chão.', 'Look at the outlines: there is a drawing.'),
      T('Vaga precisa ficar longe de todo o desenho.', 'Vaga must stay away from the whole drawing.'),
      T('Mande Vaga para o fim do corredor de baixo.', 'Send Vaga to the end of the lower corridor.')],
     respiro=True)

fase(9, T('O peso já estava lá', 'The weight was already there'),
     T('A sua própria luz mantém a porta fechada: atrás da parede já há um peso sobre a placa.', 'Your own light keeps the door shut: behind the wall a weight already sits on the plate.'),
     ['placa', 'vaga'], ['##>##',
                         '##A##',
                         '##.##',
                         '#P.##',
                         '##.##',
                         '##.##'], [2, 4],
     [T('Há uma caixa dentro daquela parede.', 'There is a box inside that wall.'),
      T('A parede só existe iluminada. O que há embaixo dela no escuro?', 'The wall only exists when lit. What lies under it in the dark?'),
      T('Mande Vaga para baixo, longe da parede, e passe pela porta.', 'Send Vaga down, away from the wall, and go through the door.')],
     caixas=[[1, 3]])

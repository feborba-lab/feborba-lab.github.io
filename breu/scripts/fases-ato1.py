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


def D(a, b, c):
    return [T(*a), T(*b), T(*c)]


if __name__ == '__main__':
    fase(1, T('Soleira', 'Threshold'),
         T('A luz presa lá no fundo é o único chão do caminho: chame-a.', 'The light held far away is the only floor: call it.'),
         ['vaga'], ['##>##', '#...#', '##.##', '##L##', '##L##', '#...#'], [2, 5],
         D(('Falta chão no meio. Quem pode levar luz até lá?', 'The middle has no floor. Who can bring light there?'),
           ('Toque em Vaga, ou em Nina, para chamá-la.', 'Tap Vaga, or Nina, to call her.'),
           ('Chame Vaga e suba até a escada.', 'Call Vaga and walk up to the stairs.')), vaga=[2, 1])

    fase(2, T('Olhos no corredor', 'Eyes in the hall'),
         T('O vulto que assusta no escuro vira pedra na luz; e a pedra tapa o buraco.', 'The shape that scares in the dark turns to stone in light, and stone fills the hole.'),
         ['caixa'], ['##>##', '##_##', '##.##', '##.##', '##.##', '##.##'], [2, 5],
         D(('Chegue perto. A luz muda o que ele é.', 'Get closer. Light changes what it is.'),
           ('Pedra se empurra.', 'Stone can be pushed.'),
           ('Suba empurrando a pedra até o buraco.', 'Walk up, pushing the stone into the hole.')), quietos=[[2, 2]])

    fase(3, T('O que o escuro guarda', 'What the dark keeps'),
         T('Você vai achar que falta uma ponte; ela está lá, mas só quando Vaga não olha.', 'A bridge seems missing; it is there, only when Vaga is not looking.'),
         ['vaga'], ['##>##', '#...#', '##B##', '##B##', '#...#', '#...#'], [2, 4],
         D(('O contorno fraco no vão mostra o que existe no escuro.', 'The faint outline shows what exists in the dark.'),
           ('Enquanto Vaga está com você, o vão fica aceso.', 'While Vaga is with you, the gap stays lit.'),
           ('Mande Vaga para um canto de baixo e atravesse sem ela.', 'Send Vaga to a lower corner and cross without her.')))

    fase(4, T('Não olhe', 'Do not look'),
         T('O Olho só enxerga o que você ilumina: atravesse a linha dele no escuro.', 'The Eye only sees what you light: cross its line in the dark.'),
         ['vaga'], ['##>##', '##.##', '.....', '##.##', '##.##'], [2, 4],
         D(('Quando ele abre?', 'When does it open?'),
           ('No escuro ele dorme.', 'It sleeps in the dark.'),
           ('Mande Vaga para o alto, longe do Olho, e suba.', 'Send Vaga up, away from the Eye, and walk.')), olhos=[[0, 2]])

    fase(5, T('Teimosa', 'Stubborn'),
         T('A caixa que não dá para empurrar cai sozinha quando você tira o chão de baixo dela.', 'The box you cannot push falls once you take the floor from under it.'),
         ['vaga'], ['##>##', '##L##', '#..._'], [1, 2],
         D(('Empurrar não adianta. Olhe o contorno embaixo da caixa.', 'Pushing will not work. Look under the box.'),
           ('No escuro, ali não há chão.', 'In the dark there is no floor there.'),
           ('Mande Vaga para o vão da direita.', 'Send Vaga over the gap on the right.')), caixas=[[2, 1]])

    fase(6, T('Asas', 'Wings'),
         T('A mariposa barra a escada, mas vai para onde a luz for.', 'The moth bars the stairs, but goes where the light goes.'),
         ['vaga'], ['##>##', '##...', '##.##', '##.##'], [2, 3],
         D(('Ela gosta de alguma coisa.', 'It likes something.'),
           ('Leve a luz para o lado, e ela vai atrás.', 'Move the light aside and it follows.'),
           ('Suba um passo e mande Vaga para onde a mariposa possa ir.', 'Step up and send Vaga where the moth can go.')), mariposas=[[2, 1]])

    fase(7, T('Anteparo', 'Screen'),
         T('A luz que você precisa acorda o Olho; só uma caixa no caminho dele deixa as duas coisas.', 'The light you need wakes the Eye; only a box in its way allows both.'),
         ['caixa'], ['##>##', '##L##', '....#', '#..##', '#..##'], [2, 4],
         D(('Ele só vê em linha reta.', 'It only sees in straight lines.'),
           ('A caixa não precisa ir a buraco nenhum.', 'The box does not belong in any hole.'),
           ('Empurre a caixa para cima, entre o Olho e você.', 'Push the box up, between the Eye and you.')), olhos=[[0, 2]], caixas=[[1, 3]], lampioes=[{'em': [0, 1], 'raio': 1}])

    fase(8, T('Asa e olho', 'Wing and eye'),
         T('Sem caixa: a própria mariposa, atraída pela luz, pode cegar o Olho.', 'No box: the moth, lured by light, can blind the Eye.'),
         ['vaga'], ['##>##', '##L##', '.....', '##.##', '##.##'], [2, 4],
         D(('Ela também tapa a vista.', 'It blocks sight too.'),
           ('Onde a mariposa precisa estar?', 'Where does the moth need to be?'),
           ('Atraia a mariposa para junto do Olho e chame Vaga de volta.', 'Lure the moth next to the Eye, then call Vaga back.')), olhos=[[0, 2]], mariposas=[[4, 2]])

    fase(9, T('O peso já estava lá', 'The weight was already there'),
         T('A sua própria luz mantém a porta fechada: atrás da parede já há um peso sobre a placa.', 'Your own light keeps the door shut: behind the wall a weight already sits on the plate.'),
         ['placa', 'vaga'], ['##>##', '##A##', '##.##', '#P.##', '##.##', '##.##'], [2, 4],
         D(('Há uma caixa dentro daquela parede.', 'There is a box inside that wall.'),
           ('A parede só existe iluminada. O que há embaixo dela no escuro?', 'The wall only exists when lit. What lies under it in the dark?'),
           ('Mande Vaga para baixo, longe da parede, e passe pela porta.', 'Send Vaga down, away from the wall, and go through the door.')),
         caixas=[[1, 3]])

    fase(10, T('Sombra da caixa', "The box's shadow"),
         T('A caixa não serve de ponte nem de peso: serve de sombra.', 'The box is not a bridge or a weight: it is a shadow.'),
         ['sombra', 'vaga'], ['###>###', '##...##', '###.###', '###B.##', '#....##', '#.....#'], [3, 5],
         D(('O lampião da parede apaga a ponte. O que faz sombra?', 'The wall lamp erases the bridge. What casts a shadow?'),
           ('Ponha a caixa entre o lampião e a ponte.', 'Put the box between the lamp and the bridge.'),
           ('Empurre a caixa para cima e depois mande Vaga para longe.', 'Push the box up, then send Vaga far away.')),
         caixas=[[4, 4]], lampioes=[{'em': [5, 3], 'raio': 2}])

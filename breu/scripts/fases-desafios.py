"""Desafios (andares 25 a 28): `python3 scripts/fases-desafios.py` grava os JSON.
Salas desenhadas à mão; a posição das peças foi ajustada com scripts/ajustar.ts."""
import json, pathlib

DESTINO = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'levels'


def T(pt, en):
    return {'pt': pt, 'en': en}


def fase(n, nome, ideia, principal, luz, breu, dicas, **extra):
    dados = {'id': n, 'nome': nome, 'ideia': ideia, 'principal': principal, 'luz': luz, 'breu': breu,
             'nina': [2, 5], 'vaga': 'junto', **extra, 'dicas': [T(*d) for d in dicas]}
    (DESTINO / f'{n:03}.json').write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n')


PORTA = ['##>##', '##A##', '#....', '.....', '.....', '.....']


def com(grade, casas):
    g = [list(l) for l in grade]
    for (x, y), c in casas.items():
        g[y][x] = c
    return [''.join(l) for l in g]


g = com(PORTA, {(2, 4): '#', (0, 5): 'a'})
fase(25, T('Curral', 'Corral'),
     T('O touro só para onde há parede: é preciso escolher de onde ele vai ver Nina, sem que o Olho veja junto.',
       'The bull only stops at walls: choose where it sees Nina from, without the Eye seeing too.'),
     ['boi', 'placa', 'vaga'], g, g,
     [('A laje fica num canto. O que leva o touro até lá?', 'The slab is in a corner. What takes the bull there?'),
      ('Ele só enxerga você iluminada, em linha reta.', 'It only sees you lit, in a straight line.'),
      ('Use a parede do meio para mudar de lado sem ser vista.', 'Use the middle wall to switch sides unseen.')],
     bois=[[2, 2]], olhos=[[4, 2]])

g = com(PORTA, {(2, 4): '#', (1, 4): 'a'})
fase(26, T('Duas vezes o mesmo caminho', 'The same path twice'),
     T('Uma investida só não basta: a primeira serve para preparar a segunda.',
       'One charge is not enough: the first only sets up the second.'),
     ['boi', 'placa', 'vaga'], g, g,
     [('Não tente levar o touro direto.', 'Do not try to take the bull straight there.'),
      ('Primeiro ponha-o numa fileira melhor.', 'First put it in a better row.'),
      ('Às vezes vale esperar um turno, ou mandar a Vaga para longe.', 'Sometimes it pays to wait, or to send Vaga away.')],
     bois=[[4, 3]], olhos=[[0, 3]])

luz = com(['##>##', '##.##', '.....', '.....', '.....', '.....'], {(2, 1): '_', (4, 2): '#'})
fase(27, T('Três buracos, duas mãos', 'Three gaps, two hands'),
     T('Há um buraco, um Olho e um vão no escuro, e só uma caixa e um sapo para resolver os três.',
       'A hole, an Eye and a gap in the dark, with only a box and a toad to solve all three.'),
     ['quieto', 'caixa', 'vaga'], luz, com(luz, {(0, 2): '_'}),
     [('Decida primeiro o que vai no buraco da escada.', 'First decide what goes into the hole by the stairs.'),
      ('O sapo anda atrás de você no escuro. Isso pode ser útil.', 'The toad follows you in the dark. That can help.'),
      ('A luz o transforma no que se empurra.', 'Light turns it into something you can push.')],
     quietos=[[0, 5]], olhos=[[4, 3]], caixas=[[1, 5]])

g = com(['##>##', '##A##', '#....', '.....', '.....', '.....'], {(0, 4): 'a'})
fase(28, T('Peso emprestado', 'Borrowed weight'),
     T('A caixa e o gato podem ser anteparo ou peso; a questão é quem fica com cada serviço.',
       'Box and cat can each be screen or weight; the question is who gets which job.'),
     ['caixa', 'placa', 'vaga'], g, g,
     [('O gato vai aonde a Vaga for.', 'The cat goes wherever Vaga goes.'),
      ('Ele também pesa.', 'It weighs something too.'),
      ('Ponha um deles na laje e o outro entre você e o Olho.', 'Put one on the slab and the other between you and the Eye.')],
     mariposas=[[0, 5]], olhos=[[4, 4]], caixas=[[2, 2]])

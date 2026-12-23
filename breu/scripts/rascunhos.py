"""Rascunhos das fases 11 em diante: só lógica, fora do jogo. Grava em rascunhos/."""
import pathlib, runpy

mod = runpy.run_path(str(pathlib.Path(__file__).with_name('fases-ato1.py')), run_name='biblioteca')
fase, T = mod['fase'], mod['T']
fase.__globals__['DESTINO'] = mod['DESTINO'].parent.parent / 'rascunhos'


def dicas(*pt):
    return [T(p, p) for p in pt]


fase(11, T('Onze', 'Eleven'), T('Dois riscos no chão: o inteiro está quebrado, o que some é o que serve.', 'Two strokes: the whole one is broken.'),
     ['vaga', 'duplas'], ['##>##', '#.L.#', '#B#.#', '#B#_#', '#...#'], [2, 4], dicas('rascunho', 'rascunho', 'rascunho'))

fase(13, T('Guardado na parede', 'Kept in the wall'), T('A caixa presa na parede só se move quando ninguém a vê.', 'The walled box moves only unseen.'),
     ['vaga', 'caixa'], ['#######', '#..W_>#', '#._####'], [1, 1], dicas('rascunho', 'rascunho', 'rascunho'), caixas=[[3, 1]])

fase(14, T('Linha reta', 'Straight line'), T('Vaga só voa em linha: é preciso uma escala.', 'She only flies straight: make a stop.'),
     ['vaga'], ['#>###', '#L_.#', '#L#_#', '#.#.#'], [1, 3], dicas('rascunho', 'rascunho', 'rascunho'), vaga=[3, 3])

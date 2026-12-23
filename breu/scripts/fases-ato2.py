"""Gera as primeiras salas do Ato 2. Posições escolhidas com scripts/ajustar.ts (projetos r-*)."""
import runpy, pathlib
b = runpy.run_path(str(pathlib.Path(__file__).with_name('fases-ato1.py')), run_name='biblioteca')
fase, T, D = b['fase'], b['T'], b['D']

if __name__ == '__main__':
    fase(21, T('Cera', 'Wax'),
         T('A boneca segue a Vaga enquanto está acesa, e onde derrete por último vira chão.', 'The doll follows Vaga while lit, and where it melts at last becomes floor.'),
         ['cera'], ['##>##', '#...#', '#___#', '#...#', '#...#'], [2, 4],
         D(('A boneca quer chegar perto da Vaga.', 'The doll wants to get close to Vaga.'), ('Ela aguenta três passos, e derrete.', 'It lasts three steps, then melts.'), ('Faça o terceiro passo ser sobre o vão.', 'Make its third step land on the gap.')),
         ceras=[[2, 3]])

    fase(24, T('Eco', 'Echo'),
         T('A sombra que repete os passos segura a placa enquanto Nina sai.', 'The shadow that repeats her steps holds the plate while Nina leaves.'),
         ['poder', 'placa'], ['##>##', '##A##', '#...#', '#.#.#', '#...#', '#.a.#'], [2, 5],
         D(('O botão solta um eco; deslize para escolher o lado.', 'The button lets out an echo; swipe to pick a side.'), ('O eco anda como você anda, quando consegue.', 'The echo walks as you walk, when it can.'), ('Uma parede para o eco sem parar Nina.', 'A wall can stop the echo without stopping Nina.')),
         breu=['##>##', '##A##', '#...#', '#_#.#', '#...#', '#.a.#'], poder='eco')

    fase(23, T('Fio de luz', 'Thread of light'),
         T('O fio puxa de longe: a caixa pode vir até onde os braços não alcançam.', 'The thread pulls from afar: the box can come where arms cannot take it.'),
         ['poder'], ['##>##', '##A##', '#...#', '#...#', '#..a#', '#...#'], [2, 5],
         D(('O botão lança um fio; deslize para o lado da caixa.', 'The button casts a thread; swipe toward the box.'), ('O fio traz a caixa um passo de cada vez.', 'The thread brings the box one step at a time.'), ('Puxar e empurrar levam a lugares diferentes.', 'Pulling and pushing lead to different places.')),
         breu=['##>##', '##A##', '#...#', '#___#', '#..a#', '#...#'], caixas=[[1, 2]], poder='fio')

    fase(22, T('Chão que cede', 'Failing floor'),
         T('Cada tábua rachada aguenta uma passada: o caminho é também o que se gasta.', 'Each cracked board bears one step: the path is also what you use up.'),
         ['placa'], ['##>##', '#.A.#', '#rrr#', '#r.r#', '#r.r#', '#a..#'], [2, 5],
         D(('O chão rachado some depois que você sai dele.', 'Cracked floor is gone once you step off.'), ('A caixa precisa chegar à placa.', 'The box must reach the plate.'), ('Planeje a volta antes de ir.', 'Plan the way back before you go.')),
         caixas=[[2, 3]])

    print('salas 21 a 24 geradas')

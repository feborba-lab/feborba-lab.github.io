"""Gera as salas 11 a 20. Posições escolhidas com scripts/ajustar.ts (ver scripts/projetos/)."""
import runpy, pathlib
b = runpy.run_path(str(pathlib.Path(__file__).with_name('fases-ato1.py')), run_name='biblioteca')
fase, T, D = b['fase'], b['T'], b['D']

if __name__ == '__main__':
    fase(11, T('Lamparina', 'Little lamp'),
         T('Uma luz voa, a outra se empurra; só as duas juntas passam pelo Olho.', 'One light flies, the other is pushed; only both get past the Eye.'),
         ['caixa'], ['##>##', '##.##', '#...#', '#.._#', '#...#', '##.##'], [2, 5],
         D(('A lamparina anda se você empurrar.', 'The lamp moves if you push it.'), ('Um dos vãos só existe na luz.', 'One gap only exists in light.'), ('Decida o que deve ficar aceso antes de chegar ao Olho.', 'Decide what should stay lit before you reach the Eye.')),
         breu=['##>##', '##.##', '#...#', '#...#', '#...#', '##.##'], lanternas=[[2, 3]], olhos=[[1, 4]])

    fase(12, T('Pavio curto', 'Short wick'),
         T('Menos luz abre mais caminho, e deixa o Olho dormir.', 'Less light opens more of the way, and lets the Eye sleep.'),
         ['poder'], ['##>##', '#####', '##.##', '#...#', '#...#'], [2, 4],
         D(('Há um botão novo: a chama.', 'There is a new button: the flame.'), ('Com o pavio curto, a Vaga ilumina um passo só.', 'With a short wick Vaga lights one step only.'), ('Estacione a Vaga onde ela acende o chão e mais nada.', 'Park Vaga where she lights the floor and nothing else.')),
         breu=['##>##', '##.##', '##_##', '#...#', '#...#'], olhos=[[1, 3]], poder='pavio')

    fase(13, T('Trocar de lugar', 'Trading places'),
         T('Trocar leva Nina até a Vaga e a Vaga até onde Nina estava; por isso importa onde se começa.', 'Trading takes Nina to Vaga and Vaga to where Nina was, so where you start matters.'),
         ['poder'], ['##>##', '#...#', '#___#', '#...#', '#___#', '#...#'], [2, 5],
         D(('O botão troca as duas de lugar.', 'The button swaps you both.'), ('São dois vãos: serão duas trocas.', 'Two gaps: two swaps.'), ('Antes de trocar, pense onde a Vaga vai ficar depois.', 'Before swapping, think about where Vaga will end up.')),
         olhos=[[1, 1]], caixas=[[2, 3]], poder='troca')

    fase(14, T('A alavanca', 'The lever'),
         T('Há coisas que se usam esbarrando, e uma cortina que barra a luz sem barrar gente.', 'Some things work by bumping them, and a curtain stops light but not people.'),
         ['alavanca'], ['##>##', '##A##', '#...#', '#.c.#', '#...#', '##.##'], [2, 5],
         D(('Ande contra a alavanca.', 'Walk into the lever.'), ('O Olho vê longe, mas não através do pano.', 'The Eye sees far, but not through cloth.'), ('Use a cortina como esconderijo.', 'Use the curtain as cover.')),
         alavancas=[{'em': [1, 2], 'porta': 'a'}], olhos=[[3, 4]])

    fase(15, T('O andar de cima', 'The floor above'),
         T('O que cai em cima aparece embaixo, onde faz falta.', 'What falls upstairs shows up below, where it is needed.'),
         ['caixa'], ['#####', '#._.#', '#...#', '#...#', '#####', '##>##', '##_##', '#...#', '#...#', '#####'], [1, 3],
         D(('Há uma escada em espiral ligando os dois andares.', 'A spiral stair joins the two floors.'), ('Para onde vai o que cai?', 'Where do falling things go?'), ('Empurre a caixa para o buraco de cima e desça atrás.', 'Push the box into the hole upstairs and follow it down.')),
         andares=2, passagens=[[[3, 3], [1, 8]]], caixas=[[2, 2]])

    fase(16, T('Sozinha', 'Alone'),
         T('Sem a Vaga, resta empurrar a luz que houver.', 'Without Vaga, all that is left is pushing whatever light there is.'),
         ['caixa'], ['##>##', '##_##', '#...#', '#._.#', '#...#', '#...#', '##.##'], [2, 6],
         D(('Ela não está aqui.', 'She is not here.'), ('A lamparina é a sua luz agora.', 'The lamp is your light now.'), ('Há chão onde a lamparina não olha.', 'There is floor where the lamp is not looking.')),
         vaga='nenhuma', breu=['##>##', '##.##', '#._.#', '#...#', '#...#', '#...#', '##.##'], lanternas=[[2, 4]])

    fase(17, T('O sino', 'The bell'),
         T('Quem guarda a porta também pode ser o peso dela: é preciso levá-lo até a placa.', 'What guards the door can also be its weight: you have to bring it onto the plate.'),
         ['boi', 'placa'], ['#>###', '#A###', '#...#', '#a..#', '#...#'], [2, 4],
         D(('A porta abre enquanto algo pesado estiver na placa.', 'The door stays open while something heavy sits on the plate.'), ('Ele só enxerga o que está aceso, e a lamparina se empurra.', 'It only sees what is lit, and the lamp can be pushed.'), ('Ele corre até bater: escolha de onde ele vai ver Nina.', 'It runs until it hits something: choose where it sees you from.')),
         vaga='nenhuma', bois=[[2, 2]], lanternas=[[2, 3]])

    fase(18, T('Cantiga', 'Lullaby'),
         T('Cantando, os vultos dão um passo para onde se pede, até para dentro do vão.', 'When you sing, the shapes step where asked, even into the gap.'),
         ['poder'], ['##>##', '##_##', '#._.#', '#...#', '##.##'], [2, 4],
         D(('O botão canta; deslize para escolher o lado.', 'The button sings; swipe to choose the side.'), ('Todos andam juntos, até os de pedra.', 'They all move together, even the stone ones.'), ('São dois buracos para dois vultos.', 'Two holes for two shapes.')),
         vaga='nenhuma', quietos=[[1, 3], [3, 3]], lampioes=[{'em': [2, 3], 'raio': 6}], poder='cantiga')

    fase(19, T('Onde ela ficou', 'Where she stayed'),
         T('Voltar um andar: ela esperava lá em cima.', 'Go back up a floor: she was waiting there.'),
         ['vaga'], ['#####', '#...#', '#._.#', '#...#', '#####', '##>##', '##_##', '#...#', '#...#', '#####'], [2, 8],
         D(('Suba pela espiral.', 'Take the spiral up.'), ('Ela ainda obedece ao toque.', 'She still answers to your tap.'), ('Traga a Vaga e desça com ela: a escada só leva as duas.', 'Fetch Vaga and go down together: the stairs take only both.')),
         vaga=[3, 1], breu=['#####', '#...#', '#...#', '#...#', '#####', '##>##', '##.##', '#...#', '#...#', '#####'],
         andares=2, passagens=[[[3, 8], [3, 3]]], olhos=[[3, 2]], lanternas=[[2, 7]])

    fase(20, T('O boi do farol', 'The lighthouse ox'),
         T('O guardião só investe no que vê aceso; quem manda na luz manda nele, até ele virar o peso da porta.', 'The keeper only charges what it sees lit; whoever rules the light rules it, until it becomes the weight on the door.'),
         ['boi', 'placa', 'vaga'], ['##>##', '##A##', '#.p.#', '#...#', '#a..#', '#...#', '##.##'], [2, 6],
         D(('Só a corrida dele quebra o pilar, e a porta pede peso na placa.', 'Only its charge breaks the pillar, and the door wants weight on the plate.'), ('No escuro ele não vê Nina. Mande a Vaga embora para pensar.', 'In the dark it cannot see Nina. Send Vaga away to think.'), ('Escolha de onde ele vai ver Nina: é para lá que ele corre.', 'Choose where it will see her from: that is where it runs.')),
         breu=['##>##', '##A##', '#.p.#', '#...#', '#a_.#', '#...#', '##.##'], bois=[[2, 3]])

    print('salas 11 a 20 geradas')

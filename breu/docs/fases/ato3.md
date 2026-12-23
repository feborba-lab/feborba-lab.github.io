# Ato 3: Mar de Cabeça para Baixo (salas 41 a 60)

| Sala | Nome | Ideia | Passos | Becos |
|---:|---|---|---:|---:|
| 41 | O espelho do corredor | O espelho leva o farol até o vão onde a Vaga não chega. | 11 | 10 |
| 42 | O gato no colo | O gato abafa a Vaga, mas não tem como deitar em cima do farol. | 10 | 153 |
| 43 | O sapo na laje | O facho é uma cerca de luz: mudando a cerca, o sapo anda até onde pesa. | 14 | 88 |
| 44 | A alga debaixo da cama | A alga faz a ponte no escuro enquanto o farol segura a porta aberta. | 7 | 0 |
| 45 | A caixa no tanque | A caixa que não sai do lugar vira chão quando boia. | 4 | 0 |
| 46 | Voltar para buscar | A mesma caixa é chão com a água alta e peso com a água baixa. | 11 | 38 |
| 47 | O olho no fundo | A maré leva o Olho para o fundo, e o caminho dele vira passagem. | 11 | 0 |
| 48 | Luz no teto do quarto | Uma sala quieta em que o farol dá a volta pelo espelho. | 8 | 145 |
| 49 | Atrás da caixa | A caixa esconde você do Olho até boiar; boiando, é chão e não esconde mais. | 13 | 0 |
| 50 | Metade acordada | O chão certo é metade da luz e metade do breu, e o gato decide onde fica a divisa. | 8 | 10 |
| 51 | Cada coisa no seu lugar | Só boia o que foi posto no poço enquanto ainda estava seco, e na casa certa. | 18 | 1571 |
| 52 | O boi na enchente | O boi corre para a luz sem saber que a maré tirou o chão. | 17 | 14 |
| 53 | A pedra que afundou | Pedra não boia: a maré é o único jeito de tirar o sapo do caminho. | 20 | 688 |
| 54 | Fechar os olhos dele | A caixa posta na frente do farol põe o Olho na sombra. | 10 | 119 |
| 55 | O recado pelo espelho | A Vaga segura um lado e a luz que Nina precisa dá a volta por dois espelhos. | 11 | 190 |
| 56 | Os dois sapos | Um farol só e dois espelhos: um sapo de cada vez vira pedra. | 20 | 97 |
| 57 | Ela ficou lá longe | Com a Vaga longe, o farol decide quando o sapo anda e quando pesa. | 18 | 97 |
| 58 | Uma luva na água | A Vaga fraca não acorda o Olho: diminuir o pavio é o que deixa passar. | 9 | 0 |
| 59 | Luzinha cansada | A água, o farol e a Vaga precisam agir cada um numa hora. | 10 | 0 |
| 60 | O farol no fundo do mar | A maré tem de subir e descer enquanto o farol segura o que a Vaga não segura. | 18 | 12 |

## Avisos de tela (peça nova)

Os de 41 e 45 já existem em `src/ui/avisos.ts`; o de 41 ganha uma linha sobre o farol, e o 58 precisa ser acrescentado.

| Sala | pt | en |
|---:|---|---|
| 41 | O farol na parede lança um facho. Empurre o espelho para dobrar a luz. | The lamp in the wall casts a beam. Push the mirror to bend the light. |
| 45 | A alavanca sobe e desce a água. No poço cheio não se anda, mas uma caixa boia. | The lever raises and lowers the water. You cannot walk in a full pool, but a box floats. |
| 58 | PAVIO diminui a luz da Vaga. Toque de novo para ela voltar. | WICK makes Vaga shine less. Tap again to bring her back. |

## Projeto

A maré é apresentada na 45 e o espelho na 41, como pedido. A Vaga enfraquece na 58 (baixar o pavio é obrigatório); na 59 o botão de pavio aparece, mas a solução não precisa dele. Projetos de ajuste em `scripts/projetos/a3-*.ts`.

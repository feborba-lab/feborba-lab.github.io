# Guia para construir as fases

Cada ato tem 20 salas. **A luz decide o que existe**: cada sala tem uma camada `luz` e uma `breu`; a casa mostra uma ou outra conforme está iluminada. O dono pediu para refazer a jogabilidade desde o início, com liberdade total: mais alternativas, sacadas mais espertas, e que dê para entender como cada coisa funciona.

## O que ler antes
`src/core/types.ts` (formato), `src/core/step.ts` e `src/core/world.ts` (regras exatas: **o código manda**), `src/solver/solve.ts`, `scripts/testar.ts`, `scripts/ajustar.ts`, `scripts/projetos/comum.ts`, um ou dois projetos e algumas salas em `src/levels/`.

## Peças
| Peça | Campo | Como funciona |
|---|---|---|
| Vaga | `vaga` | Luz de raio 2 que se manda em linha reta. `junto`, um ponto, ou `nenhuma`. Se está na sala, a escada `>` só vale com ela junto. |
| Caixa | `caixas` | Empurra-se. Cai no vão `_` e o tapa. |
| Laje e porta | `a` `b` / `A` `B` | A porta fica aberta enquanto todas as lajes da letra têm peso. |
| Alavanca | `alavancas` | Esbarrar liga e desliga a porta `a`, `b` ou a `mare`. |
| Sapo (Quieto) | `quietos` | No breu persegue Nina (ou o sino); na luz vira pedra, que se empurra. |
| Olho | `olhos` | Parado. Aceso, mata quem estiver em linha reta sem nada no meio. |
| Gato | `mariposas` | Anda um passo por turno atrás da Vaga; pousado nela, abafa a luz. |
| Boi | `bois` | Vê Nina **iluminada** em linha, abaixa a cabeça; no turno seguinte investe até bater. Quebra pilar `p`, empurra o que acerta, cai no vão. |
| Cera | `ceras` | Só iluminada, anda atrás da Vaga; após três passos vira chão. |
| Lampião fixo / solto | `lampioes` / `lanternas` | Luz própria. O solto se empurra. **A Vaga pode entrar no solto**: ilumina um passo a mais e vai junto quando ele é empurrado. |
| Espelho e facho | `espelhos` / `fachos` | O facho sai de um farol na parede; espelhos empurráveis o dobram. |
| Planta | `plantas` | Semente. Dois turnos no breu e cresce: vira parede no chão, ponte no vão `_`. A luz seca. Não cresce ocupada. |
| Poço e maré | `poco` + alavanca `mare` | Seco: chão comum. Cheio: vão; uma caixa ali boia e vira passagem, e volta a ser caixa quando baixa. |
| Sino | `sinos` | Esbarrar: por três turnos os sapos no breu vão até o sino. |
| Fósforo | `poder: "fosforo"`, `palitos: n` | Riscar ilumina ao redor de Nina por três turnos. Serve muito a salas sem Vaga. |
| Poderes | `poder` | `pavio`, `troca`, `giz`, `fio`, `cantiga`, `eco`, `sombra`. |
| Terrenos | | `#` parede, `.` chão, `_` vão, `>` escada, `r` rachado (cai depois de pisado), `c` cortina (passa gente, não luz), `s`/`z` espinhos em turnos alternados, `p` pilar. |
| Dois andares | `andares: 2` | A metade de cima é o andar de cima; o que cai nele aparece embaixo. |

Sala de no máximo 7×10; prefira até 5 de largura e 8 de altura (celular).

## Regras inegociáveis
1. Toda sala passa em `node scripts/testar.ts N` com `ok`: há solução e, desligando cada item de `principal`, fica impossível. `respiro: true` isenta, no máximo 2 por ato.
2. **Duas salas não podem ter a mesma ideia.** Nada de layout reciclado, espelhado ou gerado ao acaso. A sala e a ideia são suas; `ajustar.ts` só decide onde cada peça fica melhor.
3. A ideia de cada sala é uma **descoberta** ("a pedra é o peso", "o que me persegue apaga o olho"), não um percurso mais longo.
4. Poucas peças, solução curta e surpreendente. Nada de sala grande com muitos passos.
5. Peça nova aparece numa sala pequena, sem perigo de travar (sem becos, se der), que só se resolve usando-a. A seguinte já exige uma sacada com ela.
6. Menos de 100 mil estados explorados por sala (os testes rodam todas).
7. Nada deve cair antes da primeira jogada.

## Curva
Dentro do ato: 3 ou 4 salas de apresentação, depois sobe; a cada 5 ou 6 uma sala de fôlego; a 19 difícil; a 20 é o clímax, com o que o ato ensinou.

## Texto
`nome` (pt e en): curto, concreto, humano, como capítulo de memória de criança ("A rede do vizinho", "Joelho ruim"). Nada de trocadilho, frase de efeito ou "X e Y". `dicas`: três, da mais vaga à quase solução, em frases simples. Sem travessões. `ideia`: uma frase para o projetista.

## Entrega
Salas em `src/levels/NNN.json` (id = número) e uma tabela curta em `docs/fases/atoN.md` (sala, nome, ideia, passos, becos). Não edite outros arquivos (exceto seus projetos em `scripts/projetos/`, com prefixo `aN-`), não faça commit, não instale nada. Não rode `npm test` nem o e2e: outros agentes estão escrevendo salas ao mesmo tempo. A máquina tem 4 núcleos e é compartilhada: rode um `ajustar` por vez, com `TEMPO=90` e `SALTO` quando o espaço for grande.

Se não conseguir uma sala com a ideia planejada, troque a ideia; não entregue sala que não passa. Entregue todas as 20.

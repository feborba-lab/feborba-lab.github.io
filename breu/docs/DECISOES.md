# Decisões tomadas sem o dono (todas reversíveis)

## Respostas do dono (23/12/2026)
- Clima: delicado e triste.
- Dificuldade: cresce aos poucos (3 primeiras ensinam).
- Ponto de partida visual: A · Tinta.
- Liberado: página privada de teste, críticos em quantidade, instalar pacotes gratuitos de desenvolvimento dentro de `breu/`.

## Escolhas minhas
| Decisão | Por quê | Como desfazer |
|---|---|---|
| Salas do Ato 1 ficam menores que a grade máxima | "difícil = poucas peças, solução curta" | editar `scripts/fases-ato1.py` |
| As salas novas são escritas em `scripts/fases-ato1.py`, que gera os JSON | desenho legível numa grade só | editar os JSON direto e apagar o script |
| Fase 6 nova: a caixa cai quando o chão escurece | a antiga não tinha descoberta | voltar no git |
| Página de teste mostra só os andares conferidos (`VITE_ATE`) | não testar sala quebrada | gerar sem a variável |
| Fase 2 fica fácil (o crítico achou repetida) | as 3 primeiras ensinam, como você escolheu; numa sala só de ponte de luz, "chamar e andar" sempre resolve | redesenhar ou cortar a 2 |
| Três visuais da fase 1: A refinado, Bordado (pano costurado pela mãe) e Vitral | o Bordado combina com o clima delicado e triste; o Vitral é o oposto | estilos antigos continuam no código |
| Vaga 35% maior em todos os estilos | o crítico de arte achou pequena | `render/actors.ts` |
| Solucionador aponta peças sem função (aviso, não reprova) | enxugar salas | — |

## Rascunhos (crítico, 23/12)\n11 boa (fácil); 13 e 14 óbvias: falta um custo para a luz. Refazer antes de entrarem no jogo. A 15 (três caixas) saiu: duas não faziam nada. 12, 17 e 20 pedem regras que o núcleo ainda não tem (Vaga que hesita, terceira placa, farol que pisca).\n\n## Deixadas para o dono
(ver `BOM_DIA.md`)

## Segunda rodada: inimigos e brincadeiras com a tela
| Decisão | Por quê | Como desfazer |
|---|---|---|
| Dez salas novas, com criatura desde a fase 2 | pedido do dono | as anteriores estão em `rascunhos/ato1-anterior/` |
| Criaturas originais (Quieto, Olho, Mariposa) | referências servem só de princípio | — |
| A tabela das 100 fases ainda não distribui as criaturas novas da 11 em diante | falta o seu aval do bestiário | replanejar `FASES.md` |

## Terceira rodada (20 perguntas, noite longa)
| Decisão | Por quê | Como desfazer |
|---|---|---|
| Ajuste de posição das peças com `scripts/ajustar.ts` | a sala e a ideia são desenhadas à mão; a bancada só testa onde cada peça fica e descarta atalhos. Não é geração aleatória | posições ficam fixas nos JSON |
| Tirei o número que cai | o dono não gostou | está no histórico do git |
| Boi só vê o que está aceso | no chefe a Vaga não servia para nada | `src/core/step.ts`, `andarBois` |
| Perda da Vaga no meio do Ato 1 (16–19) | pedido do dono: ficar sem ela e voltar para buscar | `vaga` nas fases 16–18 |
| Visual único: tinta refinada | preferência do dono | `?estilo=` continua funcionando |
| Sem texto de história novo | regra de uma frase por ato; a perda é contada por animação | — |

## Textos e cenas (pedido do dono)
- **Nomes nos botões, objetivo na tela e avisos curtos nas primeiras salas.** Substitui a regra "sem texto explicando mecânica", a pedido do dono e do primeiro testador. O aviso aparece uma vez; tocar no objetivo reabre.
- **Cenas curtas** (`src/ui/cenas.ts`, roteiro em `docs/NARRATIVA.md`): andares 1, 3, 9, 19, 20 e 24; a do 16 já acontecia no próprio tabuleiro. Tocam uma vez e um toque pula. Frases nas cenas 1, 19 e 24 substituem o limite de "uma frase por ato".
- **Final aprovado** (Nina apaga a Vaga e anoitece): entra quando a fase 100 existir.
- **Voz da narração** (pedido do dono): Nina lembrando, anos depois; frases curtas e concretas, sem frases de efeito. Referência de tom, não de conteúdo: Ghibli, Kaguya, Túmulo dos Vagalumes.
- **O dono pediu para ir até o fim do jogo** sem parar nos pontos de aprovação por ato.

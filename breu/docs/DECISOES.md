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

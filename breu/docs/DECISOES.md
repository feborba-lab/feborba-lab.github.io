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
| Solucionador aponta peças sem função (aviso, não reprova) | enxugar salas | — |

## Deixadas para o dono
(ver `BOM_DIA.md`)

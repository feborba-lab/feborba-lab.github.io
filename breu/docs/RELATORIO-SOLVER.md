# Relatório do solucionador

Gerado por `npm run solve`. "Becos": posições vivas de onde não dá mais para vencer (o jogador precisa desfazer).

| Fase | Nome | Passos mínimos | Estados | Becos | Ações mortais | Sem isto é impossível | Situação |
|---:|---|---:|---:|---:|---:|---|---|
| 1 | Soleira | 6 | 90 | 0 | 17 | vaga | ok |
| 2 | Vá na frente | 6 | 51 | 0 | 31 | vaga | ok |
| 3 | O que o escuro guarda | 6 | 129 | 0 | 20 | vaga | ok |
| 4 | Parede de dia | 8 | 113 | 0 | 34 | vaga, duplas | ok |
| 5 | Meio a meio | 13 | 216 | 0 | 13 | duplas, vaga | ok |
| 6 | Teimosa | 4 | 38 | 0 | 0 | vaga | ok |
| 7 | Duas metades | 8 | 193 | 66 | 90 | caixa, vaga | ok |
| 8 | Claraboia | 3 | 104 | 0 | 113 | respiro | ok |
| 9 | O peso já estava lá | 5 | 35 | 0 | 0 | placa, vaga | ok |
| 10 | Sombra da caixa | 8 | 337 | 0 | 17 | sombra, vaga | ok |

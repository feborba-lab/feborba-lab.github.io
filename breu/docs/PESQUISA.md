# Pesquisa (feita por subagentes, só leitura)

Nenhum código externo foi copiado e nada novo foi instalado por causa dela. Se algum dia copiarmos código, o crédito entra aqui e no jogo.

## Visual
| Achado | Fonte | Licença | Uso no BREU |
|---|---|---|---|
| Ruído pré-assado em textura | github.com/tuxalin/procedural-tileable-shaders | MIT | **Feito**, escrito do zero em `render/veil.ts` |
| Renderizar menos pixels | MDN, WebGL best practices; guias do PixiJS | ideia; PixiJS é MIT | **Feito**: véu em no máximo 1,5x |
| Distorção de domínio em camadas | iquilezles.org/articles/warp | trechos MIT | já há um nível; segundo nível só se a escolha visual pedir |
| SDF 2D para silhuetas | iquilezles.org/articles/distfunctions2d | trechos MIT | possível no acabamento |
| Polígono de visibilidade | redblobgames.com/articles/visibility | código Apache 2.0 | não usar para regra: a luz do jogo é por casa |

Não há medição em Android real. Medir antes de afirmar 60 fps.

## Design de puzzle (só ideias; fontes com direitos reservados)
1. Uma fase, uma interação, desenhada de trás para frente. Teste: a descoberta cabe numa frase com "mas" ou "só se". (gamedeveloper.com, A Monster's Expedition; gamefile.news, Spooky Express)
2. A surpresa é consequência de regra já conhecida. Teste: nenhuma regra nova na própria fase do "aha". (gamedeveloper.com, Stephen's Sausage Roll)
3. O caminho óbvio falha de um jeito que ensina. Teste: o primeiro plano do crítico não pode resolver. (notes.hamatti.org)
4. Menor montagem possível. Teste: tire cada peça; se a solução não muda, ela sai. (auroriax.com/puzzle-explorable; mcvuk.com, Baba Is You)
5. Tamanho e passos medem mal a dificuldade; peças entrelaçadas medem melhor. (Jarušek e Pelánek, fi.muni.cz)

Regra do dono: difícil = poucas peças, solução curta e surpreendente. Nunca sala grande com muitos passos.

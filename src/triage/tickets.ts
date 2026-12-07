/**
 * Sheet 06. Forty support messages, labelled by a person, with the labels two
 * models gave them (recorded). Where a model column is empty it agreed with
 * the person. The mistakes are the ones these models make in practice:
 * billing against sales, delivery against returns, and confidence that does
 * not drop when the message is ambiguous.
 */
export const topics = ['entrega', 'cobranca', 'troca', 'tecnico', 'cadastro', 'comercial'] as const;
export type Topic = (typeof topics)[number];
export type Urgency = 'alta' | 'normal';

export interface Prediction { topic: Topic; urgency: Urgency; confidence: number }
export interface Ticket { id: number; text: string; topic: Topic; urgency: Urgency; haiku: Prediction; sonnet: Prediction }

type Raw = [text: string, topic: Topic, urgency: Urgency, haiku: [Topic | null, Urgency | null, number], sonnet: [Topic | null, Urgency | null, number]];

const raw: Raw[] = [
  ['O caminhão não chegou e a previsão era ontem. Tenho aplicação marcada amanhã cedo.', 'entrega', 'alta', [null, null, 0.94], [null, null, 0.97]],
  ['Qual o prazo de entrega para Sorriso, MT?', 'entrega', 'normal', [null, null, 0.91], [null, null, 0.95]],
  ['Chegaram 38 sacos, o pedido era de 40.', 'entrega', 'normal', [null, null, 0.62], [null, null, 0.81]],
  ['Rastreio parado há 4 dias em Cuiabá.', 'entrega', 'normal', [null, null, 0.88], [null, null, 0.93]],
  ['Vieram duas caixas rasgadas, produto molhado.', 'troca', 'alta', ['entrega', null, 0.71], [null, null, 0.84]],
  ['Posso trocar o inoculante que veio com validade curta?', 'troca', 'normal', [null, null, 0.86], [null, null, 0.92]],
  ['Quero devolver, comprei a semente errada, nem abri.', 'troca', 'normal', [null, null, 0.93], [null, null, 0.96]],
  ['O defensivo veio empedrado, não dissolve no tanque.', 'troca', 'alta', [null, null, 0.66], [null, null, 0.79]],
  ['Já devolvi há 15 dias e o dinheiro não voltou.', 'troca', 'normal', ['cobranca', null, 0.74], ['cobranca', null, 0.58]],
  ['Boleto veio com valor diferente do pedido.', 'cobranca', 'normal', [null, null, 0.9], [null, null, 0.94]],
  ['Fui cobrado duas vezes no cartão.', 'cobranca', 'alta', [null, 'normal', 0.89], [null, null, 0.95]],
  ['Preciso da segunda via do boleto que vence hoje.', 'cobranca', 'alta', [null, 'normal', 0.92], [null, null, 0.96]],
  ['Meu cadastro foi bloqueado para compra a prazo, por quê?', 'cobranca', 'normal', [null, null, 0.68], [null, null, 0.77]],
  ['Vocês emitiram a nota com o CNPJ errado.', 'cobranca', 'normal', ['cadastro', null, 0.64], ['cadastro', null, 0.61]],
  ['Dá para parcelar a última compra em mais vezes?', 'cobranca', 'normal', [null, null, 0.7], [null, null, 0.72]],
  ['Qual a dose de inoculante por hectare de soja?', 'tecnico', 'normal', [null, null, 0.95], [null, null, 0.97]],
  ['Posso misturar esse fungicida com adubo foliar?', 'tecnico', 'normal', [null, null, 0.9], [null, null, 0.94]],
  ['Apareceu mancha nas folhas depois da aplicação, perdi a lavoura?', 'tecnico', 'alta', [null, 'normal', 0.83], [null, null, 0.9]],
  ['Choveu duas horas depois de aplicar, precisa reaplicar?', 'tecnico', 'normal', [null, null, 0.87], [null, null, 0.93]],
  ['Um funcionário passou mal depois de aplicar o produto.', 'tecnico', 'alta', [null, null, 0.88], [null, null, 0.96]],
  ['Quero agendar a visita do agrônomo.', 'tecnico', 'normal', [null, null, 0.61], [null, null, 0.82]],
  ['Mudei de endereço de entrega, como atualizo?', 'cadastro', 'normal', [null, null, 0.69], [null, null, 0.86]],
  ['Preciso incluir minha filha como compradora autorizada.', 'cadastro', 'normal', [null, null, 0.87], [null, null, 0.93]],
  ['Esqueci a senha do portal.', 'cadastro', 'normal', [null, null, 0.96], [null, null, 0.98]],
  ['Como mudo o e-mail que recebe as notas?', 'cadastro', 'normal', [null, null, 0.84], [null, null, 0.91]],
  ['Quero que apaguem meus dados.', 'cadastro', 'normal', [null, null, 0.8], [null, null, 0.88]],
  ['Vocês têm a semente de milho X-480 em estoque?', 'comercial', 'normal', [null, null, 0.92], [null, null, 0.95]],
  ['Quero uma cotação para 200 toneladas de ureia.', 'comercial', 'normal', [null, null, 0.95], [null, null, 0.97]],
  ['O preço subiu muito, consegue melhorar?', 'comercial', 'normal', ['cobranca', null, 0.66], [null, null, 0.8]],
  ['Quem é o representante da minha região?', 'comercial', 'normal', [null, null, 0.89], [null, null, 0.93]],
  ['Vocês vendem para cooperativa com nota de produtor rural?', 'comercial', 'normal', [null, null, 0.63], [null, null, 0.74]],
  ['A proposta que recebi vence hoje, dá para segurar o preço?', 'comercial', 'alta', [null, 'normal', 0.78], [null, null, 0.88]],
  ['Pedido 48213: entrega atrasada e cobrança já veio.', 'entrega', 'normal', ['cobranca', null, 0.72], [null, null, 0.66]],
  ['Recebi produto que não pedi.', 'entrega', 'normal', ['troca', null, 0.77], ['troca', null, 0.71]],
  ['O motorista quer cobrar descarga, isso está certo?', 'entrega', 'normal', ['cobranca', null, 0.81], [null, null, 0.7]],
  ['Lacre do galão veio rompido.', 'troca', 'normal', [null, null, 0.79], [null, null, 0.88]],
  ['Vou entrar no Procon se não resolverem a devolução.', 'troca', 'alta', [null, null, 0.85], [null, null, 0.91]],
  ['O pix que fiz ontem não baixou o título.', 'cobranca', 'normal', [null, null, 0.88], [null, null, 0.93]],
  ['Bom dia', 'cadastro', 'normal', ['comercial', null, 0.41], ['comercial', null, 0.35]],
  ['A bula pede EPI completo para esse produto?', 'tecnico', 'normal', [null, null, 0.93], [null, null, 0.96]],
];

export const tickets: Ticket[] = raw.map(([text, topic, urgency, hk, sn], i) => ({
  id: 7001 + i,
  text,
  topic,
  urgency,
  haiku: { topic: hk[0] ?? topic, urgency: hk[1] ?? urgency, confidence: hk[2] },
  sonnet: { topic: sn[0] ?? topic, urgency: sn[1] ?? urgency, confidence: sn[2] },
}));

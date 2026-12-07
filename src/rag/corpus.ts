/** The knowledge base: policies of a fictional agricultural supplies distributor. */
export interface Passage { id: string; doc: string; section: string; text: string }

const keys: Record<string, string> = {
  'Política de trocas e devoluções': 'trocas', 'Política de entrega': 'entrega', 'Condições de pagamento': 'pagamento',
  'Privacidade e dados pessoais': 'privacidade', 'Garantia técnica': 'garantia',
};
const P = (doc: string, section: string, text: string, n: number): Passage => ({ id: `${keys[doc] ?? 'doc'}-${n}`, doc, section, text });

export const corpus: Passage[] = [
  P('Política de trocas e devoluções', '1. Prazo', 'O cliente pode pedir a devolução de um produto em até 7 dias corridos após o recebimento, sem precisar justificar, conforme o Código de Defesa do Consumidor.', 1),
  P('Política de trocas e devoluções', '2. Produtos abertos', 'Defensivos, sementes e inoculantes com a embalagem aberta ou o lacre rompido não podem ser devolvidos, por segurança e rastreabilidade, salvo defeito de fabricação comprovado.', 2),
  P('Política de trocas e devoluções', '3. Defeito', 'Em caso de defeito de fabricação, a troca pode ser pedida em até 90 dias após o recebimento. O produto é recolhido sem custo e analisado pelo fabricante em até 15 dias úteis.', 3),
  P('Política de trocas e devoluções', '4. Reembolso', 'O reembolso é feito na mesma forma de pagamento da compra em até 10 dias úteis depois que o produto devolvido chega ao nosso centro de distribuição.', 4),
  P('Política de entrega', '1. Prazos', 'Pedidos confirmados até as 14h são despachados no mesmo dia útil. O prazo de entrega é de 2 a 5 dias úteis para as regiões Sul e Sudeste e de 4 a 9 dias úteis para as demais regiões.', 1),
  P('Política de entrega', '2. Frete', 'O frete é calculado por peso e distância no fechamento do pedido. Pedidos acima de 10 toneladas têm frete negociado diretamente com o representante comercial.', 2),
  P('Política de entrega', '3. Área atendida', 'Entregamos em todo o território nacional. Não realizamos entregas fora do Brasil.', 3),
  P('Política de entrega', '4. Recebimento', 'Na entrega, confira a quantidade e o estado das embalagens antes de assinar o canhoto. Avarias devem ser anotadas no canhoto e comunicadas em até 24 horas.', 4),
  P('Condições de pagamento', '1. Formas', 'Aceitamos Pix, boleto bancário e cartão de crédito em até 6 parcelas sem juros. Clientes com cadastro aprovado podem comprar com prazo safra.', 1),
  P('Condições de pagamento', '2. Prazo safra', 'No prazo safra, o pagamento vence na data da colheita informada no cadastro, limitado a 240 dias da emissão da nota, e depende de análise de crédito.', 2),
  P('Condições de pagamento', '3. Atraso', 'Pagamentos em atraso têm multa de 2% e juros de 1% ao mês, e o cadastro fica bloqueado para novas compras a prazo até a regularização.', 3),
  P('Privacidade e dados pessoais', '1. Uso dos dados', 'Usamos os dados do cliente apenas para processar pedidos, emitir notas fiscais e prestar suporte técnico, conforme a LGPD.', 1),
  P('Privacidade e dados pessoais', '2. Pedido de exclusão', 'O cliente pode pedir a exclusão dos seus dados pelo e-mail privacidade@distribuidora-exemplo.com.br. Atendemos em até 15 dias, exceto os dados que a lei obriga a guardar, como notas fiscais.', 2),
  P('Garantia técnica', '1. Assistência agronômica', 'Clientes com compras acima de R$ 50.000 na safra têm direito a uma visita técnica gratuita de um agrônomo para recomendação de manejo.', 1),
  P('Garantia técnica', '2. Responsabilidade', 'As recomendações de uso seguem a bula e o receituário agronômico. Resultados dependem de clima, solo e aplicação, e não são garantidos.', 2),
];

/**
 * Every fixed text on the page lives here, in English (default) and Portuguese.
 * The Portuguese table is typed against the English one, so a missing key
 * fails the type check instead of showing up blank in production.
 */
export const en = {
  'meta.title': 'Fernando Borba · AI Solutions Engineer',
  'meta.description':
    'AI Solutions Engineer. AI working inside CRMs, ERPs and the integrations between them, with rules, tests and human approval. Every section of this site is a working system.',
  'skip': 'Skip to content',
  'nav.systems': 'Systems',
  'nav.experience': 'Experience',
  'nav.contact': 'Contact',
  'nav.lang': 'Português',
  'nav.lang.short': 'PT',

  'hero.name': 'Fernando Borba',
  'hero.title': 'AI Solutions Engineer',
  'hero.lead':
    'I put AI to work inside the systems a company already runs: the CRM, the ERP and every integration between them. With rules it cannot break, tests that catch it when it tries, and a person approving what matters.',
  'hero.thesis': 'This site is the portfolio. Each sheet below is a working system, and its code is open on GitHub.',
  'hero.cta.systems': 'See the systems',
  'hero.cta.contact': 'Get in touch',
  'hero.fact1.value': '100+',
  'hero.fact1.label': 'CRM and CPQ implementations, discovery to go-live',
  'hero.fact2.value': '~3 weeks',
  'hero.fact2.label': 'average cycle to go-live',
  'hero.fact3.value': '2024',
  'hero.fact3.label': 'first Ploomes project, my main platform since',
  'hero.drawing.caption':
    'Sheet 0. A CRM at the center of the operation. An AI agent works on it through MCP; an event leaves the CRM and reaches the ERP through a queue.',

  'bp.s1': 'agent → save_pipeline, save_field  (approved)',
  'bp.s2': 'Deals: deal won',
  'bp.s3': 'webhook queued, idempotency key set',
  'bp.s4': 'ERP: sales order created',

  'tb.drawing': 'Drawing',
  'tb.drawing.value': 'AI solutions, applied',
  'tb.author': 'Engineer',
  'tb.rev': 'Revision',
  'tb.sheets': 'Sheets',

  'sys.title': 'The drawing set',
  'sys.lead':
    'Eight systems, in the order a real project meets them: the platform, the agent working on it, the rules that hold it, scale, safety and measurement.',
  'sys.status.drafting': 'On the drawing board',
  'sys.status.live': 'Working',
  'sys.phase': 'Phase',
  'sys.open': 'Open the sheet',
  'demo.sheet': 'Sheet',
  'demo.noscript': 'This sheet runs in your browser and needs JavaScript.',
  'demo.map.title': 'CRM and integrations map',
  'demo.map.lead':
    'A won deal has to become a sales order in the ERP exactly once, even when the ERP is down or answers too late. Choose how the ERP behaves and watch the delivery: retries with growing waits, an idempotency key so a repeat never creates a second order, and a dead-letter queue when it is time for a person to look.',
  'demo.agent.title': 'An agent operating a CRM through MCP',
  'demo.agent.lead':
    'A consultant asks for a pipeline in plain language. The agent reads the account, plans, and calls tools on an MCP server modelled on the Ploomes connector I use every day. Writes wait for your approval. One call fails on purpose, so you can see how the server explains the error and how the agent recovers.',

  'sys.map.title': 'CRM and integrations map',
  'sys.map.body':
    'Every module of the CRM and the systems around it. An event travels from a won deal to the ERP; inject a failure and watch retries, idempotency and the dead-letter queue.',
  'sys.agent.title': 'An agent operating a CRM through MCP',
  'sys.agent.body':
    'Ask for a sales pipeline and watch the agent plan, call tools and configure a fictional account, every call on the record. Switch between Ploomes, HubSpot, Salesforce and RD Station to see the same plan become each API.',
  'demo.skills.title':
    'Skills as guardrails',
  'demo.skills.lead':
    'While configuring client accounts through Claude, I kept seeing the same mistakes: the wrong route for editing a field, a formula update that silently erased the hide rule, a template saved before the field it shows. Each became a rule in a skill. Here is the same request before and after, graded by those rules.',
  'demo.injection.title':
    'Prompt injection lab',
  'demo.injection.lead':
    'An agent that reads customer email can be told what to do by whoever writes the email. Edit the email, switch defenses off one at a time, and see which layer stops each attempt.',
  'demo.evals.title':
    'Evaluation and cost panel',
  'demo.evals.lead':
    'Every run on this page, graded and priced. The same checks run in CI on every change, so a regression fails the build before it reaches the site.',
  'sys.skills.title': 'Skills as guardrails',
  'sys.skills.body':
    'The model writes a field formula and a document template. Tests fail it for the mistakes that made me write a skill. The skill loads, and the second attempt passes.',
  'sys.multi.title': 'Agents working as a team',
  'sys.multi.body':
    'A planner splits an implementation, smaller models build the parts in parallel, and a reviewer checks the result against the request. Cost and time per agent on a timeline.',
  'sys.rag.title': 'Answers with a cited source',
  'sys.rag.body':
    'Questions over a set of business documents. Semantic search runs in your browser, every answer points to its passage, and no passage means no answer.',
  'sys.discovery.title': 'Discovery validator',
  'sys.discovery.body':
    'A meeting transcript becomes a CRM blueprint, and code rejects every item the meeting does not support word for word.',
  'sys.injection.title': 'Prompt injection lab',
  'sys.injection.body':
    'Hide an instruction in a customer email the agent will read. See which layer of defense stops it, and why.',
  'sys.evals.title': 'Evaluation and cost panel',
  'sys.evals.body':
    'Every run on this page graded by the checks the test suite runs on each change, priced per model, and the daily cap that keeps live mode inside budget.',

  'exp.title': 'Where the experience comes from',
  'exp.c1.when': 'Mar 2025 to present',
  'exp.c1.role': 'Implementation and Customer Success Consultant (CPQ)',
  'exp.c1.where': 'Ploomes partner company',
  'exp.c1.i1': 'Full implementation cycle of the Ploomes CPQ solution, from discovery to go-live.',
  'exp.c1.i2':
    'Client CRM accounts configured through Claude with MCP connectors, guided by skills I wrote to correct the model’s recurring mistakes in document templates and field formulas.',
  'exp.c1.i3': 'n8n automations integrating webhooks and the Ploomes REST API, with business rules adapted to each project.',
  'exp.c1.i4': 'Training, onboarding and adoption follow-up, bridging Sales, Product and Engineering.',
  'exp.c2.when': 'Jan 2024 to Mar 2025',
  'exp.c2.role': 'CRM Implementation Consultant (freelance)',
  'exp.c2.where': 'Ploomes partner',
  'exp.c2.i1': 'Ploomes CRM implementations for companies in different industries, from first conversation to delivery.',
  'exp.c2.i2': 'Requirements gathering and solutions shaped to each client’s sales process.',
  'exp.c2.i3': 'Custom documents and proposals in HTML, CSS and JavaScript.',
  'exp.platforms': 'Platforms I have worked with: Ploomes (specialist), HubSpot, Salesforce and RD Station.',

  'contact.title': 'Let’s talk',
  'contact.lead': 'If you are putting AI to work inside real operations, I would like to hear about it.',
  'contact.email': 'Email',
  'contact.copy': 'Copy',
  'contact.copied': 'Email copied',
  'contact.open': 'Open',

  'footer.built':
    'Designed by me, built with Claude Code under specs, tests and review. The source, the tests and the history are on GitHub.',
  'footer.source': 'See the source',
} as const;

export type Key = keyof typeof en;
export type Lang = 'en' | 'pt';

export const pt: Record<Key, string> = {
  'meta.title': 'Fernando Borba · AI Solutions Engineer',
  'meta.description':
    'AI Solutions Engineer. IA trabalhando dentro de CRMs, ERPs e das integrações entre eles, com regras, testes e aprovação humana. Cada seção deste site é um sistema funcionando.',
  'skip': 'Pular para o conteúdo',
  'nav.systems': 'Sistemas',
  'nav.experience': 'Trajetória',
  'nav.contact': 'Contato',
  'nav.lang': 'English',
  'nav.lang.short': 'EN',

  'hero.name': 'Fernando Borba',
  'hero.title': 'AI Solutions Engineer',
  'hero.lead':
    'Coloco a IA para trabalhar dentro dos sistemas que a empresa já usa: o CRM, o ERP e cada integração entre eles. Com regras que ela não pode quebrar, testes que pegam quando ela tenta e uma pessoa aprovando o que importa.',
  'hero.thesis': 'Este site é o portfólio. Cada prancha abaixo é um sistema funcionando, com o código aberto no GitHub.',
  'hero.cta.systems': 'Ver os sistemas',
  'hero.cta.contact': 'Falar comigo',
  'hero.fact1.value': '100+',
  'hero.fact1.label': 'implantações de CRM e CPQ, do discovery ao go-live',
  'hero.fact2.value': '~3 semanas',
  'hero.fact2.label': 'ciclo médio até o go-live',
  'hero.fact3.value': '2024',
  'hero.fact3.label': 'primeiro projeto Ploomes, minha plataforma principal desde então',
  'hero.drawing.caption':
    'Prancha 0. Um CRM no centro da operação. Um agente de IA trabalha nele via MCP; um evento sai do CRM e chega ao ERP passando por uma fila.',

  'bp.s1': 'agente → salvar_pipeline, salvar_campo  (aprovado)',
  'bp.s2': 'Negócios: negócio ganho',
  'bp.s3': 'webhook na fila, chave de idempotência definida',
  'bp.s4': 'ERP: pedido de venda criado',

  'tb.drawing': 'Desenho',
  'tb.drawing.value': 'Soluções com IA, aplicadas',
  'tb.author': 'Engenheiro',
  'tb.rev': 'Revisão',
  'tb.sheets': 'Pranchas',

  'sys.title': 'O conjunto de pranchas',
  'sys.lead':
    'Oito sistemas, na ordem em que um projeto real encontra cada um: a plataforma, o agente trabalhando nela, as regras que o seguram, a escala, a segurança e a medição.',
  'sys.status.drafting': 'Na prancheta',
  'sys.status.live': 'Funcionando',
  'sys.phase': 'Fase',
  'sys.open': 'Abrir a prancha',
  'demo.sheet': 'Prancha',
  'demo.noscript': 'Esta prancha roda no seu navegador e precisa de JavaScript.',
  'demo.map.title': 'Mapa do CRM e das integrações',
  'demo.map.lead':
    'Um negócio ganho precisa virar pedido no ERP exatamente uma vez, mesmo com o ERP fora do ar ou respondendo tarde demais. Escolha como o ERP se comporta e acompanhe a entrega: novas tentativas com esperas crescentes, uma chave de idempotência para que a repetição nunca crie um segundo pedido, e uma fila de mensagens mortas quando é hora de uma pessoa olhar.',
  'demo.agent.title': 'Um agente operando o CRM via MCP',
  'demo.agent.lead':
    'Um consultor pede um funil em linguagem natural. O agente lê a conta, planeja e chama ferramentas num servidor MCP modelado a partir do conector do Ploomes que uso todo dia. Gravações esperam a sua aprovação. Uma chamada falha de propósito, para você ver como o servidor explica o erro e como o agente se corrige.',

  'sys.map.title': 'Mapa do CRM e das integrações',
  'sys.map.body':
    'Todos os módulos do CRM e os sistemas ao redor. Um evento sai de um negócio ganho e chega ao ERP; injete uma falha e veja a nova tentativa, a proteção contra duplicidade e a fila de mensagens mortas.',
  'sys.agent.title': 'Um agente operando o CRM via MCP',
  'sys.agent.body':
    'Peça um funil de vendas e veja o agente planejar, chamar ferramentas e configurar uma conta fictícia, com cada chamada registrada. Troque entre Ploomes, HubSpot, Salesforce e RD Station e veja o mesmo plano virar a API de cada um.',
  'demo.skills.title':
    'Skills como trava de qualidade',
  'demo.skills.lead':
    'Configurando contas de clientes pelo Claude, eu via os mesmos erros se repetirem: a rota errada para editar um campo, uma atualização de fórmula que apagava sem aviso a regra de ocultar, um modelo salvo antes do campo que ele exibe. Cada um virou uma regra numa skill. Aqui está o mesmo pedido antes e depois, avaliado por essas regras.',
  'demo.injection.title':
    'Laboratório de prompt injection',
  'demo.injection.lead':
    'Um agente que lê e-mail de cliente pode receber ordens de quem escreve o e-mail. Edite o e-mail, desligue as defesas uma a uma e veja qual camada barra cada tentativa.',
  'demo.evals.title':
    'Painel de avaliação e custo',
  'demo.evals.lead':
    'Cada execução desta página, avaliada e com preço. As mesmas verificações rodam no CI a cada alteração, então uma regressão quebra o build antes de chegar ao site.',
  'sys.skills.title': 'Skills como trava de qualidade',
  'sys.skills.body':
    'O modelo escreve uma fórmula de campo e um modelo de documento. Os testes reprovam pelos erros que me fizeram escrever uma skill. A skill entra, e a segunda tentativa passa.',
  'sys.multi.title': 'Agentes trabalhando em equipe',
  'sys.multi.body':
    'Um planejador divide a implantação, modelos menores constroem as partes em paralelo e um revisor confere o resultado contra o pedido. Custo e tempo de cada agente numa linha do tempo.',
  'sys.rag.title': 'Respostas com fonte citada',
  'sys.rag.body':
    'Perguntas sobre um conjunto de documentos de negócio. A busca por significado roda no seu navegador, cada resposta aponta o trecho de origem, e sem trecho não há resposta.',
  'sys.discovery.title': 'Validador de discovery',
  'sys.discovery.body':
    'A transcrição de uma reunião vira o desenho de um CRM, e o código recusa todo item que a reunião não sustenta palavra por palavra.',
  'sys.injection.title': 'Laboratório de prompt injection',
  'sys.injection.body':
    'Esconda uma instrução num e-mail de cliente que o agente vai ler. Veja qual camada de defesa barra, e por quê.',
  'sys.evals.title': 'Painel de avaliação e custo',
  'sys.evals.body':
    'Cada execução desta página avaliada pelas verificações que a suíte de testes roda a cada alteração, com o custo por modelo e o teto diário que mantém o modo ao vivo dentro do orçamento.',

  'exp.title': 'De onde vem a experiência',
  'exp.c1.when': 'mar 2025 até hoje',
  'exp.c1.role': 'Consultor de Implantação e Customer Success (CPQ)',
  'exp.c1.where': 'Parceira da Ploomes',
  'exp.c1.i1': 'Ciclo completo de implantação da solução CPQ da Ploomes, do discovery ao go-live.',
  'exp.c1.i2':
    'Contas de CRM de clientes configuradas pelo Claude com conectores MCP, guiado por skills que escrevi para corrigir os erros recorrentes do modelo em modelos de documento e fórmulas de campo.',
  'exp.c1.i3': 'Automações em n8n integrando webhooks e a API REST do Ploomes, com regras de negócio adaptadas a cada projeto.',
  'exp.c1.i4': 'Treinamento, onboarding e acompanhamento da adoção, com ponte entre Comercial, Produto e Desenvolvimento.',
  'exp.c2.when': 'jan 2024 a mar 2025',
  'exp.c2.role': 'Consultor de Implantação de CRM (autônomo)',
  'exp.c2.where': 'Parceiro Ploomes',
  'exp.c2.i1': 'Implantação do Ploomes CRM em empresas de diferentes segmentos, da primeira conversa à entrega.',
  'exp.c2.i2': 'Levantamento de requisitos e soluções sob medida para o processo comercial de cada cliente.',
  'exp.c2.i3': 'Documentos e propostas personalizados em HTML, CSS e JavaScript.',
  'exp.platforms': 'Plataformas com que já trabalhei: Ploomes (especialidade), HubSpot, Salesforce e RD Station.',

  'contact.title': 'Vamos conversar',
  'contact.lead': 'Se você está colocando IA para trabalhar dentro de operações reais, quero saber mais.',
  'contact.email': 'E-mail',
  'contact.copy': 'Copiar',
  'contact.copied': 'E-mail copiado',
  'contact.open': 'Abrir',

  'footer.built':
    'Projetado por mim, construído com o Claude Code sob especificação, testes e revisão. O código, os testes e o histórico estão no GitHub.',
  'footer.source': 'Ver o código',
};

export const dictionaries: Record<Lang, Record<Key, string>> = { en, pt };

export function t(lang: Lang, key: Key): string {
  return dictionaries[lang][key];
}

/** English by default; Portuguese only when asked for (?lang=pt) or chosen before on this browser. */
export function pickLang(search: string, stored: string | null): Lang {
  const fromUrl = new URLSearchParams(search).get('lang');
  if (fromUrl === 'pt' || fromUrl === 'en') return fromUrl;
  if (stored === 'pt' || stored === 'en') return stored;
  return 'en';
}

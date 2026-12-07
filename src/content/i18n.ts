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
  'tab.overview': 'Overview',
  'tab.enterprise': 'Business systems',
  'tab.skills': 'Skills',
  'tab.documents': 'Documents',
  'tab.injection': 'Injection',
  'tab.evals': 'Evaluation',
  'tab.about': 'About',
  'tab.next': 'Next system',
  'tabs.label': 'Systems',
  'nav.contact': 'Contact',
  'brief.title': 'In one minute',
  'brief.do.k': 'What I do',
  'brief.do.v': 'I put AI to work inside a company\'s operation: CRM and ERP, documents, customer support and data. I decide what the model may do, the checks it has to pass, and where a person has the last word.',
  'brief.from.k': 'Where it comes from',
  'brief.from.v': 'Since 2024 I implement CRM and CPQ for Brazilian companies, Ploomes first. In that work I already configure client accounts through Claude with MCP connectors, guided by skills I wrote to fix the model\'s recurring mistakes.',
  'brief.first.k': 'If you have two minutes',
  'brief.first.v': 'Open 01 (an agent configuring a CRM, with a person approving each write), 03 (invoices read and checked by code) and 09 (every run graded and priced).',
  'built.title': 'How this site was built',
  'built.p1': 'I set the brief: which jobs each system had to show, the rules it could not break, and the cases from my own projects. The skill in system 02 is one I wrote and use with clients, with their data removed.',
  'built.p2': 'Claude Code wrote most of the code under that brief. I reviewed each version on a computer and a phone and sent back what did not hold up, the same way I work with it on client projects.',
  'built.p3': 'Nothing goes live unless every unit test and browser test passes on GitHub Actions, including the checks the evaluation panel shows. The whole history is public on GitHub.',
  'nav.lang': 'Português',
  'nav.lang.short': 'PT',

  'hero.name': 'Fernando Borba',
  'hero.title': 'AI Solutions Engineer',
  'hero.lead':
    'I build AI that does real work inside a company: it operates the systems, reads the documents, answers from what the company knows and queries its data. With rules it cannot break, tests that catch it when it tries, and a person approving what matters.',
  'hero.thesis': 'This site is the portfolio. Each tab is a working system you can try, and its code is open on GitHub.',
  'hero.cta.systems': 'See the systems',
  'hero.cta.contact': 'Get in touch',
  'hero.fact1.value': '4',
  'hero.fact1.label': 'CRM platforms I implement: Ploomes, HubSpot, Salesforce, RD Station',
  'hero.fact2.value': '~3 weeks',
  'hero.fact2.label': 'average cycle to go-live',
  'hero.fact3.value': '2024',
  'hero.fact3.label': 'first Ploomes project, my main platform since',
  'hero.drawing.caption':
    'A CRM at the center of the operation. An AI agent works on it through MCP; an event leaves the CRM and reaches the ERP through a queue.',

  'bp.s1': 'agent → save_pipeline, save_field  (approved)',
  'bp.s2': 'Deals: deal won',
  'bp.s3': 'webhook queued, idempotency key set',
  'bp.s4': 'ERP: sales order created',

  'tb.drawing': 'Drawing',
  'tb.drawing.value': 'AI solutions, applied',
  'tb.author': 'Engineer',
  'tb.rev': 'Revision',
  'tb.sheets': 'Systems',

  'sys.title': 'The systems',
  'sys.lead':
    'Nine systems, each a different job AI does in a company, and the safety and measurement around all of them.',
  'sys.status.drafting': 'On the drawing board',
  'sys.status.live': 'Working',
  'sys.phase': 'Phase',
  'sys.enterprise.title':
    'Operating business systems: CRM, ERP and an agent over MCP',
  'sys.enterprise.body':
    'Every module of a CRM and the integrations around it, an event delivered to the ERP exactly once, and an agent configuring an account through MCP with a person approving each write.',
  'sys.documents.title':
    'Reading documents into data',
  'sys.documents.body':
    'Supplier invoices become structured data. Code checks every value against the text it came from, the tax id check digits, the arithmetic, duplicates and the purchase order, and routes each invoice to the ERP, a person or back to the supplier.',
  'sys.support.title':
    'Answers with a cited source',
  'sys.support.body':
    'Customer questions answered from company policies. Search runs in your browser, every answer points to its passage, and no passage means no answer.',
  'sys.analyst.title':
    'A data analyst that shows its query',
  'sys.analyst.body':
    'A business question in plain language becomes a query plan that code checks against the schema and the rules, then runs: read only, no personal data, revenue without cancelled orders. You see the SQL, the result, a chart and a summary whose numbers are checked.',
  'sys.triage.title':
    'Sorting thousands of messages',
  'sys.triage.body':
    'Tickets classified by topic and urgency with a small model, measured against a labelled set: accuracy, cost per thousand and where it gets confused.',
  'sys.team.title':
    'Agents working as a team',
  'sys.team.body':
    'A planner splits a job, smaller models do the parts in parallel, and a reviewer checks the result against the request. Cost and time per agent on a timeline.',
  'sys.open': 'Open the system',
  'demo.sheet': 'System',
  'demo.noscript': 'This system runs in your browser and needs JavaScript.',
  'demo.support.title':
    'Answers with a cited source',
  'demo.support.lead':
    'A help desk that answers only from the company\'s own policies. Retrieval finds the passages, the reply quotes them with citations, code checks every number against its source, and some messages go to a person whatever the policies say.',
  'tab.support': 'Support',
  'demo.analyst.title':
    'A data analyst that shows its query',
  'demo.analyst.lead':
    'A question about the business becomes a query plan, not SQL text. Code checks the plan against the schema and the company\'s rules, sends refusals back to the model, runs what passes, and checks every number in the summary against the rows.',
  'tab.analyst': 'Data analyst',
  'demo.triage.title':
    'Sorting thousands of messages',
  'demo.triage.lead':
    'Tickets sorted into queues by a model, measured against labels a person gave. Move the confidence line and see what it costs: tokens, wrong queues, urgent tickets missed, and the team\'s minutes. Then try the cascade, where the larger model only reads what the small one is unsure of.',
  'tab.triage': 'Triage',
  'demo.team.title':
    'Agents working as a team',
  'demo.team.lead':
    'A planner splits a renewal offer into tasks. Smaller models do the parts in parallel, reusing the analyst, the policy search and the formula engine from earlier systems. A reviewer checks the draft with code and sends it back once. A person approves before anything leaves.',
  'tab.team': 'Agent team',
  'demo.documents.title':
    'Reading documents into data',
  'demo.documents.lead':
    'The model reads; code decides. Each value the model extracts carries the position it read it from, so a made-up value is caught by code, not by hope. Pick an invoice, hover a field to see where it came from, and correct what a reviewer would.',
  'demo.enterprise.a':
    'CRM and integrations map',
  'demo.enterprise.b':
    'An agent operating a CRM through MCP',
  'demo.map.title': 'CRM and integrations map',
  'demo.map.lead':
    'A won deal has to become a sales order in the ERP exactly once, even when the ERP is down or answers too late. Choose how the ERP behaves and watch the delivery: retries with growing waits, an idempotency key so a repeat never creates a second order, and a dead-letter queue when it is time for a person to look.',
  'demo.agent.title': 'An agent operating a CRM through MCP',
  'demo.agent.lead':
    'A consultant asks for a pipeline in plain language. The agent reads the account, plans, and calls tools on an MCP server modelled on the Ploomes connector I use every day. Writes wait for your approval. One call fails on purpose, so you can see how the server explains the error and how the agent recovers.',

  'demo.skills.title':
    'Skill engineering',
  'demo.skills.lead':
    'A skill is a file of rules a model reads when a task calls for it. Writing one well is engineering: it has to be found by its description, it has to fix measured failures, and it has to keep passing as it grows. This page shows all three, on a task I know from real projects.',
  'demo.injection.title':
    'Prompt injection lab',
  'demo.injection.lead':
    'An agent that reads customer email can be told what to do by whoever writes the email. Edit the email, switch defenses off one at a time, and see which layer stops each attempt.',
  'demo.evals.title':
    'Evaluation and cost panel',
  'demo.evals.lead':
    'Every run on this page, graded and priced. The same checks run in CI on every change, so a regression fails the build before it reaches the site.',
  'sys.skills.title': 'Skill engineering',
  'sys.skills.body':
    'A library of skills chosen by their descriptions, and a skill grown version by version against a test set: printable proposals with calculated fields, graded live.',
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
  'tab.overview': 'Início',
  'tab.enterprise': 'Sistemas de negócio',
  'tab.skills': 'Skills',
  'tab.documents': 'Documentos',
  'tab.injection': 'Injection',
  'tab.evals': 'Avaliação',
  'tab.about': 'Sobre',
  'tab.next': 'Próximo sistema',
  'tabs.label': 'Sistemas',
  'nav.contact': 'Contato',
  'brief.title': 'Em um minuto',
  'brief.do.k': 'O que eu faço',
  'brief.do.v': 'Coloco IA para trabalhar dentro da operação de uma empresa: CRM e ERP, documentos, atendimento e dados. Decido o que o modelo pode fazer, as conferências que ele precisa passar e onde uma pessoa dá a palavra final.',
  'brief.from.k': 'De onde vem',
  'brief.from.v': 'Desde 2024 implanto CRM e CPQ para empresas brasileiras, principalmente Ploomes. Nesse trabalho já configuro contas de clientes pelo Claude com conectores MCP, guiado por skills que escrevi para corrigir os erros recorrentes do modelo.',
  'brief.first.k': 'Se você tem dois minutos',
  'brief.first.v': 'Abra o 01 (um agente configurando um CRM, com uma pessoa aprovando cada escrita), o 03 (notas lidas e conferidas pelo código) e o 09 (cada execução avaliada e com preço).',
  'built.title': 'Como este site foi feito',
  'built.p1': 'Eu defini o escopo: o que cada sistema precisava mostrar, as regras que ele não podia quebrar e os casos dos meus próprios projetos. A skill do sistema 02 é uma que escrevi e uso com clientes, sem os dados deles.',
  'built.p2': 'O Claude Code escreveu a maior parte do código dentro desse escopo. Revisei cada versão no computador e no celular e devolvi o que não se sustentava, do mesmo jeito que trabalho com ele nos projetos de clientes.',
  'built.p3': 'Nada vai para o ar sem passar em todos os testes unitários e de navegador no GitHub Actions, incluindo as conferências que o painel de avaliação mostra. Todo o histórico está público no GitHub.',
  'nav.lang': 'English',
  'nav.lang.short': 'EN',

  'hero.name': 'Fernando Borba',
  'hero.title': 'AI Solutions Engineer',
  'hero.lead':
    'Construo IA que faz trabalho de verdade dentro de uma empresa: opera os sistemas, lê os documentos, responde com o que a empresa sabe e consulta os dados. Com regras que ela não pode quebrar, testes que pegam quando ela tenta e uma pessoa aprovando o que importa.',
  'hero.thesis': 'Este site é o portfólio. Cada aba é um sistema funcionando que você pode testar, com o código aberto no GitHub.',
  'hero.cta.systems': 'Ver os sistemas',
  'hero.cta.contact': 'Falar comigo',
  'hero.fact1.value': '4',
  'hero.fact1.label': 'plataformas de CRM que implanto: Ploomes, HubSpot, Salesforce, RD Station',
  'hero.fact2.value': '~3 semanas',
  'hero.fact2.label': 'ciclo médio até o go-live',
  'hero.fact3.value': '2024',
  'hero.fact3.label': 'primeiro projeto Ploomes, minha plataforma principal desde então',
  'hero.drawing.caption':
    'Um CRM no centro da operação. Um agente de IA trabalha nele via MCP; um evento sai do CRM e chega ao ERP passando por uma fila.',

  'bp.s1': 'agente → salvar_pipeline, salvar_campo  (aprovado)',
  'bp.s2': 'Negócios: negócio ganho',
  'bp.s3': 'webhook na fila, chave de idempotência definida',
  'bp.s4': 'ERP: pedido de venda criado',

  'tb.drawing': 'Desenho',
  'tb.drawing.value': 'Soluções com IA, aplicadas',
  'tb.author': 'Engenheiro',
  'tb.rev': 'Revisão',
  'tb.sheets': 'Sistemas',

  'sys.title': 'Os sistemas',
  'sys.lead':
    'Nove sistemas, cada um um trabalho diferente que a IA faz numa empresa, e a segurança e a medição em volta de todos eles.',
  'sys.status.drafting': 'Na prancheta',
  'sys.status.live': 'Funcionando',
  'sys.phase': 'Fase',
  'sys.enterprise.title':
    'Operando sistemas de negócio: CRM, ERP e um agente via MCP',
  'sys.enterprise.body':
    'Todos os módulos de um CRM e as integrações em volta, um evento entregue ao ERP exatamente uma vez, e um agente configurando uma conta via MCP com uma pessoa aprovando cada gravação.',
  'sys.documents.title':
    'Lendo documentos e transformando em dados',
  'sys.documents.body':
    'Notas de fornecedores viram dados estruturados. O código confere cada valor contra o texto de onde saiu, os dígitos do CNPJ, as contas, a duplicidade e o pedido de compra, e manda cada nota para o ERP, para uma pessoa ou de volta ao fornecedor.',
  'sys.support.title':
    'Respostas com fonte citada',
  'sys.support.body':
    'Perguntas de clientes respondidas a partir das políticas da empresa. A busca roda no seu navegador, cada resposta aponta o trecho de origem, e sem trecho não há resposta.',
  'sys.analyst.title':
    'Um analista de dados que mostra a consulta',
  'sys.analyst.body':
    'Uma pergunta de negócio em português vira um plano de consulta que o código confere contra o esquema e as regras e depois roda: só leitura, sem dado pessoal, faturamento sem pedido cancelado. Você vê o SQL, o resultado, um gráfico e um resumo com os números conferidos.',
  'sys.triage.title':
    'Triagem de milhares de mensagens',
  'sys.triage.body':
    'Chamados classificados por assunto e urgência com um modelo pequeno, medidos contra um conjunto rotulado: acerto, custo por mil e onde ele se confunde.',
  'sys.team.title':
    'Agentes trabalhando em equipe',
  'sys.team.body':
    'Um planejador divide o trabalho, modelos menores fazem as partes em paralelo e um revisor confere o resultado contra o pedido. Custo e tempo de cada agente numa linha do tempo.',
  'sys.open': 'Abrir o sistema',
  'demo.sheet': 'Sistema',
  'demo.noscript': 'Este sistema roda no seu navegador e precisa de JavaScript.',
  'demo.support.title':
    'Respostas com fonte citada',
  'demo.support.lead':
    'Um atendimento que só responde com as políticas da própria empresa. A busca encontra os trechos, a resposta os cita, o código confere cada número contra a fonte, e algumas mensagens vão para uma pessoa, diga a política o que disser.',
  'tab.support': 'Atendimento',
  'demo.analyst.title':
    'Um analista de dados que mostra a consulta',
  'demo.analyst.lead':
    'Uma pergunta sobre o negócio vira um plano de consulta, não um texto SQL. O código confere o plano contra o esquema e as regras da empresa, devolve as recusas ao modelo, roda o que passa e confere cada número do resumo contra as linhas.',
  'tab.analyst': 'Analista de dados',
  'demo.triage.title':
    'Triagem de milhares de mensagens',
  'demo.triage.lead':
    'Chamados separados em filas por um modelo, medidos contra os rótulos de uma pessoa. Mova a linha de confiança e veja o custo: tokens, filas erradas, urgentes perdidos e os minutos da equipe. Depois teste a cascata, em que o modelo maior só lê o que o pequeno não tem certeza.',
  'tab.triage': 'Triagem',
  'demo.team.title':
    'Agentes trabalhando em equipe',
  'demo.team.lead':
    'Um planejador divide uma proposta de renovação em tarefas. Modelos menores fazem as partes em paralelo, usando o analista, a busca nas políticas e o motor de fórmulas dos sistemas anteriores. Um revisor confere o rascunho com código e devolve uma vez. Uma pessoa aprova antes de qualquer coisa sair.',
  'tab.team': 'Time de agentes',
  'demo.documents.title':
    'Lendo documentos e transformando em dados',
  'demo.documents.lead':
    'O modelo lê; o código decide. Cada valor extraído carrega a posição de onde foi lido, então um valor inventado é pego pelo código, e não pela sorte. Escolha uma nota, passe o mouse num campo para ver de onde ele veio e corrija o que um revisor corrigiria.',
  'demo.enterprise.a':
    'Mapa do CRM e das integrações',
  'demo.enterprise.b':
    'Um agente operando o CRM via MCP',
  'demo.map.title': 'Mapa do CRM e das integrações',
  'demo.map.lead':
    'Um negócio ganho precisa virar pedido no ERP exatamente uma vez, mesmo com o ERP fora do ar ou respondendo tarde demais. Escolha como o ERP se comporta e acompanhe a entrega: novas tentativas com esperas crescentes, uma chave de idempotência para que a repetição nunca crie um segundo pedido, e uma fila de mensagens mortas quando é hora de uma pessoa olhar.',
  'demo.agent.title': 'Um agente operando o CRM via MCP',
  'demo.agent.lead':
    'Um consultor pede um funil em linguagem natural. O agente lê a conta, planeja e chama ferramentas num servidor MCP modelado a partir do conector do Ploomes que uso todo dia. Gravações esperam a sua aprovação. Uma chamada falha de propósito, para você ver como o servidor explica o erro e como o agente se corrige.',

  'demo.skills.title':
    'Engenharia de skills',
  'demo.skills.lead':
    'Uma skill é um arquivo de regras que o modelo lê quando a tarefa pede. Escrever uma bem é engenharia: ela precisa ser encontrada pela descrição, corrigir falhas medidas e continuar passando enquanto cresce. Esta página mostra as três coisas, numa tarefa que conheço de projetos reais.',
  'demo.injection.title':
    'Laboratório de prompt injection',
  'demo.injection.lead':
    'Um agente que lê e-mail de cliente pode receber ordens de quem escreve o e-mail. Edite o e-mail, desligue as defesas uma a uma e veja qual camada barra cada tentativa.',
  'demo.evals.title':
    'Painel de avaliação e custo',
  'demo.evals.lead':
    'Cada execução desta página, avaliada e com preço. As mesmas verificações rodam no CI a cada alteração, então uma regressão quebra o build antes de chegar ao site.',
  'sys.skills.title': 'Engenharia de skills',
  'sys.skills.body':
    'Uma biblioteca de skills escolhidas pela descrição, e uma skill que cresce versão a versão contra um conjunto de testes: propostas imprimíveis com campos calculados, avaliadas ao vivo.',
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

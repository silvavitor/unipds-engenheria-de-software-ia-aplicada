# 06 · reuniões turbinadas: notas, AIs e follow-ups (meeting digest)

transcrição de reunião vira ata estruturada (resumo executivo, ações, decisões, perguntas em aberto) e JSON pronto pro Jira. o modelo não inventa responsável nem prazo, quem revisa e distribui é o gerente do projeto

- aulas: 6.1 (pipeline voz, texto, artefato e síntese semântica), 6.2 (demo na sprint review, armadilhas e curadoria da ata)
- caso do curso: sprint review da sprint 2 da RouteWise (~20 min, Carlos Mendonça, Marcus e Ana Lima). o US-05 (dashboard) volta ao escopo e nasce o US-06 (painel de motoristas pro RH)
- medido na aula: ata manual em 18 min, com o prompt em 90 s, as mesmas 4 ações capturadas
- material oficial (transcrições, output de referência, estado do board): [modulo-06-reunioes-turbinadas](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-06-reunioes-turbinadas)

## fluxo

```mermaid
flowchart LR
    A["transcrição<br/>revisada<br/>da reunião"] --> C["meeting digest<br/>prompt"]
    C --> D["ata: resumo,<br/>ações, decisões,<br/>perguntas"]
    C --> E["JSON<br/>das ações"]
    D --> F{"curadoria<br/>humana"}
    E --> F
    F --> G["ata distribuída<br/>na hora"]
    F --> H["cards<br/>no Jira"]
```

## quando usar o prompt

| arquivo | quando usar |
|---|---|
| [`meeting-digest-prompt.md`](meeting-digest-prompt.md) | system prompt. fica fixo em system instructions, vale pra toda reunião |
| [`meeting-digest-query-m62.md`](meeting-digest-query-m62.md) | a mensagem do usuário (metadados + transcrição + análise solicitada), já preenchida com a sprint review da demo. pra outra reunião, trocar os metadados e colar a transcrição |

- **usar quando:** acabou uma reunião que gera compromisso (planning, review, refinamento, discovery) e existe transcrição. rodar logo em seguida, com o contexto ainda fresco
- **entrada:** metadados (título, data, duração, participantes com papel, contexto do projeto) + transcrição já lida por cima, com nomes de pessoas, sistemas e termos técnicos corrigidos
- **saída:** 5 seções: resumo executivo (4 a 6 bullets, legível por quem não estava), tabela de ações (ID, ação, responsável, prazo, prioridade, observação), decisões (decisão, contexto, impacto), perguntas em aberto (quem responde, se é blocker), JSON pro Jira
- **JSON:** um objeto por ação com `title`, `assignee`, `priority`, `dueDate`, `epicLink`, `labels`, `description`. `priority`: `Highest` só se bloqueia entrega ou sprint, `High` prazo < 48h, `Medium` prazo dentro do sprint, `Low` sem urgência. `epicLink` se preenche à mão no Jira. vira card por webhook, Atlassian Intelligence, Zapier ou Make
- **variações:** daily, retrospectiva e kickoff têm estrutura diferente. adaptar o prompt por tipo de reunião e guardar cada variação como ativo do time
- **não serve pra:** definir dono de ação que ninguém assumiu, transformar prazo implícito em data, virar ata oficial sem revisão, compensar transcrição ruim
- **setup:** AI Studio > system instructions > colar o system prompt. a query vai na mensagem do usuário. o output de referência rodou com temperatura 0.3

como ler as marcas da saída:

| marca | significa |
|---|---|
| `[A DEFINIR]` | responsável ou prazo que ninguém disse na reunião. no JSON vira `"assignee": null` ou `"dueDate": null` |
| `(implícita)` | decisão por omissão: o tópico foi levantado e ninguém objetou |
| `[ACOMPANHAMENTO]` | tarefa contínua ou sem entregável ("vamos pensar nisso", monitorar o lead time). fica na tabela, não vira card |
| `[POSSÍVEL ERRO DE TRANSCRIÇÃO: xxx]` | nome ou termo técnico que parece distorcido. o modelo sinaliza em vez de corrigir calado |

## glossário

| termo | o que é |
|---|---|
| meeting digest | síntese da reunião em artefatos de gestão (ata, ações, decisões, perguntas, JSON). a reunião passa a ser fonte de dados do projeto, não só conversa |
| AIs | action items: itens de ação, o compromisso com responsável e prazo que sai da reunião. o material não expande a sigla, essa é a leitura pelo título (notas, ações, follow-ups) |
| follow-up | o acompanhamento depois da reunião: cobrar ação, resposta de pergunta em aberto, prazo que ficou `[A DEFINIR]` |
| pipeline voz, texto, artefato | 3 etapas: transcrição (áudio vira texto), síntese (separar o que importa pra gestão), extração (formatar como ata, tabela, JSON) |
| síntese semântica | o modelo interpreta a intenção da fala em vez de registrar palavra por palavra: "eu vejo isso hoje" é compromisso. também junta as menções do mesmo tema ao longo da reunião numa linha só |
| compromisso de ação | alguém assumiu fazer algo: verbo, responsável e atividade. destino: card no Jira |
| decisão registrada | acordo que muda o projeto, com contexto e impacto. não é tarefa. destino: histórico do projeto |
| decisão implícita | consenso silencioso, ninguém objetou. o modelo pega bem a explícita e costuma deixar esta passar |
| risco ou impedimento | o que pode travar o andamento (hardware que não chegou, acesso bloqueado). fica explícito na ata pra ter follow-up |
| pergunta em aberto | dúvida levantada e não respondida. precisa de dono e vira pauta da próxima reunião |
| rastreabilidade | conseguir responder depois quando e por que algo foi decidido, sem depender da memória de quem estava na sala |
| structured prompt | prompt que pede saída em formato fixo pra outra ferramenta consumir (aqui, o JSON) |
| Whisper | modelo open-source de transcrição de áudio, bom em pt-BR. opção pra reunião presencial ou vocabulário técnico. Meet, Teams e Zoom já transcrevem, e o AI Studio aceita o áudio direto |
| JSON, US, RICE, RH | JavaScript object notation (formato estruturado que Jira e automações leem) · user story (US-05) · reach, impact, confidence, effort (priorização, unidade 02) · recursos humanos |

## curadoria da ata (aula 6.2)

a ata do modelo é rascunho. as 5 armadilhas da síntese automática:

| armadilha | o que fazer |
|---|---|
| responsável errado ou ausente (o modelo atribui a quem estava falando, não a quem se comprometeu) | revisar a coluna de responsável inteira |
| decisão implícita não capturada | perguntar "o que ficou decidido que não está aqui?" |
| erro de transcrição herdado ("sensor de baú" virou "censor de Bao") | leitura rápida da transcrição antes de rodar |
| ata gerada e nunca distribuída | distribuir logo, mesmo com 80% de qualidade |
| mesmo prompt pra todo tipo de reunião | adaptar por tipo e documentar as variações |

checklist antes de distribuir:

1. revisar a coluna de responsável e corrigir atribuição errada
2. perguntar o que ficou decidido por omissão e não está na ata. validar com um participante se precisar
3. todo prazo `[A DEFINIR]` tem alguém responsável por definir
4. toda pergunta em aberto tem alguém designado pra responder antes da próxima reunião
5. distribuir na hora, mesmo com 80% de qualidade: o valor está no contexto ainda fresco

- o que o modelo deixou passar na demo: o prazo implícito da Ana Lima ("antes do sprint planning 3") saiu com `dueDate: null`, ninguém assumiu cobrar o fornecedor de hardware (ficou pergunta em aberto, o gerente define o dono), o ajuste de timeout dos alertas não entrou nas decisões e a dúvida "o RH tem API?" não foi listada
- sugerir quem poderia responder uma pergunta é inferência aceitável. atribuir ação que ninguém assumiu não é
- framework de priorização apoia, não decide: o US-05 tinha saído por RICE baixo e voltou por pedido da diretoria. a ata registra quando e por que mudou
- da apostila: ler a tabela de ações em voz alta pega descrição vaga e prazo sem sentido. decisão que mexe em escopo, orçamento ou cronograma se confirma com um participante

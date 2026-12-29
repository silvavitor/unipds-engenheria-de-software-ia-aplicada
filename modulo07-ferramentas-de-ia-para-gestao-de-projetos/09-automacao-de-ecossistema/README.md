# 09 · automação de boards e comunicação (NL to workflow)

mensagem em linguagem natural (Slack, e-mail, nota de voz) vira card estruturado pro Jira, e mudança de status no Jira volta como aviso no Slack. o parser estrutura a informação, atribuir e decidir continua com gente

- aulas: 9.1 (conectado x integrado, NL to workflow, sincronização, opções de setup), 9.2 (demo do parser, 5 riscos, checklist de validação)
- caso do curso: RouteWise (frota de 140 veículos), time Carlos, Marcus e Priya
- material oficial (guia de setup, output de referência, bot em Node, blueprint do Make): [modulo-09-automacao-de-ecossistema](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-09-automacao-de-ecossistema)

## fluxo

```mermaid
flowchart LR
    A["canal do projeto<br/>no Slack"] --> B["parser (LLM +<br/>system prompt)"]
    B --> D{"confidence e<br/>actionRequired"}
    D -- "high e sem pendência" --> E["card<br/>no Jira"]
    D --> F["medium ou pendência:<br/>humano confirma<br/>no Slack"]
    D --> G["low: pede pra<br/>reformular"]
    F --> E
    E -. "mudou de status: aviso" .-> A
```

## quando usar o prompt

arquivo: [`nl-to-workflow-prompt.md`](nl-to-workflow-prompt.md) (system prompt + 3 mensagens de teste com o output esperado)

- **usar quando:** pedido, bug ou decisão chega em texto solto e precisa virar card sem preencher formulário. roda sozinho no AI Studio (foi assim na demo) ou como a etapa de parsing de um bot
- **entrada:** uma mensagem + o bloco `CONTEXTO DO PROJETO` do prompt trocado pelo do seu projeto (módulos, equipe, stack). é esse contexto que deixa inferir componente e completar nome
- **saída:** só JSON, sem prosa, porque quem lê é o código que chama a API do Jira. campos: `type`, `title` (até 80 caracteres), `priority` (valores do Jira, `Highest` = afeta produção agora ou bloqueia deploy), `assignee`, `dueDate`, `component`, `requestedBy`, `reason`, `description` (expandida: problema em termos técnicos, pontos de investigação, impacto), `tags`, `actionRequired`, `confidence`, `rawMessage`
- **variações:** ações pra pessoas diferentes na mesma mensagem devolvem um array de cards com `linkedMessage`. pergunta devolve `type: question` e não cria card. menos de 10 palavras úteis devolve `type: unknown` pedindo detalhe ao autor
- **não serve pra:** conversar, escolher responsável ou prazo (nunca inventa assignee nem data), tomar decisão de escopo
- **setup:** AI Studio > system instructions > colar. temperatura 0.3, porque o parser tem que devolver a mesma estrutura pra mesma mensagem. a demo rodou no Gemini 3.1 Pro Preview

como ler os campos de controle:

| campo | valores | leitura |
|---|---|---|
| `confidence` | `high`, `medium`, `low` | `high` (mensagem clara): o bot pode criar o card direto. `medium` (algum campo inferido sem base): pede confirmação no Slack. `low` (vaga): não cria, pede pra reformular e sempre preenche `actionRequired` |
| `actionRequired` | texto ou `null` | preenchido é freio: alguém resolve a pendência antes de o card existir |
| `assignee` | nome, `"[A DEFINIR]"`, `null` | citado como responsável direto · pediram voluntário ("alguém pode pegar?") · ninguém citado |
| `dueDate` | `"[fim do mês corrente]"`, `"[próxima sexta-feira]"`, `null` | prazo relativo fica descrito entre colchetes, sem data inventada |
| `type` | `bug`, `task`, `feature`, `question`, `decision` | `decision` registra decisão já tomada. `question` não vira card sem confirmação. `feature` e `task` podem oscilar pra mesma mensagem: os dois se defendem, quem fecha é o gerente |

## quando usar cada método

| abordagem | quando usar | cuidado |
|---|---|---|
| automação nativa do Jira + incoming webhook do Slack | sentido Jira → Slack: card mudou de status, o canal é avisado. sem código e sem Make | plano free tem cota mensal de execuções: olhar o log de auditoria da regra. se o Jira é a fonte oficial, status sincroniza só nesse sentido |
| Make.com ou Zapier (sem código) | sentido Slack → Jira com IA no meio: Slack > HTTP (Gemini) > parse JSON > Jira. `make-blueprint-m9.json` traz o cenário pronto pra importar | depois de importar, refazer as conexões e trocar a chave da API. o blueprint leva um prompt reduzido de 5 campos, não o system prompt completo |
| bot em Node (`ecosystem-bot-template.js`) | quer controle do formato e da lógica. listener (Slack) + parser (LLM, no template o Claude via SDK da Anthropic) + executor (API do Jira): acorda com a palavra-chave `card:`, mostra o resumo e cria o card com a mensagem original na descrição | o template cria o card logo depois do resumo. em produção, esperar a confirmação |

o bot, o blueprint e o `setup-guide-m9.md` (Slack app, tokens, regra do Jira) ficam no material oficial, não nesta pasta

## glossário

| termo | o que é |
|---|---|
| NL to workflow | natural language to workflow: a pessoa escreve em linguagem comum e o modelo devolve o objeto estruturado que a ferramenta aceita (card, notificação, página). o LLM faz papel de parser: não conversa, só devolve JSON |
| ferramentas conectadas x integradas | conectadas trocam evento (o webhook básico: "criou issue no GitHub, cria card no Jira"). integradas trocam contexto: leem a mensagem, classificam, acham o responsável e só então agem |
| webhook | chamada HTTP que um sistema dispara pro outro quando algo acontece. incoming webhook do Slack é a URL que recebe o texto e posta no canal |
| entidade, classificação, slot, inferência de contexto | as 4 extrações do parser: tipo, título e componente · severidade e prioridade · assignee e prazo (os slots) · "sexta" virar prazo |
| ecosystem bot | bot em 3 peças: listener (ouve o Slack), parser (LLM via prompt), executor (chama a API do Jira) |
| sincronização bidirecional | Jira → Slack (status vira aviso) e Slack → Jira (mensagem com palavra-chave vira rascunho de card). o bot guarda um mapa de contexto: qual card é de qual thread, qual página do Notion é de qual épico |
| query contextual | pergunta feita ao bot ("qual o status da integração SAP?") respondida com Jira, Notion e mensagens recentes |
| fallback, ponto único de falha, audit trail | processo manual que segue valendo se o bot cair · risco de tudo depender do bot (token revogado, webhook expirado) · trilha de auditoria, o log que responde "como esse card foi criado?" |
| RAG | retrieval-augmented generation: buscar o contexto antes de gerar. aqui, ler as últimas mensagens da thread antes de parsear uma resposta curta |
| NL, LLM, API, JSON, ISO 8601 | natural language · large language model · application programming interface · JavaScript object notation (formato da saída) · padrão de data (2026-07-10) |

## riscos e checklist (aula 9.2)

| risco | exemplo | o que fazer |
|---|---|---|
| ruído | bot avisa cada mudança de status: 200 notificações por semana num projeto de 50 cards, o time muta em 2 dias | canal dedicado só pra notificação, separado da conversa |
| assignee errado | "o Marcus vai revisar o trabalho do João" vira card pro Marcus | confirmação antes de entrar em sprint pra todo card criado via NL |
| ponto único de falha | webhook expirou ou token foi revogado e ninguém mais cria card | o processo manual volta a valer. automação acelera, não substitui |
| contexto perdido | card sem a conversa que gerou a decisão | mensagem original como comentário no card, com link da thread |
| auditoria sem log | ninguém sabe como o card nasceu | log por card: timestamp, canal de origem, ID da mensagem, versão do prompt, output bruto |

checklist antes de usar pra valer:

1. só canais de projeto monitorados (bot que lê tudo vira problema de privacidade e ruído)
2. confirmação ativa pra todo card com assignee inferido pelo modelo
3. processo manual documentado como fallback
4. notificações só em canal dedicado e com nome explícito (`#projeto-frota-status`)

- sugerir responsável pode, atribuir sem a pessoa assumir não: "preciso investigar" sai com `assignee: null` e a sugestão vai no `actionRequired`
- mensagem que pede decisão de gestão (adiar o deploy ou tirar do escopo?) tem que preencher `actionRequired`. na demo veio `null` e o ajuste de prompt foi esse
- casos de borda que pedem ajuste: resposta curta em thread (buscar as mensagens anteriores), jargão interno como P0 (glossário no contexto do parser), português e inglês misturados (saída sempre em português)
- extras da aula: lembrete 24h antes do prazo do card e aprovação do tech lead por botão no Slack pra componente crítico
- pra medir o parser: 5 mensagens de tipos diferentes (bug, feature, decisão de arquitetura, blocker, status), anotando tipo, assignee e prazo. a taxa de acerto é a base das próximas versões do prompt. erros típicos: status virar card acionável e assignee inferido por quem falou por último

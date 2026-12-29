# 07 · status reports e executive summaries (status report prompt)

os mesmos dados da sprint viram 3 relatórios, um por audiência (time técnico, gestor, executivo). muda linguagem, profundidade e foco, os números não. o PM revisa antes de enviar

- aulas: 7.1 (um relatório por audiência, dado bruto vira narrativa, setup do prompt), 7.2 (demo da sprint 4 e curadoria)
- caso do curso: fechamento da sprint 4 do RouteWise. 5 histórias planejadas, 2 entregues, 22 de 22 SP, lead time 10,8 dias (baseline 6,5), 11 bugs abertos e 6 resolvidos, hardware bloqueado, demo pra diretoria em 2 semanas
- material oficial (output de referência, snapshot do board, atividade): [modulo-07-status-reports](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-07-status-reports)

## fluxo

```mermaid
flowchart LR
    A["dados da sprint<br/>encerrada (Jira,<br/>atas, riscos)"] --> B["status report<br/>prompt"]
    B --> C["relatório<br/>técnico"]
    B --> D["relatório<br/>do gestor"]
    B --> E["relatório<br/>executivo"]
    C --> F{"curadoria<br/>do PM"}
    D --> F
    E --> F
    F --> G["envio pra<br/>cada audiência"]
    E -.-> H["executive summary<br/>de portfólio"]
```

## quando usar o prompt

arquivo: [`status-report-prompt.md`](status-report-prompt.md) (system prompt + template da query + exemplo preenchido da sprint 4)

- **usar quando:** fechou a sprint (ou outro período encerrado) e o status precisa sair pro time, pro gestor e pra diretoria ou cliente. o dado já existe no Jira, nas atas e no acompanhamento de riscos, o prompt só reorganiza
- **entrada:** bloco `DADOS DA SPRINT` preenchido: entrega (planejadas, entregues, em progresso, removidas, velocidade), qualidade (bugs abertos e resolvidos, saldo, lead time contra a baseline), contexto de risco (blockers, próximo marco, decisões pendentes) e histórias entregues
- **saída:** os 3 relatórios de uma vez + um checklist de curadoria com 4 verificações
- **variações:**
  - colar junto o relatório da sprint anterior: o modelo compara e dá continuidade sem precisar reexplicar o contexto (o slide cita esse campo opcional, o template do repo não traz)
  - portfólio: rodar o prompt em cada projeto e, numa segunda conversa, passar só os relatórios executivos pedindo um executive summary consolidado (status, riscos, marcos, decisões pendentes). essa etapa não tem prompt pronto
- **não serve pra:** sprint ainda em andamento (funciona melhor com período fechado), escolher sozinho a cor do status, completar dado que não veio no input, dispensar a revisão do PM
- **setup:** AI Studio: bloco `SYSTEM PROMPT` em system instructions, dados na mensagem do usuário, temperatura 0.3 (é análise de dado, não criação). plataforma sem campo de system: colar os dois blocos juntos na mensagem

regras que o prompt já impõe:

| regra | efeito na saída |
|---|---|
| executivo sem story points, velocity, lead time, bugs ou sigla sem explicação | o que não é acionável pra um diretor não entra |
| gestor com no máximo 2 decisões | o resto desce pra contexto adicional (a aula fala em 2 a 3) |
| vermelho quando o risco é sério | ex.: velocidade caindo por 3 ou mais sprints seguidas, bugs acumulando. no executivo vira linguagem de urgência |
| mesmos dados nos 3 | não entra informação que não veio no input |

## quando usar cada versão

| o que muda | time técnico | gestor de projeto | executivo ou cliente |
|---|---|---|---|
| quer saber | a story de que dependo entra na próxima sprint? | o cronograma está em risco? | vai entregar o prometido, dentro do orçamento? |
| conteúdo | métricas de fluxo, blockers concretos, próxima sprint | cronograma contra o plano, riscos, decisões necessárias | o que está pronto, o que está em risco, próximo passo e marco, aprovação pedida |
| linguagem | técnica: story points, lead time, WIP, débito técnico | gestão: marcos, % de conclusão, orçamento, capacidade | negócio: ROI, impacto, prazo. zero jargão |
| formato no prompt | 150 a 250 palavras + lista de ações pra próxima sprint | 150 a 200 palavras: status, contexto, decisão necessária, próximo marco | 80 a 120 palavras em 3 a 4 parágrafos curtos (na aula: até 1 página) |
| na demo | lead time e saldo de bugs subindo, ação: limitar WIP a 2 por dev | vermelho. decidir: aprovar o orçamento do hardware ou tirar o score do MVP | painel e alertas no ar, score parado por falta de equipamento, aprovação pendente |

## glossário

| termo | o que é |
|---|---|
| status report | relatório periódico do estado do projeto. não é o registro de tudo que aconteceu: é o que cada destinatário precisa pra decidir |
| executive summary | versão curta, em linguagem de negócio, pra diretoria ou cliente. também o consolidado de vários projetos (portfólio) |
| status report adaptativo | mesma base de dados, uma versão por audiência. mesma lógica de um dashboard de BI (business intelligence) com visão operacional, gerencial e executiva |
| pirâmide de audiências | time técnico, gestor, executivo. quanto mais alto, menos tempo de leitura e menos detalhe |
| narrativa | o relatório interpreta em vez de listar: explica por que o número mudou e qual a projeção |
| status verde, amarelo, vermelho | semáforo do cronograma na versão do gestor |
| velocity, SP | velocidade: story points entregues na sprint. story point: unidade relativa de esforço |
| lead time, cycle time | tempo total da história do backlog até o done, filas incluídas · só o tempo de desenvolvimento ativo |
| WIP | work in progress: itens em andamento ao mesmo tempo. limite de WIP é o teto por dev |
| baseline | linha de base, o valor de referência da comparação (aqui, lead time médio das sprints 1 e 2) |
| blocker, spillover, débito técnico | impedimento que trava a história · história que não fechou e passa pra sprint seguinte · atalho de implementação que cobra depois em bug e retrabalho |
| marco | ponto de controle do cronograma (a demo pra diretoria) |
| rastreabilidade estratégica | relatório no mesmo template toda semana vira arquivo auditável |
| MVP, ROI, PMO, QA, PM | minimum viable product (primeira versão que já entrega valor) · return on investment (retorno sobre o investimento) · project management office (escritório de projetos) · quality assurance · project manager |

## curadoria antes de enviar (aula 7.2)

checklist:

1. bater todo número com a fonte no Jira (velocidade, lead time, bugs). o modelo arredonda: 22 SP pode sair como 23
2. versão executiva sem sigla nem termo técnico solto. ler como se fosse o executivo
3. versão do gestor com 2 a 3 decisões no máximo. veio 5, ficam as mais urgentes
4. versão técnica em tom descritivo: fato, métrica e próximo passo, sem repetir o clima ruim das atas
5. todo risco da versão do gestor com ação e responsável. risco sem ação é só preocupação documentada

- a cor do status é julgamento do gerente. na demo o modelo deu vermelho (lead time 66% acima da baseline, bugs acumulando pela terceira sprint, hardware bloqueado). amarelo também se sustenta: o time entregou 22 de 22 SP e o risco vem de fornecedor externo. a cor escolhida define a urgência que o relatório passa
- os 3 relatórios parecem dizer coisas diferentes (entregou o planejado, cronograma em risco, falta aprovar orçamento) e não se contradizem: é o mesmo projeto visto de 3 lugares
- erro mais comum: mandar o relatório técnico pro executivo. quem não entende para de ler e passa a decidir por conversa informal
- com o mesmo template toda semana dá pra responder depois: por que atrasou, se o risco já tinha sido avisado, quando e por quem algo saiu do MVP
- pergunta de esclarecimento de quem leu aponta lacuna do prompt: anotar e ajustar a instrução daquela audiência

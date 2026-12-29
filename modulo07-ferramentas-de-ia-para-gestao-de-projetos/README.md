# módulo 07 · ferramentas de IA para gestão de projetos

anotações de revisão da disciplina 7 da pós (UNIPDS, engenharia de software com IA aplicada, prof. Ahirton Lopes). uma pasta por unidade, com o prompt da aula e um README curto: quando usar, glossário das siglas e o que conferir antes de confiar na saída

- caso único do começo ao fim: RouteWise, plataforma de gestão de frota da Conecta Cargas (140 veículos), stakeholder Carlos
- ferramentas das demos: Gemini no Google AI Studio, Jira, Slack, Make.com, GitHub Actions com Danger.js
- material oficial (transcrições, inputs, outputs de referência, scripts): [repositório da disciplina](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos)

## mapa

as 10 ferramentas formam um pipeline: a saída de uma é a entrada da seguinte

```mermaid
flowchart LR
    subgraph P[planejar]
        direction TB
        U1[01 requirements copilot] --> U2[02 backlog scorer]
        U2 --> U3[03 scheduling prompt]
        U3 --> U4[04 probability forecast]
    end
    subgraph E[acompanhar]
        direction TB
        U5[05 risk monitor] --> U6[06 meeting digest]
        U6 --> U7[07 status report]
    end
    subgraph G[governar e escalar]
        direction TB
        U8["08 compliance checklist<br/>+ Danger.js"] --> U9[09 NL to workflow]
        U9 --> U10[10 OKR aligner]
    end
    P --> E
    E --> G
```

## qual prompt usar quando

| unidade | prompt | usar quando |
|---|---|---|
| [01 · planejamento e escopo](01-planejamento-e-escopo/README.md) | [requirements copilot](01-planejamento-e-escopo/requirements-copilot-system-prompt.md) | saiu de discovery ou kickoff (ou chegou e-mail, briefing) e a conversa precisa virar backlog: épicos, user stories e critérios de aceite, com as dúvidas marcadas |
| [02 · priorização de backlog](02-priorizacao-de-backlog/README.md) | [backlog scorer](02-priorizacao-de-backlog/backlog-scorer-prompt.md) | tem mais story do que capacidade e a ordem precisa ser defendida com número (RICE e WSJF, depois do filtro MoSCoW) |
| [03 · cronograma e capacidade](03-cronograma-e-capacidade/README.md) | [scheduling prompt](03-cronograma-e-capacidade/scheduling-prompt.md) | backlog priorizado e estimado precisa virar cronograma de sprints com capacidade real e dependências. de novo a cada mudança de restrição (what-if) |
| [04 · estimativas e previsões](04-estimativas-e-previsoes/README.md) | [probability forecast](04-estimativas-e-previsoes/probability-forecast-prompt.md) | antes de prometer prazo: PERT por história no prompt, P50, P85 e P95 no script de Monte Carlo |
| [05 · riscos e AIOps](05-riscos-e-aiops/README.md) | [risk monitor](05-riscos-e-aiops/risk-monitor-prompt.md) | projeto em execução, com 3 a 4 sprints de histórico, pra achar degradação de fluxo, bugs ou dependência antes da sprint review |
| [06 · reuniões turbinadas](06-reunioes-turbinadas/README.md) | [meeting digest](06-reunioes-turbinadas/meeting-digest-prompt.md) + [query da demo](06-reunioes-turbinadas/meeting-digest-query-m62.md) | acabou uma reunião com transcrição e precisa sair ata, ações com dono, decisões e JSON pros cards do Jira |
| [07 · status reports](07-status-reports/README.md) | [status report](07-status-reports/status-report-prompt.md) | fechou a sprint e o mesmo dado precisa sair em 3 versões: time técnico, gestor e executivo |
| [08 · governança e compliance](08-governanca-e-compliance/README.md) | [compliance checklist](08-governanca-e-compliance/compliance-checklist-prompt.md) | antes de deploy em produção, mudança de escopo ou decisão de arquitetura, pra gerar o checklist do evento. regra objetiva e repetível de PR vai pro dangerfile no CI |
| [09 · automação de ecossistema](09-automacao-de-ecossistema/README.md) | [NL to workflow](09-automacao-de-ecossistema/nl-to-workflow-prompt.md) | pedido, bug ou decisão chega em texto solto (Slack, e-mail) e precisa virar card estruturado no Jira sem preencher formulário |
| [10 · portfólio e OKRs](10-portfolio-e-okrs/README.md) | [OKR aligner](10-portfolio-e-okrs/okr-aligner-prompt.md) | planejar ou fechar um ciclo: validar os OKRs (parte A), ver o que do backlog não puxa nenhum KR (parte B), resumir a saúde de vários projetos (parte C) |

## onde está cada termo

| unidade | termos e siglas |
|---|---|
| 01 | INVEST, Gherkin, WBS, DoR, protocolo de ambiguidade, gold plating, os 4 tipos de alucinação |
| 02 | HiPPO, MoSCoW, RICE, WSJF, cost of delay, calibração, cold start |
| 03 | capacidade nominal e real, overcommitment, caminho crítico, what-if, enabler |
| 04 | viés de otimismo, 3 pontos, PERT, Monte Carlo, P50, P85 e P95, lead time e cycle time |
| 05 | AIOps, anomalia, MTTD, WIP, baseline, scope creep, fadiga de alertas |
| 06 | AIs (action items), síntese semântica, decisão implícita, `[A DEFINIR]` |
| 07 | status report adaptativo, executive summary, pirâmide de audiências |
| 08 | governança como código, Danger.js (`fail`, `warn`), rastreabilidade, LGPD, RoPA |
| 09 | NL to workflow, webhook, parser, `confidence`, ecosystem bot, RAG |
| 10 | OKR, KR, output x outcome, baseline, scorecard, dupla convergência |

## o que se repete em toda unidade

- a IA rascunha e estrutura, quem valida e decide é gente. toda unidade fecha com um passo de curadoria
- o modelo marca o que não sabe em vez de inventar: `[AMBIGUIDADE]`, `[A DEFINIR]`, `dado ausente`
- o contexto do projeto dentro do prompt é o que tira a resposta do genérico
- temperatura baixa (0.2 a 0.3) e saída em formato fixo, pra o resultado se repetir e dar pra auditar

## sobre os arquivos

- os prompts são cópia sem alteração do repositório oficial, com a autoria no próprio arquivo. licença do material: [CC BY-NC-ND 4.0](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/blob/main/LICENSE.md)
- os READMEs são anotações de estudo, não material oficial
- inputs, outputs de referência, scripts e estado do board não foram copiados: o README de cada unidade aponta pra pasta oficial

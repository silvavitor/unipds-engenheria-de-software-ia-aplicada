# 10 · portfólio e OKRs com IA (OKR aligner)

fecha o ciclo da disciplina: sai do output (o que foi entregue) pro outcome (o que mudou no negócio). o OKR aligner valida os OKRs, mostra o que do backlog não puxa nenhum key result e resume a saúde do portfólio. o modelo classifica, quem corta item e realoca gente é o gestor

- aulas: 10.1 (output x outcome, anatomia do OKR, alinhamento e portfólio), 10.2 (setup do prompt, validação dos OKRs do RouteWise, cadência de acompanhamento), 10.3 (armadilhas e fechamento da disciplina)
- caso do curso: Conecta Cargas, ciclo de abril a setembro de 2026, 2 OKRs do Carlos (acidentes por excesso de velocidade -20%, manutenção corretiva -15%) e os 11 itens do backlog do RouteWise
- material oficial (outputs de referência das partes A e B, estado do board): [modulo-10-portfolio-e-okrs](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-10-portfolio-e-okrs)

## fluxo

```mermaid
flowchart LR
    A["OKRs<br/>do ciclo"] --> B{"parte A:<br/>passou na<br/>validação?"}
    B -.-> R["falhou:<br/>reformular"] -.-> A
    B --> C["parte B:<br/>alinhar<br/>backlog"]
    B --> D["parte C:<br/>scorecard de<br/>portfólio"]
    C --> E["direto,<br/>indireto,<br/>não alinhado,<br/>épico futuro"]
    D --> F["verde,<br/>amarelo,<br/>vermelho"]
    E --> G{"decisão<br/>do gestor"}
    F --> G
```

## quando usar o prompt

arquivo: [`okr-aligner-prompt.md`](okr-aligner-prompt.md) (3 system prompts, cada um com a query de exemplo do RouteWise)

| parte | usar quando | entrada | saída |
|---|---|---|---|
| A, validação de OKRs | antes de se comprometer com os OKRs do ciclo em público | objetivos, KRs e contexto (empresa, ciclo, projetos ativos) | qualidade do objetivo, 6 critérios por KR (passou ou falhou), reformulação do que falhou, dependências e KRs que medem a mesma coisa |
| B, alinhamento backlog x OKRs | no planejamento, pra achar o que gasta capacidade sem puxar KR | OKRs validados + backlog (id, título, status) | tabela por item, distribuição e % da capacidade em não alinhados, recomendações de retirada, alertas de dependência |
| C, scorecard de portfólio | mais de um projeto, antes da reunião de portfólio | por projeto: KRs com progresso, blockers e dono. mais o % do ciclo decorrido e os recursos compartilhados | status por projeto, riscos transversais, até 3 itens pra reunião |

- **ordem:** A antes de B e C, cada parte em conversa nova. KR sem baseline invalida a análise de alinhamento
- **não serve pra:** dizer se o indicador mede valor de verdade, tirar item do backlog, realocar recurso. isso é do gestor
- **sem template próprio no arquivo:** check-in periódico de KR (a parte C cobre o progresso por projeto) e análise de impacto do fim do ciclo. a aula mostra os dois, o pedido vai direto ao modelo com os dados
- **setup:** AI Studio > system instructions (um bloco por parte) > query no campo de usuário. Gemini 3.1 Pro Preview, temperatura 0.3

como ler a saída:

- **parte A, critérios do KR:** mensurável, baseline declarada, prazo definido, responsável implícito, independente de output, verificável por terceiro. no RouteWise os 2 KRs falharam em baseline ("reduzir 20%" a partir de quanto?)
- **parte C:** `dado ausente` = métrica não informada, o modelo não chuta status. sem nenhum vermelho, a reunião pode virar envio assíncrono do scorecard. na demo: RouteWise amarelo (hardware pendente, com dono), fintech vermelho (parecer jurídico sem dono), e-commerce verde

| parte B, categoria | significa |
|---|---|
| alinhado diretamente | move pelo menos um KR de forma mensurável |
| alinhado indiretamente | viabiliza um item direto, sozinho não move KR (dashboard base, histórico de telemetria) |
| não alinhado | sem relação com os OKRs do ciclo. nem sempre é ruim: pode ser dívida técnica, compliance ou manutenção |
| épico futuro sem OKR | tem valor, mas nenhum OKR deste ciclo cobre |

| parte C, status | critério (progresso do KR contra o tempo decorrido do ciclo) |
|---|---|
| verde | todos os KRs em 60% ou mais do proporcional e nenhum blocker sem dono |
| amarelo | algum KR entre 40% e 60% do proporcional, ou blocker com dono e plano de mitigação |
| vermelho | algum KR abaixo de 40% do proporcional, ou blocker sem dono |

## glossário

| termo | o que é |
|---|---|
| OKR | objectives and key results. liga o trabalho do dia a dia ao objetivo estratégico. cada story vira uma hipótese de como mover um indicador |
| objetivo | estado que se quer alcançar. qualitativo e inspirador, dá a direção. não é tarefa nem cronograma |
| KR | key result: a prova quantitativa de que o objetivo foi atingido. mensurável, com prazo, baseline e responsável |
| tarefa como KR | o erro mais comum. "implementar o módulo de alertas" é tarefa. "reduzir os acidentes por excesso de velocidade de 7 para 5 até setembro de 2026" é KR |
| output x outcome | output = o que o time produz (47 stories, story points). outcome = o indicador de negócio que a entrega deveria mover (churn, receita, custo) |
| baseline | valor do indicador antes do ciclo. sem ela não dá pra verificar se a meta foi atingida |
| progresso proporcional | progresso do KR comparado ao tempo decorrido. com metade do ciclo, o KR precisa estar em pelo menos 30% do alvo pra ficar verde |
| portfólio, scorecard | conjunto de projetos que disputam os mesmos recursos · quadro de saúde por projeto, com a mesma rubrica pra todos |
| risco transversal | recurso compartilhado entre projetos que vira ponto único de falha (o mesmo dev de integrações nos 3 projetos) |
| dupla convergência | dois frameworks independentes dando a mesma resposta (RICE baixo + sem OKR). é o argumento mais forte pra tirar o item |
| relevance scoring | pontuar relevância como numa busca semântica: cada story é a consulta, os OKRs são o conjunto consultado |
| check-in | revisão curta e periódica dos KRs. serve pra dar visibilidade, não pra auditar |
| RICE, NPS | reach, impact, confidence, effort (priorização, unidade 02) · net promoter score (nota de recomendação do cliente) |

## armadilhas e cadência (aula 10.3)

as 5 armadilhas de OKR com IA:

1. OKR escrito pra parecer bem: o modelo valida a estrutura, não a relevância. "NPS +10 pontos" passa em tudo e pode não ter relação com retenção
2. alinhamento como enfeite: achou 20 a 30% do backlog não alinhado e não tirou nada. cada item pede decisão: remover, mover pro backlog de inovação ou rever o OKR
3. portfólio monitorado e não gerenciado: todo vermelho precisa de responsável, prazo e ação
4. OKR como avaliação individual: quando vira bônus, a meta encolhe. sinal: todo KR fechando acima de 90%
5. OKR demais: com 20 ou 30 métricas ninguém acompanha nenhuma

- cadência: 5 minutos de check-in no início da semana, check-in quinzenal pra ajustar prioridade, revisão mensal de portfólio. quem só olha no fim do trimestre descobre o desvio tarde
- check-in bom acha a alavanca, não só o número: em julho o KR de acidentes estava em 8% dos 20%, com os alertas já no ar. o gargalo era treinamento (só 60% dos motoristas treinados), não software
- sinais de que pegou: o time pergunta "isso puxa qual OKR?", métrica de KR aparece nas cerimônias, OKR filtra o que entra na sprint
- fim de ciclo: análise de impacto em 3 dimensões: entrega (o que foi construído), resultado (o que mudou nos KRs), aprendizado (o que o time descobriu)
- a classificação é hipótese: a mesma story muda de categoria entre execuções (a US-07 já saiu como dupla convergência e como não alinhada)
- segurança pra admitir KR em risco vem da liderança, não do modelo
- fecho da disciplina: as 10 ferramentas formam um pipeline, a saída de uma alimenta a seguinte. IA em cima de processo ruim só acelera documento ruim

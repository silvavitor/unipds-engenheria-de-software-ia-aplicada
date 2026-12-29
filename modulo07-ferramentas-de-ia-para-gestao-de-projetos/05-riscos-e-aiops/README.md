# 05 · riscos e mitigações com AIOps de projeto (risk monitor)

o Jira tratado como sistema que emite métricas: a IA lê o histórico das sprints e aponta degradação de fluxo, qualidade e dependências antes de virar crise. o cockpit mostra onde olhar. causa raiz e decisão continuam com o time

- aulas: 5.1 (as 4 métricas de fluxo, o que é anomalia, MTTD, ciclo de vida do risco), 5.2 (demo do cockpit, armadilhas e checklist)
- caso do curso: RouteWise na sprint 5, com hardware (acelerômetro v2) atrasado, bug crítico em 43 veículos e apresentação pra diretoria em 2 semanas
- material oficial (CSV das 4 sprints, output de referência, estado do board): [modulo-05-riscos-e-aiops](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-05-riscos-e-aiops)

## fluxo

```mermaid
flowchart LR
    A["métricas do Jira,<br/>limites e<br/>contexto"] --> B["risk monitor<br/>prompt"]
    B --> C["cockpit (verde,<br/>amarelo, vermelho)"]
    B --> D["diagnóstico<br/>(sintoma x causa)"]
    B --> E["plano de<br/>mitigação"]
    C --> F{"triagem<br/>humana"}
    D --> F
    E --> F
    F --> G["risco real:<br/>dono, prazo,<br/>ação"]
    F --> H["falso positivo:<br/>recalibrar<br/>limites"]
```

## quando usar o prompt

arquivo: [`risk-monitor-prompt.md`](risk-monitor-prompt.md) (template único, com 3 blocos pra preencher)

- **usar quando:** o projeto já está em execução, tem histórico (a aula usa 3 a 4 sprints) e a ideia é achar o desvio antes da sprint review. rodar em cadência fixa: semanal em time estável, diária em crise, por sprint no mínimo
- **entrada:** 3 blocos `[PREENCHER]`: dados por sprint (lead time, cycle time, histórias planejadas x entregues, bugs abertos x resolvidos, histórias com mudança de escopo, itens parados há mais de 5 dias), contexto (sprint atual, histórias em andamento, blockers, marco próximo) e limites de alerta
- **onde pegar no Jira:** reports > control chart (lead e cycle time) e velocity chart, board filtrado por in progress sem atualização, issues do tipo bug. vale colar o CSV exportado ou resumir em texto
- **limites de alerta:** saem do histórico do próprio projeto, nunca de benchmark. sugestões do prompt: lead time acima da média das 2 primeiras sprints + 25%, bugs abertos > resolvidos por 2 sprints seguidas
- **saída:** cockpit de riscos com 5 componentes (fluxo e eficiência, qualidade, dependências externas, escopo e entregas, prontidão pro marco), diagnóstico de cada amarelo ou vermelho, plano de mitigação (ação imediata, ação de processo, critério de sucesso) e projeção de risco do MVP
- **não serve pra:** fechar causa raiz sozinho, decidir qual risco aceitar, julgar um ponto isolado (o prompt só declara anomalia com tendência de 2 sprints seguidas e avisa quando falta dado)
- **setup:** AI Studio, com os 3 blocos do template preenchidos. a demo rodou com temperatura 0.3. evolução (unidade 09): rodar sozinho toda segunda e mandar o cockpit no Slack antes da daily

como ler as marcas da saída:

| marca | significa |
|---|---|
| `VERDE` | dentro do normal |
| `AMARELO` | atenção, tendência preocupante |
| `VERMELHO` | anomalia confirmada, pede ação |
| projeção `baixo`, `médio`, `alto` | chance de atraso relevante do MVP: menos de 20%, de 20 a 50%, mais de 50% |

## quando usar cada métrica

| métrica | o que mede | o que acusa | cuidado |
|---|---|---|---|
| lead time | tempo total do backlog ao done, filas incluídas | subindo sprint a sprint: entra mais trabalho do que sai | sozinho não diz a causa, comparar com o cycle time |
| cycle time | tempo de desenvolvimento ativo, de quando alguém assume a story até concluir | subindo junto com o lead: a implementação ficou mais difícil | confundir com lead time manda o esforço pro lugar errado |
| taxa de bugs por sprint | bugs abertos x resolvidos | saldo positivo acumulando: dívida de qualidade | olhar o saldo e a tendência, não o número absoluto |
| frequency of change | quantas vezes critério de aceite, estimativa ou escopo mudou depois de entrar na sprint | scope creep silencioso, story mal refinada | mudança ocasional é normal, o sinal é a frequência |

- lead time sobe e cycle time fica estável: o problema é fila (WIP demais, dependência, prioridade), não velocidade do time
- os dois sobem juntos: dificuldade na implementação (complexidade, arquitetura, menos capacidade)
- na demo: lead time de 6,2 pra 10,8 dias com cycle time de 4,8 pra 5,3, e saldo de bugs de 0 pra 9 em 4 sprints

## glossário

| termo | o que é |
|---|---|
| AIOps | artificial intelligence for IT operations: IA lendo logs e métricas de infra pra pegar anomalia antes do incidente. aqui é a mesma ideia com o Jira no lugar da infra, sem ferramenta nova (observabilidade de projeto) |
| cockpit de riscos | saída do risk monitor: status por componente, alertas com o raciocínio e plano de mitigação |
| anomalia | desvio relevante do padrão histórico, não "número alto". 3 formas: tendência (sobe por 2 ou mais sprints seguidas), spike (salto numa sprint só, em geral blocker externo ou mudança de escopo) e padrão (o mesmo problema volta no mesmo contexto) |
| MTTD | mean time to detect: tempo entre o problema começar e você saber. gestão tradicional ~2 semanas (descobre na sprint review), métricas de fluxo ~2 dias, IA automatizada menos de horas |
| baseline | comportamento normal do próprio projeto (as primeiras sprints). é a base dos limites de alerta |
| WIP | work in progress: trabalho iniciado e não concluído. WIP alto aumenta fila e lead time |
| scope creep | escopo crescendo aos poucos com a implementação já em andamento |
| velocity, SP | story points entregues por sprint |
| painel de saúde da sprint | o que a aula 5.1 pede além das 4 métricas: velocity pela tendência das últimas sprints (não pela média desde o início), lead time separado por tipo de trabalho (bug, feature, dívida técnica), taxa de retrabalho (story que volta de done pra in progress ou gera bug logo depois) e blockers com idade e dono |
| stop starting, start finishing | parar de puxar item novo e terminar o que está aberto. reduz WIP e fila |
| DoR | definition of ready: story que depende de hardware, integração ou aprovação externa só entra na sprint com a dependência resolvida |
| fadiga de alertas | alerta demais, sem dono, em canal geral: perde relevância e ninguém lê |
| MVP | minimum viable product (produto mínimo viável). a projeção de risco do prompt é sobre a entrega dele |

## do alerta à ação

alerta informa, governança gera ação. ciclo de vida do risco: triagem (risco real ou ruído do dado? 2 minutos olhando a causa antes de agir), resposta (dono + plano proporcional ao risco), monitoração (fica no radar até voltar ao baseline ou ser aceito formalmente), fechamento (registrar na retro o que funcionou)

checklist antes de agir sobre o cockpit:

1. os limites vieram do histórico real do projeto, não de benchmark?
2. cada vermelho tem causa raiz investigada (WIP, blocker externo, story mal refinada)?
3. cada vermelho tem responsável, prazo e ação de mitigação, não só status?
4. a frequência (diária, semanal, por sprint) está calibrada pro MTTD desejado?

- métrica sem contexto engana: 10 dias numa story de 8 SP não é o mesmo que 10 dias numa de 2 SP
- mitigação só vale com critério de sucesso mensurável. na demo: tirar da sprint as stories bloqueadas por hardware, DoR mais rígido, 40% da capacidade da sprint pra bug e limite de bugs abertos (passou de 5, para feature nova até a fila baixar)
- contar que a dependência externa se resolve dentro da sprint não é planejamento
- automatizar o envio não automatiza a decisão: cada tipo de alerta precisa de dono e procedimento. falso positivo serve pra recalibrar o limite

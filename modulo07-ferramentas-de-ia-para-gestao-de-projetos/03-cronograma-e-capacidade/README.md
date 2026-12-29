# 03 · cronograma, capacidade e alocação assistidos (scheduling prompt)

backlog priorizado vira cronograma por sprint que respeita capacidade real, dependências e marcos, e é recalculado quando uma restrição muda (what-if). o modelo propõe, o time valida estimativa e alocação

- aulas: 3.1 (cronograma vivo, tipos de dependência, caminho crítico, what-if, os 5 blocos do prompt), 3.2 (demo RouteWise, 5 armadilhas, checklist, ajuste dinâmico)
- caso do curso: RouteWise com time de 6, sprints de 2 semanas, MVP em 12 semanas (6 sprints), hardware IoT com lead time de 60 dias, demo pro Carlos no fim da sprint 3
- material oficial (input preenchido, output de referência com 3 what-ifs, estado do board): [modulo-03-cronograma-e-capacidade](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-03-cronograma-e-capacidade)

## fluxo

```mermaid
flowchart LR
    A["backlog<br/>priorizado,<br/>com effort"] --> C["scheduling<br/>prompt"]
    B["time,<br/>dependências,<br/>restrições"] --> C
    C --> D["cronograma<br/>por sprint,<br/>caminho crítico,<br/>riscos"]
    D --> E{"validação<br/>do time"}
    E -- ok --> F["cronograma<br/>versionado<br/>(V1, V2...)"]
    F -. "what-if" .-> C
```

## quando usar o prompt

arquivo: [`scheduling-prompt.md`](scheduling-prompt.md) (template principal + prompt de what-if)

- **usar quando:** o backlog já está refinado e priorizado (unidades 01 e 02), com effort estimado, e precisa virar plano de sprints: quando, por quem e em que condição cada história entra
- **entrada:** 4 blocos preenchidos: contexto do time (papel, senioridade, foco, capacidade real, duração da sprint, período total), backlog (`US-XX | título | effort | observações`), dependências conhecidas, restrições (datas fixas, marcos, feriados, capacidade reduzida)
- **saída:** 5 seções: cronograma por sprint (história, responsável, effort, capacidade utilizada), dependências mapeadas (declaradas e inferidas), caminho crítico, flags de risco, soluções de contorno
- **what-if:** segundo prompt do arquivo, na mesma sessão, depois do cronograma. descreve a mudança (hardware atrasa 4 semanas, dev sênior afastado na sprint 3, cliente antecipa 2 semanas) e recebe impacto nas datas, pelo menos 2 opções com trade-off e uma recomendação
- **não serve pra:** corrigir effort mal estimado (o cronograma é tão bom quanto a entrada), enxergar dependência de outro time ou de ambiente que não foi declarada, comprometer data sem passar pelo time
- **setup:** AI Studio, temperatura 0.3 (o slide aceita até 0.5): planejamento pede previsibilidade, não criatividade. o arquivo manda colar o template como mensagem do usuário. na demo, papel e regras de comportamento foram pro system instructions e os blocos preenchidos foram como mensagem

como ler as marcas da saída:

| marca | significa |
|---|---|
| `Fora do escopo do MVP` | a história não coube em nenhuma sprint com as restrições dadas. vem com o motivo |
| dependência candidata | o modelo inferiu a ligação porque duas histórias usam o mesmo componente. o time confirma |
| "alocada aqui por causa de..." | história empurrada pra sprint posterior por dependência ou blocker |
| `[NOME]: risco → impacto` | flag de risco: blocker ou dependência não resolvida, com o efeito no cronograma |

## glossário

| termo | o que é |
|---|---|
| scheduling prompt | template em 5 blocos (contexto do time, backlog, dependências conhecidas, restrições, output esperado) que põe o modelo no papel de gerente de projetos pra montar o cronograma |
| cronograma adaptativo | plano que se recalcula quando uma restrição muda. o contrário do estático, que nasce certo e fica obsoleto na primeira mudança |
| capacidade nominal e real | nominal é o que o time faria com 100% do tempo. real é 65% disso (o resto vai pra cerimônia, review, bug, suporte). na demo, 35 SP viram ~22 SP por sprint, e 18 na sprint com 2 feriados |
| overcommitment | planejar com 100% da capacidade. o primeiro imprevisto estoura a sprint e a conta chega em atalho, menos teste e débito técnico |
| dependência técnica | uma história só começa quando outra termina (quem consome a API espera a API) |
| dependência de recurso | duas histórias independentes disputam a mesma pessoa e não rodam em paralelo |
| dependência externa | fora do controle do time: hardware, fornecedor, aprovação regulatória, ambiente. não está no backlog e bloqueia mesmo assim |
| grafo de dependências | histórias como nós, precedências como ligações. o modelo monta pelo texto das stories e sugere ligações não declaradas (mapeamento preditivo) |
| caminho crítico | sequência de tarefas em que qualquer atraso atrasa a entrega final. na demo saíram dois: o do OKR (staging, US-01, US-03 parcial, demo) e o do hardware (pedido, 60 dias, US-09, US-04) |
| what-if | simulação de cenário: passa o cronograma e a restrição nova, recebe o impacto em cascata e as alternativas. mostra o custo de cada rota, quem decide é o gestor com o stakeholder |
| enabler | tarefa habilitadora que não é user story e destrava outras: pedido do hardware, setup de staging e CI/CD, mocks e contratos de API |
| blocker, lead time, marco | o que impede a história de começar · prazo entre pedir e receber (60 dias no hardware do caso) · data fixa de negócio que o cronograma tem que respeitar |
| solução de contorno | trabalho paralelo enquanto o blocker não resolve: mockar o sensor, fatiar a história e entregar a parte que não depende do hardware |
| planning poker, velocity | estimativa em consenso pelo time · pontos entregues por sprint no histórico. o effort do modelo é ponto de partida pra isso, não compromisso |
| SP, MVP, IoT, CI/CD | story points · minimum viable product (produto mínimo viável) · internet of things · continuous integration / continuous delivery |
| OKR, HiPPO | objectives and key results · highest paid person's opinion (decisão pela opinião de quem manda). RICE, WSJF e MoSCoW estão na [unidade 02](../02-priorizacao-de-backlog/README.md) |

## armadilhas e checklist (aula 3.2)

criar o cronograma cai de 1 dia pra 20 minutos, a validação continua toda do gestor. as 5 armadilhas do cronograma assistido:

| armadilha | o que fazer |
|---|---|
| capacidade uniforme superestimada | o modelo assume 40h cheias por semana. a real é 60 a 65%: usar 25 a 28h de dev efetivo por pessoa como base |
| dependência de ambiente invisível | staging, CI/CD e acesso a sistema externo não são user story e consomem o sênior no começo. declarar como tarefa técnica |
| estimativa sem validação técnica | o modelo não vê dívida técnica, curva de aprendizado nem velocity. effort é ponto de partida pro planning poker |
| senioridade igualada na distribuição | pode cair integração crítica no júnior. revisar história por pessoa: alocação sugerida é sugestão |
| sem marco de validação técnica | entrega sem integração testada quebra no deploy. pôr marco de integração antes de demo externa e release do MVP |

checklist antes de apresentar ao stakeholder:

1. refazer as datas com 65% de capacidade efetiva (descontar cerimônia e overhead)
2. levantar dependências de ambiente e infra e pôr como tarefas técnicas
3. planning poker de 30 min com as histórias da sprint 1 antes de comprometer
4. item com confidence de effort abaixo de 70% ganha buffer explícito na sprint

- replanejar: restrição nova vira conversa de ~15 min com o modelo (redistribui, recalcula o caminho crítico, aponta o marco afetado) no lugar de 4 a 8h de replanejamento manual
- versionar: guardar V1, V2, V3 do cronograma com o motivo de cada ajuste
- o modelo não sabe: dívida técnica, férias do sênior, padrões do cliente, dependência de outros times. o que fica só na cabeça do time vira surpresa, então vai pro contexto do prompt
- na demo: o modelo criou tarefas fora do backlog (pedido do hardware na semana 1, staging, mocks dos sensores), fatiou o US-03 (score parcial só com GPS, completo quando o acelerômetro chegar) e deixou o US-02 fora do MVP (34 SP não cabem em 22, e ele depende do hardware e de 30 dias de histórico)

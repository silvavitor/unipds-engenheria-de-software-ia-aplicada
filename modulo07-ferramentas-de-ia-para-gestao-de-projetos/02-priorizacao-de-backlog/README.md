# 02 · priorização inteligente de backlog (backlog scorer)

backlog de user stories + contexto de negócio vira ranking com RICE e WSJF, justificativa por item e flags do que resolver antes. troca a opinião de quem manda por número rastreável. a decisão continua com as pessoas

- aulas: 2.1 (HiPPO, RICE, WSJF, MoSCoW), 2.2 (demo do scorer, armadilhas e curadoria), 2.3 (calibração com dado real ou por analogia)
- caso do curso: 6 stories do RouteWise. OKR do Carlos: sinistros por excesso de velocidade de 7 para 5 até set/2026. sensores IoT com lead time de 60 dias
- material oficial (backlog de entrada, outputs sem e com calibração): [modulo-02-priorizacao-de-backlog](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-02-priorizacao-de-backlog)

## fluxo

```mermaid
flowchart LR
    A["backlog de<br/>user stories"] --> B{"MoSCoW:<br/>entra no ciclo?"}
    B -.-> X["não entra:<br/>won't have,<br/>fica registrado"]
    B --> C["backlog scorer<br/>(RICE + WSJF)"]
    K["contexto: OKR,<br/>restrições,<br/>calibração"] --> C
    C --> D["ranking,<br/>justificativas<br/>e flags"]
    D --> E["curadoria,<br/>depois<br/>ranking pro<br/>stakeholder"]
```

## quando usar o prompt

arquivo: [`backlog-scorer-prompt.md`](backlog-scorer-prompt.md) (template preenchido a cada sessão, não é system prompt fixo)

- **usar quando:** tem mais story do que capacidade e a ordem precisa ser defendida com número (planning, stakeholder dizendo que tudo é prioridade 1)
- **antes:** passar o MoSCoW e tirar do ciclo o que é won't have, pra não pontuar o que não vai entrar
- **entrada:** bloco `CONTEXTO DE NEGÓCIO` (OKR com métrica, prazo e baseline, perfil da empresa, restrições) + user stories completas com critérios de aceite
- **saída:** tabela RICE, tabela WSJF, ranking combinado (desempate pelo maior cost of delay), justificativa de impact e confidence por item, flags
- **flag:** sai com confidence abaixo de 70%, dependência técnica não resolvida ou effort que parece subestimado. cada uma vira um card curto de investigação ("o bloqueador foi resolvido?"), não é motivo pra descartar o item
- **variante:** várias sessões no mesmo projeto: contexto fixo em system instructions e só o backlog na mensagem
- **como âncora:** rodar antes da sessão de estimativa e levar como ponto de partida do time, não como verdade
- **no impasse:** descrever o debate pro modelo. o desempate costuma vir da precisão que a pergunta exige de cada lado
- **não serve pra:** fechar o effort (não conhece a velocidade do time), enxergar dependência que não está escrita, decidir sozinho
- **setup:** AI Studio, temperatura baixa (0.2 a 0.3 nas demos) pra resultado estável e auditável

## quando usar cada método

| método | fórmula | pergunta que responde | usar quando |
|---|---|---|---|
| MoSCoW | must, should, could, won't have | o que nem entra na disputa agora? | sempre primeiro, como filtro antes de pontuar |
| RICE | `(reach × impact × confidence) ÷ effort` | o que dá mais valor pelo esforço? | tem dado concreto de reach, base de usuários bem definida, prioridade não depende de prazo externo |
| WSJF | `cost of delay ÷ job size` | o que não pode esperar? | urgência pesa: prazo regulatório, release fixo, risco que cresce com o tempo |

- `cost of delay = valor de negócio + criticidade temporal + redução de risco`, cada um de 1 a 10. job size também de 1 a 10
- escalas do RICE: impact 3 massivo, 2 significativo, 1 médio, 0.5 baixo, 0.25 mínimo. confidence 100% evidência sólida, 80% indicador razoável, 50% intuição, abaixo disso é especulação (coletar dado antes). effort em pessoa-mês
- exemplo de RICE: alerta de velocidade `140 × 2 × 0.9 ÷ 1 = 252` contra relatório de cores `5 × 0.25 × 0.8 ÷ 0.75 = 1.3`
- exemplo de WSJF: alerta de velocidade `(8 + 9 + 3) ÷ 1 = 20` contra manutenção preditiva `(6 + 7 + 5) ÷ 3 = 6`
- os dois não se excluem: calcular os dois e usar o consenso como desempate. ranking diferente não é erro, é pergunta diferente (a carga refrigerada sobe no WSJF por causa da ANVISA)

## glossário

| termo | o que é |
|---|---|
| HiPPO | highest paid person's opinion: ganha quem tem mais hierarquia na sala, não quem tem dado |
| RICE | reach (quantos a feature afeta no período, só o grupo dela e não a base toda), impact (escala fixa), confidence (% de confiança nas estimativas), effort (esforço do time todo, com dependência, teste e homologação) |
| WSJF | weighted shortest job first: primeiro o que custa mais adiar e é menor de fazer |
| cost of delay (CoD) | custo do atraso: quanto se perde por não entregar agora. BV (business value) + TC (time criticality) + RR (risk reduction ou opportunity enablement) |
| job size | tamanho relativo do trabalho |
| MoSCoW | must have (sem isso o produto não cumpre o objetivo), should have (importante, mas funciona sem), could have (se sobrar capacidade), won't have (fora deste ciclo, fica registrado pra reavaliar) |
| OKR | objectives and key results: objetivo com resultado mensurável. é a âncora do impact, e OKR vago dá score impreciso |
| backlog scorer | o prompt da unidade: faz o papel de PM sênior, calcula RICE e WSJF e levanta flags |
| flag | aviso de incerteza ou bloqueio a tratar antes de priorizar |
| calibração | trocar estimativa genérica por evidência (dado real, benchmark, analogia) |
| estimativa por analogia | sem dado interno, usar o número de um produto ou empresa parecida. o confidence cai e a fonte fica explícita |
| cold start | projeto novo, sem histórico de uso pra sustentar reach e impact |
| lead time | prazo de entrega (aqui, 60 dias dos sensores) |
| outras siglas | NPS (net promoter score), ROI (return on investment), MVP (minimum viable product), SP (story points), IoT (internet of things), pm (pessoa-mês) |

## calibração (aula 2.3)

| fonte | calibra | cuidado |
|---|---|---|
| analytics (Mixpanel, Amplitude) | reach | passar 3 ou 4 números por feature, não o CSV inteiro |
| pesquisa com usuário (NPS, entrevista) | impact | intenção declarada não é adoção real: informar a taxa de adoção esperada |
| financeiro (custo de suporte, receita incremental, custo de não conformidade) | impact e cost of delay | é o argumento de ROI pro executivo |

- fontes se contradizem (pouco uso no analytics, "crítico" na pesquisa): o modelo baixa o confidence e levanta flag. investigar antes de priorizar, pode ser UX ruim e não falta de interesse
- projeto novo: benchmark de domínio, contexto específico (segmento, porte, região), tickets de suporte do legado. confidence menor, mas honesto
- projeto em operação: dado demais, escolher o relevante. janela de 90 dias. dado anterior a mudança de produto não representa
- demo dos alertas de velocidade: sem calibração `reach 140, confidence 100%, RICE 420`. com analogia (frota similar de 200 veículos) `reach 1.288 acessos/mês, confidence 80%, RICE 3.091`. o confidence caiu porque o modelo assumiu que é analogia

## curadoria antes de levar o ranking (aula 2.2)

1. o reach veio de dado real ou o modelo estimou? ele está no numerador, erro aqui distorce tudo
2. tem dependência entre itens que o modelo não viu (outro time, legado, hardware)?
3. item com confidence acima de 80% tem evidência sólida ou só estava bem descrito?
4. os itens com flag foram revistos com o time técnico antes de serem descartados?

- confidence alto não é viabilidade: mede a confiança na estimativa, não se dá pra entregar agora
- ignorar flag custa caro: story que depende de sensor entra na sprint, para no meio e volta semanas depois

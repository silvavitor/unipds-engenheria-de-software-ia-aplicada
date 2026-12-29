# 04 · estimativas e previsões (probability forecast)

prazo deixa de ser uma data e vira probabilidade: 3 pontos por história, PERT pra ponderar e Monte Carlo pra chegar em P50, P85 e P95. o número não fica mais preciso, a conversa com o stakeholder é que fica honesta: sai "qual é a data?", entra "quanto risco de atraso a gente aceita?"

- aulas: 4.1 (viés de otimismo, 3 pontos, PERT, Monte Carlo e percentis, lead time e cycle time), 4.2 (demo RouteWise, comunicação por audiência, erros comuns)
- caso do curso: 4 histórias do MVP RouteWise, duas delas presas ao hardware que só chega na semana 9
- material oficial (output de referência, scripts de Monte Carlo soltos em JS e Python): [modulo-04-estimativas-e-previsoes](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-04-estimativas-e-previsoes)

## fluxo

```mermaid
flowchart LR
    A["3 pontos<br/>por história<br/>(O, M, P)"] --> B["prompt: PERT,<br/>variância, top 3<br/>de incerteza"]
    A --> C["script: Monte Carlo<br/>(P50, P85, P95)"]
    B --> E{"P85 cabe<br/>no prazo?"}
    C --> E
    E -- sim --> F["comunica prazo<br/>com nível<br/>de confiança"]
    E -- não --> G["corta escopo,<br/>aumenta capacidade<br/>ou renegocia"]
```

## quando usar o prompt

arquivo: [`probability-forecast-prompt.md`](probability-forecast-prompt.md) (parte 1: prompt pro AI Studio. parte 2: script de Monte Carlo em JS e Python)

- **usar quando:** o backlog está priorizado e o cronograma montado (unidades 02 e 03), antes de prometer prazo pro stakeholder ou pro cliente
- **entrada:** por história, `ID | título | O | M | P | observações`, em semanas, só do que entra no MVP (o que foi cortado na priorização ou está bloqueado além do horizonte fica fora). mais o nº de devs em paralelo e o fator de paralelismo efetivo
- **saída:** tabela PERT (estimativa, variância, desvio padrão, status) com o raciocínio do cálculo, totais do projeto, top 3 histórias com maior incerteza e a ação pra reduzir cada uma (spike, PoC, mock), e a comunicação pra 4 audiências
- **Monte Carlo fica fora do LLM:** o prompt proíbe. modelo de linguagem não sorteia número, só aproxima um resultado que parece estatístico. os percentis saem do script da parte 2 (console do navegador com F12, ou Python), alimentado com os mesmos 3 pontos
- **o script da demo** modela 2 trilhas: software desde a semana 1 e hardware a partir da semana 9. o projeto termina quando a mais lenta termina. pra outro backlog, trocar as histórias e as trilhas
- **não serve pra:** garantir data, cobrir risco que ficou fora do modelo (fornecedor atrasar), consertar 3 pontos mal levantados
- **setup:** AI Studio, colar a parte 1 com os campos `[PREENCHER]` preenchidos, temperatura 0.2. é cálculo: a saída tem que se repetir entre sessões

como ler as marcas da saída:

| marca | significa |
|---|---|
| `Alta Incerteza` | desvio padrão da história maior que 30% do PERT dela |
| alerta de viés de otimismo | pessimista menor que 1,5x o mais provável. o modelo questiona se o P está subestimado |

## quando usar cada método

| método | fórmula | quando usar | cuidado |
|---|---|---|---|
| estimativa de 3 pontos | O (otimista), M (mais provável) e P (pessimista) por história | sempre, no lugar da estimativa pontual (um número só, que esconde a incerteza) | O é o mínimo realista, não o tempo mágico. P é o pior caso plausível, não a catástrofe |
| PERT | `(O + 4M + P) / 6`. variância `((P - O) / 6)²`, desvio padrão `(P - O) / 6` | estimar cada história e ver onde está a incerteza (maior variância) | assume distribuição beta. se quando dá errado leva 10x, pedir log-normal |
| Monte Carlo | sorteia a duração de cada história, soma respeitando dependências, repete 10.000 vezes e conta quantas simulações terminam até cada prazo | saber a chance de o projeto inteiro fechar no prazo | só enxerga a incerteza que entrou no modelo |

| percentil | significa | quando usar |
|---|---|---|
| P50 | mediana: metade das simulações termina até ali | análise interna. prometer o P50 é aceitar 50% de chance de atraso |
| P85 | 85% das simulações terminam até ali | prazo pra comunicar ao cliente. sobram 15% de chance de atrasar |
| P95 | só 5% passam dali | compromisso de alto risco: multa contratual, impacto regulatório |

- totais no prompt: soma dos PERT = esforço sequencial. dividido pelo fator de paralelismo = tempo corrido. desvio padrão agregado = raiz da soma das variâncias
- exemplo: O=2, M=3, P=5 dá PERT de 3,2 semanas, não as "3 semanas" ditas na reunião. somada em 20 histórias, essa diferença é o atraso
- RouteWise: PERT total de 12,5 semanas, P50 12,5, P85 13,1, P95 13,4. o cronograma da unidade 03 previa 12, abaixo do P50. recomendação: comprometer 13

## glossário

| termo | o que é |
|---|---|
| viés de otimismo (planning fallacy) | falácia do planejamento, de Kahneman e Tversky: subestimar tempo, custo e complexidade de forma sistemática. nem time experiente escapa |
| inside view, outside view | inside = estimar olhando só este projeto. outside = olhar quanto projetos parecidos levaram de fato. a outside reduz o viés |
| PERT | program evaluation and review technique: média ponderada dos 3 pontos, com peso 4 no mais provável |
| variância, desvio padrão | dispersão da estimativa. quanto mais longe o O do P, maior a incerteza da história |
| lead time, cycle time | lead = tempo total da história, de entrar no backlog até done, com fila. cycle = desenvolvimento ativo, sem fila. lead menos cycle = fila: se o lead sobe e o cycle não, o problema é fila, não desenvolvimento. o histórico de entrega é a entrada ideal da simulação |
| restrição externa | lead time de fornecedor, aprovação, compra. é espera de calendário, não esforço: entra no modelo à parte, como data fixa |
| fator de paralelismo | divisor que leva do esforço sequencial ao tempo corrido (2 devs com dependências = 1,7 no exemplo) |
| distribuição beta, log-normal, triangular | beta é a que o PERT assume. log-normal representa cauda pesada à direita. triangular é a que o script sorteia |
| spike, PoC | investigação técnica curta e proof of concept (prova de conceito): reduzem incerteza antes do desenvolvimento |
| MVP, SLO | minimum viable product (só as histórias do MVP entram na simulação) · service level objective (percentil de prazo funciona como percentil de latência) |

## erros comuns e limites (aula 4.2)

os 5 problemas da estimativa probabilística:

| problema | o que fazer |
|---|---|
| pessimista encolhido por pressão social (ninguém quer parecer lento) | estimar individualmente antes do grupo. perguntar "que coisa técnica faria isso levar o dobro?" em vez de "quanto tempo você acha?" |
| distribuição errada | se o histórico mostra cauda pesada, trocar a beta do PERT por log-normal |
| P85 tratado como prazo garantido | os 15% que sobram podem estourar por semanas. ter plano de contingência e folga |
| estimativa nunca calibrada | guardar estimado x realizado das últimas entregas e ajustar os pessimistas. sem isso os 3 pontos são hipótese |
| stakeholder insiste em uma data só | toda data carrega um nível de confiança implícito. devolver a pergunta: que chance de atraso é aceitável? |

- lixo entra, lixo sai: pessimista inflado (incêndio em vez de azar normal) infla os intervalos. o resultado vale o quanto os 3 pontos são honestos
- Monte Carlo só simula a incerteza modelada. no RouteWise, P50 e P95 ficaram a menos de 1 semana porque a chegada do hardware entrou como data fixa, não porque o projeto é previsível. se o fornecedor atrasar, recalcular tudo. risco externo se trata fora da simulação: homologar fornecedor antes, aprovar orçamento cedo, plano de contingência
- P85 além do prazo combinado é problema de escopo ou capacidade: cortar escopo, aumentar capacidade ou renegociar. escolher entre P50 e P85 é decisão de tolerância a risco e tem que ser explícita
- mesma análise, 4 comunicações: time técnico (variância, onde fazer spike), gestor de produto (prazo com nível de confiança, o que mais pesa), executivo (prazo, risco e o que aprovar), cliente (previsão e o que pode mexer nela, sem jargão)

# 08 · governança, compliance e qualidade (compliance checklist + Danger.js)

regra de conformidade sai do documento que alguém precisa lembrar de seguir e vira verificação automática no fluxo. a IA gera o checklist do evento a partir do contexto e o dangerfile que roda em todo PR. quem decide como mitigar continua sendo o gerente

- aulas: 8.1 (governança como código, rastreabilidade, Danger.js, checklist dinâmico), 8.2 (demo do checklist de deploy e do dangerfile, como vender pro time, 5 problemas a evitar)
- caso do curso: primeiro deploy em produção do módulo de alertas de velocidade do RouteWise. 140 veículos, 97 atendidos e 43 de fora pelo BUG-S4-10 (rastreador v1). dado de localização de motorista cai na LGPD
- material oficial (outputs de referência, template do Danger em JS e Python, mocks de PR, guia da demo): [modulo-08-governanca-e-compliance](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-08-governanca-e-compliance)

## fluxo

```mermaid
flowchart LR
    A["contexto<br/>do evento"] --> B["compliance<br/>checklist<br/>prompt"]
    B --> C["checklist<br/>do evento"]
    C --> D{"curadoria<br/>do gerente"}
    D --> E["go ou no-go<br/>do evento"]
    F["PR aberto"] --> G["Danger no CI<br/>(dangerfile)"]
    G --> H["comentário no PR:<br/>fail trava o merge,<br/>warn só avisa"]
    C -. "regra objetiva<br/>vira código" .-> G
```

## quando usar o prompt

arquivo: [`compliance-checklist-prompt.md`](compliance-checklist-prompt.md) (template de checklist dinâmico)

- **usar quando:** antes de um evento de risco: deploy em produção (primeira release ou incremental), mudança de escopo em sprint, decisão de arquitetura, fim de sprint com bug crítico aberto
- **entrada:** tipo de evento + contexto do projeto (funcionalidade, sistemas envolvidos, dado sensível, legislação, quem aprova, histórico de incidentes)
- **saída:** checklist em 3 categorias, bloqueadores primeiro, teto de 14 itens (a demo gerou 13). com dado sensível (LGPD, GDPR) sempre vem 1 bloqueador de consentimento e 1 informativo de registro de tratamento
- **o contexto é o que muda o resultado:** o BUG-S4-10 no histórico virou bloqueador próprio (deixar visível que 43 veículos não são monitorados). checklist genérico não teria esse item
- **variação (Danger):** descrever as regras em linguagem natural e pedir o `dangerfile.js`. não tem arquivo de prompt pra isso no material. a demo pediu 4 regras: card do Jira, 2 aprovadores em GPS, queda de cobertura, PR grande
- **não serve pra:** decidir a mitigação (custo x benefício é do gerente), aplicar direto sem curadoria, gerar checklist sem contexto (se faltar informação, o modelo pede)
- **setup:** AI Studio, com os 2 blocos `[PREENCHER]` do template preenchidos (tipo de evento e contexto do projeto). a demo rodou no Gemini 3.1 Pro Preview com temperatura 0.3

categorias da saída:

| categoria | o que é | limite |
|---|---|---|
| bloqueadores | impedem o evento se não estiverem ok. cada um com etiqueta (`[Técnico]`, `[Legal]`, `[Segurança]`, `[Operacional]`, `[Aprovação]`) e critério objetivo de "passou": "cobertura > 80% confirmada no CI", não "testes passando" | 5 |
| verificações operacionais | não bloqueiam, mas viram risco se ignoradas | 5 |
| informativos | registros obrigatórios pra auditoria, não são checagens | 4 |

## quando usar cada método

| método | o que faz | quando usar | cuidado |
|---|---|---|---|
| checklist dinâmico (prompt) | gera as verificações de um evento a partir do contexto, pra gente conferir e aprovar | evento pontual que pede julgamento: deploy, mudança de escopo, decisão de arquitetura | passa por curadoria e corte antes de usar |
| Danger no CI (dangerfile) | roda regras fixas em todo PR, comenta o resultado e pode travar o merge | regra objetiva e repetível: card do Jira, aprovadores, tamanho, cobertura | regra que trava demais acaba desligada |

o que o dangerfile do curso checa:

| regra | tipo | critério |
|---|---|---|
| card do Jira | `fail` | título ou descrição do PR com `ROUTEWISE-NNN` |
| aprovadores em arquivo crítico | `fail` | PR que toca caminho crítico (`src/integrations/gps`, `src/api/routes`...) pede 2 aprovações |
| tamanho do PR | `warn` | acima de 500 linhas alteradas |
| cobertura de testes | `warn` | queda acima de 5 pontos percentuais. o Danger não calcula cobertura, só lê o relatório que o CI gerou |
| descrição do PR | `warn` | menos de 30 caracteres |

- como roda: no CI, a cada PR aberto ou atualizado (GitHub Actions, GitLab CI, Azure DevOps), o Danger lê o `dangerfile.js` e comenta o resultado no PR. no material oficial tem o template em JS (`danger-config-template.js`) e o equivalente em Python (`danger-config-routewise.py`), que roda local sem CI nem token: `python danger-config-routewise.py --local` (somar `--mock pr-mock-falhas.json` pra ver o PR que falha). passo a passo no `guia-demo-danger.md`
- regra de ouro: começar com `warn` e migrar pra `fail` quando o time internalizou a regra e a taxa de aviso caiu. severidade é calibragem do time: no slide 8.1 o exemplo genérico trata queda de cobertura como falha e mudança em integração como aviso, a demo fez o contrário

## glossário

| termo | o que é |
|---|---|
| governança como código | governance as code. regra de conformidade escrita como código e verificada sozinha em cada PR, deploy ou mudança de status. regra não seguida trava o pipeline. mesma virada da infraestrutura como código (Terraform) |
| compliance | conformidade com lei, norma e política interna da empresa |
| checklist dinâmico | checklist gerado pro tipo de mudança e pro contexto do projeto, no lugar da lista fixa de 40 itens que ninguém lê com atenção |
| rastreabilidade (trilha de auditoria) | cadeia requisito > card do Jira > PR > commit > aprovação > deploy. responde "por que esse código está aqui?" sem procurar em 3 sistemas |
| Danger.js, dangerfile | ferramenta open source que roda regras de conformidade em cada PR dentro do CI. o dangerfile (`dangerfile.js`) é o arquivo com as regras |
| `fail`, `warn`, `message` | funções do Danger: bloqueia o merge (via branch protection do GitHub), avisa sem bloquear, só informa |
| falso negativo de segurança | ausência de alerta lida como "está tudo certo" quando o veículo nem é monitorado (os 43 com rastreador v1) |
| sign-off, rollback, feature flag, runbook | aprovação formal registrada · volta pra versão anterior · chave que liga e desliga funcionalidade sem novo deploy · roteiro operacional |
| LGPD, GDPR, SOC 2, RoPA | lei geral de proteção de dados · general data protection regulation (lei europeia) · system and organization controls 2 (auditoria de controles de segurança) · record of processing activities (registro das operações de tratamento, art. 37 da LGPD) |
| CI/CD, TLS, APNs, FCM, DBA | continuous integration / continuous delivery (integração e entrega contínuas) · transport layer security (criptografia em trânsito) · Apple push notification service · Firebase cloud messaging · database administrator |

## cuidados na adoção (aula 8.2)

| problema | o que fazer |
|---|---|
| checklist grande demais (fadiga de conformidade): com 25 itens o time marca tudo ok sem ler | cortar pra no máximo 10 itens: 3 a 4 bloqueadores + verificações |
| regra do Danger restritiva demais: se falha em 30% dos PRs, é desligada em uma semana | começar com `warn`, virar `fail` quando a taxa de aviso cair |
| rastreabilidade que ninguém audita (conformidade de teatro) | revisão mensal de 30 min do histórico de checks do Danger |
| checklist que não evolui com o projeto | versionar como código: template base no repositório + contexto de cada evento |
| automação sem sinal de sucesso | mensagem de sucesso no dangerfile ("todas as verificações passaram") |

- como vender pro time: não é "precisamos de conformidade". é: protege o dev (PR que passou no Danger tem evidência de que seguiu o processo), tira trabalho manual, poupa o time na auditoria e encurta o onboarding
- a IA aponta o risco, a mitigação é decisão do gerente: na demo, a tag visual pros 43 veículos abriria escopo de interface na reta final, então virou comunicado aos gestores + registro nas release notes, com a tag pra uma entrega seguinte
- regra por nome de arquivo é frágil: `includes('gps')` pega pasta de teste (`gps-mock/`) e para de valer sem aviso se o módulo virar `telemetry/`. a segunda versão lê os caminhos críticos de um arquivo de configuração (`danger.config.json`)

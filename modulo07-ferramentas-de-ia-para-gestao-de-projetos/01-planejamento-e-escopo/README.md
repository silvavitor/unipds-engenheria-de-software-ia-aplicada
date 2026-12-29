# 01 · planejamento e escopo com IA (requirements copilot)

transcrição de discovery vira backlog estruturado (épicos, user stories, critérios de aceite), com as dúvidas marcadas em vez de inventadas. o modelo rascunha, quem aprova é o analista

- aulas: 1.1 (por que o gargalo é o requisito), 1.2 (anatomia do prompt e pipeline), 1.3 (curadoria do output)
- caso do curso: RouteWise, plataforma de frota da Conecta Cargas (140 veículos), stakeholder Carlos
- material oficial (transcrição, output de referência, CSV do Jira): [modulo-01-planejamento-e-escopo](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo07-ferramentas-de-ia-para-gestao-de-projetos/modulo-01-planejamento-e-escopo)

## fluxo

```mermaid
flowchart LR
    A["transcrição<br/>de discovery"] --> B["requirements<br/>copilot"]
    B --> C["mapa de domínios<br/>+ confiança"]
    B --> D["user stories<br/>(INVEST + Gherkin)"]
    C --> E{"curadoria<br/>humana"}
    D --> E
    E --> F["aprovado:<br/>card no Jira"]
    E --> G["dúvida: volta<br/>pro stakeholder"]
```

## quando usar o prompt

arquivo: [`requirements-copilot-system-prompt.md`](requirements-copilot-system-prompt.md) (system prompt, v1.2)

- **usar quando:** saiu de uma reunião de discovery ou kickoff (ou chegou e-mail, briefing, nota de voz) e isso precisa virar backlog
- **entrada:** transcrição bruta + bloco `CONTEXTO DE PROJETO` do prompt preenchido (domínio, perfis, legado, restrições, compliance, prazo, glossário)
- **saída:** 9 seções: mapa de domínios, stakeholders, épicos, user stories, perguntas em aberto, flags de risco, cards pro Jira, dependências não declaradas, diagrama Mermaid
- **modo rápido:** escrever `modo rápido` antes do input. entrega só stories, perguntas em aberto e cards. serve pra iteração curta ou input ainda preliminar
- **transcrição ruim** (interrupção, frase solta): pedir primeiro só o mapa de domínios e ver o que tem cobertura
- **não serve pra:** decidir viabilidade técnica, quebrar em tasks, aprovar requisito sem revisão
- **setup:** AI Studio > system instructions > colar > salvar como Gem. a demo rodou com temperatura 0.3. o prompt é versionado no git como código (v1.0, v1.1 depois da curadoria...)
- **outras plataformas** (Claude, ChatGPT, Ollama): `nota-adaptacao-modelos.md` no material oficial. modelo local pequeno (7B a 13B) ignora seções do prompt

como ler as marcas da saída:

| marca | significa |
|---|---|
| `[AMBIGUIDADE]`, `[A CONFIRMAR COM STAKEHOLDER]` | termo vago ou número que ninguém deu. vira pergunta em aberto |
| `[INVEST-FAIL: X]`, `[BLOQUEADA: motivo]` | story reprovada no INVEST, não gera card |
| `[INCOMPLETA]` | faltou papel, ação ou resultado na story |
| `[ANTI-PADRÃO: tipo]` | voz passiva sem sujeito, resultado não verificável, escopo infinito, requisito duplo (A e B na mesma story), dependência circular |
| `[CONFLITO]`, `[VALIDAR COM EQUIPE]` | stakeholders discordam (o modelo não resolve), ou só um deles citou o requisito |
| `[MANUAL-ONLY]` | critério de aceite que não dá pra automatizar |

## glossário

| termo | o que é |
|---|---|
| requirements copilot | LLM com system prompt fazendo o papel de analista sênior de requisitos. copiloto e não assistente: acelera e estrutura, o piloto continua sendo o analista |
| system prompt | contrato de comportamento do modelo. serve pra reduzir variabilidade, não pra dar criatividade. calibrado pro domínio vira pipeline reutilizável (prompt-as-a-service) |
| user story | `como [papel específico], quero [ação], para que [resultado mensurável]`. nunca "usuário" genérico: sem papel não dá pra rastrear nem priorizar |
| INVEST | independent, negotiable, valuable, estimable, small, testable. checklist de qualidade da story antes de entrar em sprint |
| Gherkin | critério de aceite em `dado` (estado), `quando` (um evento), `então` (resultado verificável). proibido "corretamente", "rápido", "adequadamente". mínimo: caminho feliz + edge case |
| épico, feature, user story, task | hierarquia de escopo (WBS). épico = capacidade de negócio (2 a 8 semanas), feature = unidade entregável do épico, story = fatia de sprint (até 8 story points), task = implementação (o copilot não desce até aqui) |
| protocolo de ambiguidade | diante de termo vago, o modelo marca e pergunta em vez de inventar valor |
| viés de completude | tendência do LLM de preencher lacuna com valor plausível ("em tempo real" vira "200ms") |
| termo pseudo-específico | parece preciso e não é: "em tempo real" pode ser 100ms ou 5s, infraestruturas bem diferentes |
| mapa de domínios | áreas de negócio da conversa, cada uma com confiança. confiança baixa mede a conversa, não o modelo: é a pauta da próxima reunião |
| rastreabilidade | toda story aponta pra um trecho da transcrição. sem origem, é candidata a alucinação |
| gold plating | escopo a mais que parece útil e ninguém pediu |
| DoR | definition of ready: o que a story precisa ter pra entrar em sprint (aqui, INVEST validado) |
| LGPD, SLA, WBS | lei geral de proteção de dados · service level agreement (acordo de nível de serviço) · work breakdown structure (decomposição hierárquica do escopo) |

## curadoria (aula 1.3)

output bem formatado não quer dizer conteúdo certo. os 4 tipos de alucinação em requisito:

| tipo | exemplo | quem resolve |
|---|---|---|
| especificação inventada | "em tempo real" virou "latência < 200ms" | analista, relendo a transcrição |
| dependência não mapeada | "exportar pro RH" sem saber se o RH tem API, formato, SLA | infra ou o dono da integração |
| viabilidade técnica silenciosa | "detecção por machine learning" sem dado histórico nem infra | arquiteto ou tech lead |
| gold plating | pediu alerta de velocidade, veio dashboard e 3 limiares | gerência, tech lead e negócio |

checklist antes de aprovar:

1. é viável na arquitetura de hoje (ou no que o orçamento cobre)?
2. tem exposição de compliance ou LGPD (dado pessoal, localização, comportamento)?
3. cria dependência não mapeada? se sim, não entra em sprint

- teste rápido: cada linha do critério de aceite tem um trecho correspondente na fala do stakeholder?
- correção que muda o que foi prometido ao stakeholder passa por ele. a que só muda a redação vai direto pro log
- log de curadoria: o que o modelo gerou, o que foi corrigido e por quê. erro que se repete vira ajuste no prompt (muita especificação inventada = protocolo de ambiguidade frouxo)
- o modelo não tem como saber: limite da arquitetura interna, SLA e rate limit de sistema externo, auditoria em curso, restrição de contrato

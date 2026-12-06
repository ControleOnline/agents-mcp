# Documentation Governance

## Overview

Governanca da documentacao tecnica e de tutorial no ecossistema ControleOnline.

## Trilhas

- `agent:tutorial-assistant` — ajuda pratica para cliente final (MediaWiki / Central de Ajuda)
- `agent:technical-documenter` — wiki tecnica/negocio por projeto (GitHub Wiki + `docs/technical/`)

## Fila compartilhada (sem ProjectV2)

Ambas as trilhas usam `agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md`:

- sem ProjectV2;
- uma issue por execucao;
- org inteira se o prompt nao restringir;
- labels `agent:<papel>` (qualquer status) e `agent:<papel>:done`.

## Autonomia dos documentadores

Os documentadores sao **autonomos**: nao esperam o Manager nem outro agente
para comecar e nao dependem de task criada por terceiros.

1. **Fonte de trabalho = producao.** Em cada rodada o documentador verifica o
   que entrou em producao e ainda nao esta documentado: releases e tags
   recentes, RCs promovidas para `master`, publicacoes recentes e issues
   `Done`/`closed` sem `agent:<papel>:done`. As labels de solicitacao
   `agent:<papel>` continuam valendo como pedido explicito e tem precedencia.
   So documenta o que esta comprovadamente em producao; o que ainda esta em
   `dev`, `staging` ou RC nao publicada fica fora.
   **Pre-requisito de UX e Design:** so entra issue publicada que ja tenha
   `agent:ux:accepted` **e** `agent:design:accepted`. UX e Design revisam
   depois da publicacao, de forma autonoma; sem as duas aprovacoes (ou com
   ajuste pedido por eles) a issue espera, inclusive com pedido `agent:<papel>`.
2. **Cria a propria task de execucao** de documentacao, ligada a issue/release
   de origem, antes de editar qualquer pagina (uma task por entrega documentada;
   reutiliza a task aberta se ja existir para a mesma origem).
3. **Documenta** seguindo a skill do papel e
   `agents/skills/controleonline/shared-documentation-rich-layout/SKILL.md`.
4. **Envia para revisao do Manager** ao concluir: publica, comenta na issue de
   origem com os links, aplica `agent:<papel>:done`, remove `agent:<papel>` e
   encaminha a task de execucao ao Manager para revisao, com o checklist de
   entrega preenchido.

## Revisao do Manager

O Manager **nao inicia** documentacao e nao cria tasks documentais; ele
**revisa** as tasks que os documentadores encaminham.

- **Aprova:** checklist de `shared-documentation-rich-layout` atendido e
  paginas conferidas no destino → registra a aprovacao na task e a encerra.
- **Devolve:** comenta na task e na issue de origem o que corrigir (objetivo,
  com pagina/secao), remove `agent:<papel>:done`, recoloca `agent:<papel>` e
  devolve a task ao documentador. A devolucao tem precedencia na proxima
  rodada do documentador.
- A revisao nao reescreve a pagina no lugar do documentador, salvo dado
  sensivel exposto, que o Manager remove na hora.
- A revisao documental nao bloqueia `Done` nem publicacao de produto.

## Technical Documenter

O `technical-documenter` **cria e atualiza** a wiki tecnica dos repositorios afetados pela tarefa.

- **Nao aprova** e **nao recusa** tarefas.
- Labels: `agent:technical-documenter` / `agent:technical-documenter:done`.
- Issues `closed` sem `:done` tambem sao elegiveis, desde que tenham `agent:ux:accepted` + `agent:design:accepted`.
- Multi-repo: documentar todos os afetados; links cruzados preferiveis.
- Navegacao humana: Home da wiki por categoria + `AGENTS.md` como ponte.
- A wiki de cada repositorio fica versionada como submodulo `docs/wiki` (`<repo>.wiki.git`, branch `master`); documentacao vai sempre para a wiki e o ponteiro do submodulo e atualizado na branch da task. Substitui a regra antiga de nao usar submodulo `docs/wiki`. Padrao completo: `agents/skills/controleonline/shared-repository-repository-standard/SKILL.md`.

## Tutorial Assistant

O `tutorial-assistant` **cria e atualiza** documentacao **publica** para cliente final.

- **Nao aprova** e **nao recusa** tarefas.
- Labels: `agent:tutorial-assistant` / `agent:tutorial-assistant:done`.
- Destino: MediaWiki `https://ajuda.controleonline.com/` via **API** (`api.php`).
- Credenciais de runtime: referencia no Google Drive (`wiki.json` com `host`, `user`, `password`) — nunca versionar no Git.
- Nao versionar paginas `.wiki` nem imagens publicas no Git.
- E-mail `todos@controleonline.com` so apos publicacao validada, com links publicos.

As labels `tutorial-assistant:accepted` / `tutorial-assistant:rejected` **nao** fazem parte deste fluxo.

## Layout rico

Toda pagina documental segue
`agents/skills/controleonline/shared-documentation-rich-layout/SKILL.md`
(Mermaid, carrossel/galerias, kit de layout, PDF, acessibilidade e mobile).

## Seguranca

Toda publicacao documental deve obedecer `agents/skills/controleonline/shared-security-security-guardrails/SKILL.md`.

## Fonte completa

Detalhes operacionais por papel ficam em `agents/skills/controleonline/by-role-<role>-README/SKILL.md` e nos `agents/roles/*/agent.md` correspondentes.

## Handoff apos dual-gate / publish (anti-furo)

Para **nao furar** a documentacao no caminho ate `Done`/`master`:

1. **DevOps** (publish `staging`→`master`): ao mover filhas de produto para `Done`, se ainda nao houver `:done` documental, **aplica** `agent:technical-documenter` e/ou `agent:tutorial-assistant` (solicitacao). Nunca inventa `:done`. Ver `master-publication.md`.
2. **Manager** (P7 higiene): `Done`/`closed` sem o par `agent:qa:accepted` + `agent:security:accepted` → reabre; com o par, aplica labels de solicitacao documental ausentes. UX e Design nao sao gate de `Done`. Ver `agents/roles/manager/agent.md` e checklist do README do Manager.
3. Documentadores processam a fila por `agent:<papel>` (ou `closed` sem `:done`) conforme `issue-queue-discovery.md`, alem da varredura autonoma de producao (secao **Autonomia dos documentadores**), sempre com o pre-requisito `agent:ux:accepted` + `agent:design:accepted`.
4. Ao concluir, a task de execucao segue para a **Revisao do Manager**.

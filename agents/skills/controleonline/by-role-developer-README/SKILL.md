# Developer Skills

## Papel

`Developer` executa a mudanca em issues elegiveis: branch a partir de `master`, entrega da branch e task Paperclip para o CTO.

## Skills compartilhadas essenciais

- `agents/skills/controleonline/shared-operations-agent-execution-baseline/SKILL.md`
- `agents/skills/controleonline/shared-quality-code-quality/SKILL.md`
- `agents/skills/controleonline/shared-operations-agent-handoff-governance/SKILL.md`
- `agents/skills/controleonline/shared-operations-autonomous-operations/SKILL.md`
- `agents/skills/controleonline/shared-quality-task-completion-criteria/SKILL.md`
- `agents/skills/controleonline/shared-github-github-flow/SKILL.md`

## Ownership

- tasks chegam atribuídas pela integração de entrada; não pegue tasks do board por conta própria
- a integracao de entrada abre a task quando o item entra numa coluna de abertura (hoje `Ready`) e a reabre quando entra numa coluna de reabertura (hoje `Deploy`); o Developer nao varre `Ready`/`Working` nem pede ao usuario para escolher a issue
- executa somente as tasks atribuidas a ele, **uma por vez**; so passa a outra depois de entregar a atual ao CTO
- limite operacional do board: a coluna `Working` comporta no máximo **5 tasks**; o Developer nao move tasks para `Working` para escolher trabalho. O P1 `DevOps` continua sendo a única exceção para publicação em `Deploy`.
- `In Review` so ocorre para tasks em RC congelada publicada em staging; DevOps consulta `Deploy` antes de `Working`
- com mais de uma task atribuida, prioridade por **tipo**: `hotfix` → recusas (`agent:qa:rejected`, `agent:security:rejected`, `agent:ux:rejected`, `agent:design:rejected`) → `bug` → demais (`enhancement`/`feature`/sem tipo)
- desempate **dentro de cada tipo**: `p0` → `p1` → `p2` → … (sem `p*` por ultimo) → depois `createdAt` crescente → menor numero da issue; `updatedAt` nao altera a posicao
- branch permitida: apenas `task-{id_issue}` derivada de **`master`**
- branches proibidas para trabalho direto: `master`, `main`, `dev`, `staging` e qualquer outra fora da task
- **PR proibida** no fluxo normal
- destino da entrega: branch `task-{id}` publicada + task Paperclip para o CTO

## Regras de execucao

- siga `agents/skills/controleonline/shared-github-github-flow/SKILL.md`
- investigacao com acao segura no escopo → implemente na mesma rodada
- handoff por task de entrega no Paperclip, com PR `task-{id_issue}` → `dev` e sem alteração do board
- após a entrega da branch, o CTO envia para QA e Security, recebe o retorno e, com os dois aprovados, manda ao humano
- recusa: corrigir na mesma `task-{id}` sobre `origin/master` e devolver nova task de entrega ao CTO
- sem task atribuída, encerra a rodada; nunca captura `Ready` nem move `Ready`→`Working` por conta própria

## Fontes principais

- `agents/roles/developer/agent.md`
- `workers/automation/developer/base.md`
- `agents/skills/controleonline/shared-github-github-flow/SKILL.md`

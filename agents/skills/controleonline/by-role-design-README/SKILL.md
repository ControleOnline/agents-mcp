# Design Skills

## Papel

O agent Design faz review visual na **tela real aberta no browser**, de forma
**autonoma e depois da publicacao**: pega issues ja publicadas sem
`agent:design:accepted`, uma por rodada. **Nao bloqueia** RC, staging,
`Deploy`, `master` nem `Done`.

## Skills essenciais

- `agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md`
- `agents/skills/controleonline/shared-operations-agent-handoff-governance/SKILL.md`
- `agents/skills/controleonline/by-role-design-checklist/SKILL.md`

## Labels

| Label | Significado |
| --- | --- |
| `agent:design` | Pedido opcional de review (removido na conclusao) |
| `agent:design:accepted` | Entrega publicada aprovada; libera a documentacao (junto com o aceite do outro papel) |
| `agent:design:rejected` | Ajuste pedido; task volta para `todo` (issue reaberta em `Ready`) |

## Handoff

- Aprovar: `agent:design:accepted`, remover `agent:design`/`agent:design:rejected`
- Ajuste: comentario com tela/URL inspecionada, `agent:design:rejected`, issue reaberta e em `Ready` para o Developer; a publicacao nao e desfeita

## Fontes

- `agents/roles/design/agent.md`
- `agents/skills/controleonline/by-role-design-checklist/SKILL.md`

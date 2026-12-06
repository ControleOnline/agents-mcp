# UX Skills

## Papel

O agent UX faz review de jornada na **tela real aberta no browser**, de forma
**autonoma e depois da publicacao**: pega issues ja publicadas sem
`agent:ux:accepted`, uma por rodada. **Nao bloqueia** RC, staging,
`Deploy`, `master` nem `Done`.

## Skills essenciais

- `agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md`
- `agents/skills/controleonline/shared-operations-agent-handoff-governance/SKILL.md`
- `agents/skills/controleonline/by-role-ux-checklist/SKILL.md`

## Labels

| Label | Significado |
| --- | --- |
| `agent:ux` | Pedido opcional de review (removido na conclusao) |
| `agent:ux:accepted` | Entrega publicada aprovada; libera a documentacao (junto com o aceite do outro papel) |
| `agent:ux:rejected` | Ajuste pedido; task volta para `todo` (issue reaberta em `Ready`) |

## Handoff

- Aprovar: `agent:ux:accepted`, remover `agent:ux`/`agent:ux:rejected`
- Ajuste: comentario com fluxo/URL percorrido, `agent:ux:rejected`, issue reaberta e em `Ready` para o Developer; a publicacao nao e desfeita

## Fontes

- `agents/roles/ux/agent.md`
- `agents/skills/controleonline/by-role-ux-checklist/SKILL.md`

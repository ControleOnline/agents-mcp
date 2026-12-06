import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(path, 'utf8');
const richLayout = 'agents/skills/controleonline/shared-documentation-rich-layout/SKILL.md';
const governance = 'agents/skills/controleonline/shared-documentation-documentation-governance/SKILL.md';
const documenters = [
  'agents/roles/technical-documenter/agent.md',
  'agents/roles/tutorial-assistant/agent.md',
  'agents/skills/controleonline/by-role-technical-documenter-README/SKILL.md',
  'agents/skills/controleonline/by-role-tutorial-assistant-README/SKILL.md',
];

test('rich layout skill covers Mermaid, carousel, layout kit, PDF, accessibility and mobile', () => {
  const source = read(richLayout);
  for (const term of [/mermaid/i, /Carrossel/, /gallery mode="slideshow"/, /Callout/, /Passos/, /Abas/, /Baixar PDF/, /Acessibilidade/, /Mobile/, /360px/]) {
    assert.match(source, term);
  }
  assert.doesNotMatch(source, /paperclip/i);
});

test('documenters are autonomous, source production and send to Manager review', () => {
  const gov = read(governance);
  assert.match(gov, /Autonomia dos documentadores/);
  assert.match(gov, /Fonte de trabalho = producao/);
  assert.match(gov, /Cria a propria task de execucao/);
  assert.match(gov, /Revisao do Manager/);
  assert.match(gov, /\*\*Devolve:\*\*/);
  assert.doesNotMatch(gov, /paperclip/i);

  for (const path of documenters) {
    const source = read(path);
    assert.ok(source.includes(richLayout.replace(/^agents\/skills\/controleonline\//, '')), path);
    assert.match(source, /Manager para revisao/i, path);
    assert.match(source, /producao/i, path);
  }
});

test('Manager reviews documentation instead of creating documentation tasks', () => {
  const manager = read('agents/roles/manager/agent.md');
  const managerSkill = read('agents/skills/controleonline/by-role-manager-README/SKILL.md');
  assert.match(manager, /Prioridade 3 - Revisao de documentacao/);
  assert.match(manager, /\*\*nao cria\*\* tasks\s+documentais/);
  assert.match(manager, /\*\*aprova\*\*/);
  assert.match(manager, /\*\*devolve\*\*/);
  assert.doesNotMatch(managerSkill, /cria no Paperclip as tasks filhas documentais/);
  assert.match(managerSkill, /não cria tasks documentais/);
});

test('combined governance: autonomous documenters send to Manager review; one task per executor', () => {
  const taskGov = fs.readFileSync('agents/skills/controleonline/shared-operations-task-governance/SKILL.md', 'utf8');
  const handoff = fs.readFileSync('agents/skills/controleonline/shared-operations-agent-handoff-governance/SKILL.md', 'utf8');
  assert.match(taskGov, /Documentadores são autônomos/);
  assert.match(taskGov, /encaminha a task ao Manager para revisão/);
  assert.match(taskGov, /Uma task por vez por executor/);
  assert.match(taskGov, /O Manager só cria e encaminha tasks/);
  assert.match(handoff, /encaminham a task ao Manager para revisao/);
  assert.doesNotMatch(handoff, /Paperclip encerra a task filha/);
});

test('task branches always start from master and reach dev by PR; master only via RC', () => {
  const flow = fs.readFileSync('agents/skills/controleonline/shared-github-github-flow/SKILL.md', 'utf8');
  assert.match(flow, /sempre\*\* criada a partir do `master` remoto, nunca a partir de `dev`/);
  assert.match(flow, /PR `task-\{id_issue\}` → `dev`/);
  assert.match(flow, /rc\/X\.Y\.Z-rc\.N` a partir do `master` com `\.release\/rc-manifest\.json`/);
});

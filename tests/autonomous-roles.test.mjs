import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(path, 'utf8');
const role = (name) => read(`agents/roles/${name}/agent.md`);
const skill = (name) => read(`agents/skills/controleonline/${name}/SKILL.md`);

test('UX and Design are autonomous, post-publication and never block publication', () => {
  for (const name of ['ux', 'design']) {
    const source = role(name);
    assert.match(source, /autonomo/i, name);
    assert.match(source, /depois da\s+publicacao/i, name);
    assert.match(source, /\*\*nunca bloqueia\*\*/, name);
    assert.match(source, new RegExp(`agent:${name}:accepted`), name);
    assert.match(source, /Volte a task para `todo`/, name);
    assert.match(source, /publicacao ja feita nao e desfeita/i, name);
    assert.doesNotMatch(source, /nao deve entrar em RC\/staging/i, name);
  }
});

test('no role or skill keeps UX/Design as a publication gate', () => {
  const files = [
    'AGENTS.md',
    ...fs.readdirSync('agents/roles').map((name) => `agents/roles/${name}/agent.md`),
    ...fs.readdirSync('agents/skills/controleonline').map((name) => `agents/skills/controleonline/${name}/SKILL.md`),
  ];
  for (const path of files) {
    assert.doesNotMatch(read(path), /quarteto/i, path);
  }
});

test('documenters only take published issues already approved by UX and Design', () => {
  for (const path of [
    'agents/roles/technical-documenter/agent.md',
    'agents/roles/tutorial-assistant/agent.md',
    'agents/skills/controleonline/by-role-technical-documenter-README/SKILL.md',
    'agents/skills/controleonline/by-role-tutorial-assistant-README/SKILL.md',
    'agents/skills/controleonline/shared-documentation-documentation-governance/SKILL.md',
    'agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md',
  ]) {
    const source = read(path);
    assert.match(source, /agent:ux:accepted`?\s+(\*\*e\*\*|\+)\s+`?agent:design:accepted/, path);
  }
});

test('Developer captures its own next task, one at a time, and delivers to Manager', () => {
  const developer = role('developer');
  assert.match(developer, /\*\*autônomo\*\*: pega sozinho a próxima task dele, \*\*uma por vez\*\*/);
  assert.match(developer, /entrega ao Manager, que envia para QA e Security/);
  assert.doesNotMatch(developer, /captura do Developer é executada pelo Manager/);
});

test('Manager sends to QA and Security and then to the human', () => {
  const manager = role('manager');
  assert.match(manager, /`Developer` \(autonomo\) → `Manager` → `QA` →\s+`Manager` → `Security` → `Manager` → humano/);
  assert.match(manager, /UX` e `Design` \*\*nao fazem parte da esteira\*\*/);
  const taskGov = skill('shared-operations-task-governance');
  assert.match(taskGov, /Developer é autônomo/);
  assert.match(taskGov, /DevOps é autônomo/);
  assert.match(taskGov, /UX e Design são autônomos e pós-publicação/);
});

test('DevOps acts on its own at the defined moments and hands off', () => {
  const devops = role('devops');
  assert.match(devops, /## Autonomia/);
  assert.match(devops, /sem esperar\s+ser acionado pelo Manager/);
  for (const moment of [/Merge em `dev`/, /\| Staging \|/, /RC para `master`/, /\| Release \|/]) {
    assert.match(devops, moment);
  }
});

test('QA and Security return to Manager and form the RC gate', () => {
  for (const name of ['qa', 'security']) {
    const source = role(name);
    assert.match(source, /volta ao\s+Manager/, name);
    assert.match(source, /agent:qa:accepted` \+ `agent:security:accepted`/, name);
  }
});

test('autonomy rules stay system-agnostic', () => {
  for (const source of [role('ux'), role('design'), skill('by-role-ux-README'), skill('by-role-design-README')]) {
    assert.doesNotMatch(source.split('## Papel')[1] ?? source, /paperclip/i);
  }
  assert.doesNotMatch(skill('shared-operations-task-governance'), /paperclip/i);
  assert.doesNotMatch(skill('shared-documentation-documentation-governance'), /paperclip/i);
});

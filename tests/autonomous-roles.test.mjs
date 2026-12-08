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

test('Developer executes only assigned tasks, one at a time, and delivers to CTO', () => {
  const developer = role('developer');
  assert.match(developer, /executa \*\*somente as tasks atribuídas a ele\*\*,\s+\*\*uma por vez\*\*/);
  assert.match(developer, /entrega ao CTO, que envia para QA e Security/);
  assert.doesNotMatch(developer, /captura do Developer é executada pelo CTO/);
  assert.doesNotMatch(developer, /pega sozinho a próxima task/);
});

test('Developer and CTO receive tasks from the intake integration and do not capture from the board (#292)', () => {
  const rule = new RegExp(
    'tasks chegam atribuídas pela integração de entrada; não pegue tasks do board por conta própria'.replace(/ /g, '\\s+'),
    'i',
  );
  const files = [
    'agents/roles/developer/agent.md',
    'agents/roles/cto/agent.md',
    'agents/skills/controleonline/by-role-developer-README/SKILL.md',
    'agents/skills/controleonline/by-role-cto-README/SKILL.md',
    'agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md',
    'agents/skills/controleonline/shared-operations-task-governance/SKILL.md',
    'AGENTS.md',
  ];
  for (const path of files) {
    assert.match(read(path), rule, path);
  }

  const developer = role('developer');
  assert.doesNotMatch(developer, /## Captura autonoma/);
  assert.doesNotMatch(developer, /captura a primeira elegível de `Ready`/);
  assert.doesNotMatch(developer, /nao capture nova task de `Ready`/);
  assert.doesNotMatch(developer, /`Ready` e `Working` sao a\s+fila/);
  assert.match(developer, /não move `Ready`→`Working` para escolher trabalho/);

  const cto = role('cto');
  assert.doesNotMatch(cto, /### Captura do Developer/);
  assert.doesNotMatch(cto, /o Developer move para `Working` a task que capturou/);
  assert.doesNotMatch(cto, /ele mesmo seleciona uma task elegível em `Ready`/);
  assert.match(cto, /nao varre o board para capturar nem para distribuir trabalho/);

  assert.doesNotMatch(skill('by-role-developer-README'), /o próprio Developer captura `Ready`/);
  assert.doesNotMatch(skill('by-role-cto-README'), /captura `Ready` e move para `Working`/);
  assert.doesNotMatch(skill('shared-operations-issue-queue-discovery'), /ele mesmo captura a proxima task/);
  assert.doesNotMatch(skill('shared-operations-paperclip-direct-execution'), /o CTO le as issues em `Ready`/);
  assert.match(skill('shared-operations-paperclip-direct-execution'), /integração de\s+entrada; não pegue tasks do board por conta própria/);
});

test('CTO sends to QA and Security and then to the human', () => {
  const cto = role('cto');
  assert.match(cto, /`Developer` \(autonomo\) → `CTO` → `QA` →\s+`CTO` → `Security` → `CTO` → humano/);
  assert.match(cto, /UX` e `Design` \*\*nao fazem parte da esteira\*\*/);
  const taskGov = skill('shared-operations-task-governance');
  assert.match(taskGov, /Developer é autônomo/);
  assert.match(taskGov, /DevOps é autônomo/);
  assert.match(taskGov, /UX e Design são autônomos e pós-publicação/);
});

test('DevOps acts on its own at the defined moments and hands off', () => {
  const devops = role('devops');
  assert.match(devops, /## Autonomia/);
  assert.match(devops, /sem esperar\s+ser acionado pelo CTO/);
  for (const moment of [/Merge em `dev`/, /\| Staging \|/, /RC para `master`/, /\| Release \|/]) {
    assert.match(devops, moment);
  }
});

test('QA and Security return to CTO and form the RC gate', () => {
  for (const name of ['qa', 'security']) {
    const source = role(name);
    assert.match(source, /volta ao\s+CTO/, name);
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

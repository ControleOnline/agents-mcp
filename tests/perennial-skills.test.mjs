import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (p) => fs.readFileSync(p, 'utf8');
const modules = read('agents/skills/controleonline/shared-operations-module-system/SKILL.md');
const paperclip = read('agents/skills/controleonline/by-role-cto-paperclip-operations/SKILL.md');
const baseline = read('agents/skills/controleonline/shared-operations-agent-execution-baseline/SKILL.md');
const standards = read('agents/skills/controleonline/shared-operations-company-standards/SKILL.md');
const cto = read('agents/roles/cto/agent.md');

test('module system is documented as perennial skill', () => {
  assert.match(modules, /api-platform-\*/);
  assert.match(modules, /versao fixa/i);
  assert.match(modules, /bottom-navigation\.json/);
  assert.match(modules, /fork enxuto/i);
  assert.match(modules, /dominio.*muda o comportamento/is);
  assert.match(modules, /40%/);
  assert.match(modules, /so pelo MCP/i);
  assert.match(cto, /shared-operations-module-system/);
});

test('paperclip runs alone, one per agent, quota brake without pausing', () => {
  assert.match(paperclip, /todos os repositorios da org/i);
  assert.match(paperclip, /Uma task por agente/i);
  assert.match(paperclip, /freio sem pausar/i);
  assert.match(paperclip, /Backlog.*Blocked.*intocados/is);
});

test('ready vs backlog is owner/cto decision', () => {
  assert.match(baseline, /Decidir o que vai para `Ready`/);
  assert.match(baseline, /Backlog.*reserva/is);
  assert.match(standards, /Chave ou codigo.*sozinho/is);
  assert.match(standards, /nunca nomes pessoais/i);
});

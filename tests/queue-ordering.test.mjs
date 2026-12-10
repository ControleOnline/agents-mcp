import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const canonicalFiles = [
  'AGENTS.md',
  'agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md',
  'agents/roles/developer/agent.md',
  'agents/skills/controleonline/by-role-developer-README/SKILL.md',
  'agents/roles/technical-documenter/agent.md',
  'agents/skills/controleonline/by-role-technical-documenter-README/SKILL.md',
  'agents/skills/controleonline/by-role-tutorial-assistant-README/SKILL.md',
  'agents/roles/sysadmin/agent.md',
  'agents/skills/controleonline/by-role-cto-README/SKILL.md',
];

function compareQueueItems(left, right) {
  if (left.priority !== right.priority) return left.priority - right.priority;

  const createdDelta = Date.parse(left.createdAt) - Date.parse(right.createdAt);
  if (createdDelta !== 0) return createdDelta;

  return left.number - right.number;
}

test('functional priority wins before age', () => {
  const items = [
    { priority: 2, createdAt: '2025-01-01T00:00:00Z', number: 1 },
    { priority: 1, createdAt: '2026-01-01T00:00:00Z', number: 2 },
  ];

  assert.equal(items.sort(compareQueueItems)[0].number, 2);
});

test('oldest task wins inside the same priority regardless of updated activity', () => {
  const items = [
    { priority: 1, createdAt: '2026-02-01T00:00:00Z', updatedAt: '2026-08-12T00:00:00Z', number: 20 },
    { priority: 1, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z', number: 10 },
  ];

  assert.equal(items.sort(compareQueueItems)[0].number, 10);
});

test('lower issue number is the stable tie breaker', () => {
  const items = [
    { priority: 1, createdAt: '2026-01-01T00:00:00Z', number: 12 },
    { priority: 1, createdAt: '2026-01-01T00:00:00Z', number: 11 },
  ];

  assert.equal(items.sort(compareQueueItems)[0].number, 11);
});

test('Working takes precedence over Ready before priority ordering', () => {
  const items = [
    { status: 'Ready', priority: 0, number: 1 },
    { status: 'Working', priority: 4, number: 2 },
  ];
  const working = items.filter((item) => item.status === 'Working');
  const eligible = working.length > 0 ? working : items;
  assert.deepEqual(eligible.map((item) => item.number), [2]);
});

test('Working has no capacity cap; capture stays sequential (agents-mcp#306)', () => {
  const config = JSON.parse(fs.readFileSync('config/ecosystem.config.json', 'utf8'));
  assert.equal(config.runners.defaults.DEVELOPER_WORKING_LIMIT, undefined);

  const cto = fs.readFileSync('agents/roles/cto/agent.md', 'utf8');
  const developerAgent = fs.readFileSync('agents/roles/developer/agent.md', 'utf8');
  const discovery = fs.readFileSync(
    'agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md',
    'utf8',
  );
  assert.match(cto, /`Working` não tem teto de quantidade/i);
  assert.match(discovery, /`Working` nao tem teto de quantidade/i);
  assert.match(discovery, /uma task por vez/i);
  assert.match(developerAgent, /uma por vez/i);
  assert.match(developerAgent, /nao\s+tem teto de quantidade/i);
});

test('no Working limit references remain in the repository (agents-mcp#306)', () => {
  const roots = ['AGENTS.md', 'agents', 'config', 'workers', '.github'];
  const files = [];
  const walk = (path) => {
    const stat = fs.statSync(path);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(path)) walk(`${path}/${entry}`);
    } else if (/\.(md|mjs|js|json|ya?ml)$/.test(path)) {
      files.push(path);
    }
  };
  for (const root of roots) if (fs.existsSync(root)) walk(root);
  for (const path of files) {
    const source = fs.readFileSync(path, 'utf8');
    assert.doesNotMatch(source, /WORKING_LIMIT/, path);
    assert.doesNotMatch(source, /limite canônico/i, path);
    assert.doesNotMatch(source, /assertWorkingCapacity|Working capacity exceeded/, path);
  }
});

test('canonical instructions reject updatedAt ordering', () => {
  for (const path of canonicalFiles) {
    const source = fs.readFileSync(path, 'utf8');
    assert.doesNotMatch(source, /priorize por `updated` mais recente/i, path);
    assert.doesNotMatch(source, /mais antiga `updated`/i, path);
    assert.doesNotMatch(source, /`updated` mais recente/i, path);
    assert.doesNotMatch(source, /updated mais recente/i, path);
  }

  const discovery = fs.readFileSync('agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md', 'utf8');
  assert.match(discovery, /createdAt` crescente/i);
  assert.match(discovery, /nunca use `updatedAt`/i);
  assert.match(discovery, /menor numero da issue/i);

  const developerAgent = fs.readFileSync('agents/roles/developer/agent.md', 'utf8');
  assert.match(developerAgent, /createdAt` crescente/i);
  assert.doesNotMatch(developerAgent, /`updated` mais recente/i);
});

test('all agents prioritize Working and DevOps prioritizes Deploy first', () => {
  const discovery = fs.readFileSync('agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md', 'utf8');
  const devops = fs.readFileSync('agents/skills/controleonline/by-role-devops-README/SKILL.md', 'utf8');
  const dispatch = fs.readFileSync('workers/automate/scripts/agent-project-dispatch.mjs', 'utf8');
  const projectDispatch = fs.readFileSync('workers/automate/scripts/developer-project-dispatch.mjs', 'utf8');

  assert.match(discovery, /Todos priorizam `Working` antes de `Ready`/i);
  assert.match(discovery, /DevOps,[\s\S]*`Deploy`[\s\S]*`Working`/i);
  assert.match(devops, /`In Review`/i);
  assert.match(devops, /`Done`/i);
  assert.match(devops, /`Deploy`[\s\S]*`Working`[\s\S]*`Ready`/i);
  assert.match(dispatch, /prioritizeWorkingItems/);
  assert.match(projectDispatch, /workingItems/);
  assert.doesNotMatch(projectDispatch, /workingColumnLimit/);
  assert.match(projectDispatch, /DEVELOPER_WORK_STATUSES.*Working/);
  assert.match(projectDispatch, /workingCandidates/);
  assert.doesNotMatch(projectDispatch, /candidateItems = workingCandidates.length/);
  assert.doesNotMatch(projectDispatch, /não há vaga para capturar Ready/i);
  assert.match(projectDispatch, /Somente Working/);
});

test('Developer dispatch has no autonomous schedule and only consumes CTO-owned Working tasks', () => {
  const workflow = fs.readFileSync('workers/automate/workflows/developer-project-dispatch.yml', 'utf8');
  const projectDispatch = fs.readFileSync('workers/automate/scripts/developer-project-dispatch.mjs', 'utf8');
  assert.doesNotMatch(workflow, /schedule:\s*[\s\S]*cron:/);
  assert.match(workflow, /workflow_dispatch/);
  assert.match(projectDispatch, /const candidateItems = workingCandidates/);
  assert.doesNotMatch(projectDispatch, /moveProjectItem\(project\.id, target\.id/);
  assert.doesNotMatch(projectDispatch, /candidateItems = workingCandidates.length/);
});

test('first pass includes QA checklist and master synchronization gate', () => {
  const cto = fs.readFileSync('agents/roles/cto/agent.md', 'utf8');
  const developer = fs.readFileSync('agents/roles/developer/agent.md', 'utf8');
  const baseline = fs.readFileSync(
    'agents/skills/controleonline/shared-operations-agent-execution-baseline/SKILL.md',
    'utf8',
  );
  const checklist = fs.readFileSync('agents/skills/controleonline/shared-quality-review-checklists/SKILL.md', 'utf8');
  assert.match(cto, /coluna \*\*`Working`\*\*/is);
  assert.ok(developer.includes('primeira alteração'));
  assert.ok(developer.includes('agents/skills/controleonline/shared-quality-review-checklists/SKILL.md'));
  assert.ok(developer.includes('origin/master'));
  assert.ok(baseline.includes('config/ecosystem.config.json'));
  assert.match(checklist, /Gate de primeira passagem do Developer/);
});

test('board mutations fail closed before creating a sixth Working task', () => {
  const ctoOperations = fs.readFileSync(
    'workers/automate/scripts/github-operations.mjs',
    'utf8',
  );
  const cto = fs.readFileSync('agents/roles/cto/agent.md', 'utf8');
  const discovery = fs.readFileSync(
    'agents/skills/controleonline/shared-operations-issue-queue-discovery/SKILL.md',
    'utf8',
  );

  assert.doesNotMatch(ctoOperations, /assertWorkingCapacity/);
  assert.doesNotMatch(cto, /teto absoluto de 5 tasks/is);
  assert.doesNotMatch(cto, /sexta task/is);
  assert.doesNotMatch(discovery, /6\/5/);
});

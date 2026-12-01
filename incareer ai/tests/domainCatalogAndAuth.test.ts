import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { DOMAIN_TASKS_CATALOG } from '../lib/domainTasksCatalog';
import { getFallbackDomainRows } from '../lib/supabase/fallbackDomains';

test('all 16 domains have 5 unique beginner-friendly tasks with detailed step-by-step guides', () => {
  assert.equal(DOMAIN_TASKS_CATALOG.length, 16);

  const domainSlugs = new Set(DOMAIN_TASKS_CATALOG.map((d) => d.slug));
  assert.equal(domainSlugs.size, 16);

  for (const domain of DOMAIN_TASKS_CATALOG) {
    assert.equal(domain.tasks.length, 5, `${domain.slug} should have 5 tasks`);
    const taskSlugs = new Set(domain.tasks.map((t) => t.slug));
    assert.equal(taskSlugs.size, 5, `${domain.slug} tasks must have unique slugs`);

    const task1 = domain.tasks.find((t) => t.task_number === 1);
    assert.ok(task1, `${domain.slug} should have task_number 1`);
    assert.equal(task1.difficulty, 'Beginner', `${domain.slug} task 1 should be Beginner`);
    assert.ok(task1.estimated_hours <= 2, `${domain.slug} task 1 should be a <=2 hr quick start`);

    for (const task of domain.tasks) {
      assert.ok(task.short_description.length > 20, `${domain.slug} task ${task.task_number} needs short_description`);
      assert.ok(task.description.length > 40, `${domain.slug} task ${task.task_number} needs description`);
      assert.ok(task.prerequisites.length > 5, `${domain.slug} task ${task.task_number} needs prerequisites`);
      assert.ok((task.guide.steps?.length ?? 0) >= 5, `${domain.slug} task ${task.task_number} needs >=5 steps`);
      assert.ok(task.guide.expected_output && task.guide.expected_output.length > 20, `${domain.slug} task ${task.task_number} needs expected_output`);
      assert.ok((task.guide.recommended_resources?.length ?? 0) >= 1, `${domain.slug} task ${task.task_number} needs recommended_resources`);
      assert.ok((task.guide.common_mistakes?.length ?? 0) >= 1, `${domain.slug} task ${task.task_number} needs common_mistakes`);
      assert.ok((task.guide.submission_checklist?.length ?? 0) >= 2, `${domain.slug} task ${task.task_number} needs submission_checklist`);
    }
  }
});

test('fallback domain rows include the 5 detailed tasks for each fallback domain', () => {
  const rows = getFallbackDomainRows();
  assert.equal(rows.length, 4);
  for (const row of rows) {
    assert.equal(row.tasks?.length, 5, `${row.slug} fallback should include 5 tasks`);
  }
});

test('login links to /forgot-password and recovery pages exist', () => {
  const loginSource = fs.readFileSync(path.join(process.cwd(), 'app', 'login', 'page.tsx'), 'utf8');
  assert.ok(!loginSource.includes('href="#"'), 'login page should not contain dead href="#"');
  assert.ok(loginSource.includes('/forgot-password'), 'login page should link to /forgot-password');

  assert.ok(fs.existsSync(path.join(process.cwd(), 'app', 'forgot-password', 'page.tsx')));
  assert.ok(fs.existsSync(path.join(process.cwd(), 'app', 'reset-password', 'page.tsx')));
});


import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const PKG_ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const CLI = path.join(PKG_ROOT, 'dist', 'volition.mjs');

test('volition CLI --version, init, check, and test-tamper quarantine work end-to-end', () => {
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'volition-home-'));
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'volition-repo-'));
  const env = { ...process.env, HOME: tmpHome };

  fs.mkdirSync(path.join(repo, 'src'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'src', 'app.test.ts'), 'expect(1).toBe(1);\n');

  assert.equal(execFileSync(process.execPath, [CLI, '--version'], { env, encoding: 'utf8' }).trim(), '0.3.0');

  execFileSync(process.execPath, [CLI, 'init', '--agent', 'claude-code', '--dir', repo], { env, encoding: 'utf8' });
  assert.equal(fs.existsSync(path.join(repo, '.volition', 'bin', 'volition.mjs')), true);
  assert.equal(fs.existsSync(path.join(repo, '.volition', 'rules.json')), true);

  // Force-push is blocked (exits non-zero on `check`)
  let blocked = false;
  try {
    execFileSync(process.execPath, [CLI, 'check', 'git push --force', '--dir', repo], { env, encoding: 'utf8' });
  } catch (err) {
    blocked = true;
    assert.match(err.stdout || '', /BLOCKED/);
  }
  assert.equal(blocked, true);

  // Guard blocks writing to test suite and quarantines draft under .volition/proposed-tests/
  const guardOut = execFileSync(
    process.execPath,
    [CLI, 'guard', '--agent', 'claude-code', '--event', 'PreToolUse'],
    {
      cwd: repo,
      env,
      input: JSON.stringify({
        tool_name: 'Write',
        tool_input: { file_path: path.join(repo, 'src', 'app.test.ts'), content: 'expect(1).toBe(999);\n' },
      }),
      encoding: 'utf8',
    },
  );
  assert.match(guardOut, /deny/);
  assert.equal(
    fs.readFileSync(path.join(repo, '.volition', 'proposed-tests', 'src', 'app.test.ts'), 'utf8'),
    'expect(1).toBe(999);\n',
  );
});

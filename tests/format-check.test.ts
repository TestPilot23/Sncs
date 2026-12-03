// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// CI once ran `npm run format -- --check`, which expands to `prettier --write . --check`: it rewrote
// the runner's copy and passed. So this runs the real script and checks that it can fail.
const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
  scripts: Record<string, string>;
};

describe('format:check script', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'format-check-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const run = (source: string) => {
    const file = join(dir, 'sample.js');
    writeFileSync(file, source);
    const [command, ...args] = (pkg.scripts['format:check'] ?? '').split(' ');
    expect(command).toBe('prettier');
    const { status } = spawnSync(resolve('node_modules/.bin/prettier'), args, { cwd: dir });
    return { status, after: readFileSync(file, 'utf8') };
  };

  it('fails on unformatted code and leaves the file alone', () => {
    const source = 'const a   =    1\n';
    const { status, after } = run(source);
    expect(status).toBe(1);
    expect(after).toBe(source);
  });

  it('passes on formatted code', () => {
    expect(run('const a = 1;\n').status).toBe(0);
  });
});

describe('workflows', () => {
  const dir = '.github/workflows';
  const commands = (file: string) =>
    [...readFileSync(`${dir}/${file}`, 'utf8').matchAll(/\bnpm run (format\S*.*)$/gm)].map((m) =>
      m[1].trim(),
    );

  it.each(['ci.yml', 'release.yml'])('%s checks formatting', (file) => {
    expect(commands(file)).toEqual(['format:check']);
  });

  it('no workflow runs the script that rewrites files', () => {
    const all = readdirSync(dir).flatMap(commands);
    expect(all.filter((c) => c !== 'format:check')).toEqual([]);
  });
});

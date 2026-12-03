import { readdirSync, readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

// The release workflow holds AWS and Cloudflare access, and a tag can be moved to different code.
// A commit SHA cannot. The trailing version comment is what Dependabot reads to propose updates.
const dir = '.github/workflows';
const uses = readdirSync(dir).flatMap((file) =>
  readFileSync(`${dir}/${file}`, 'utf8')
    .split('\n')
    .filter((line) => /^\s*(-\s+)?uses:/.test(line))
    .map((line) => ({ file, line: line.trim() })),
);

describe('GitHub Actions pinning', () => {
  it('finds the workflow steps', () => {
    expect(uses.length).toBeGreaterThan(0);
  });

  it.each(uses)('$file pins "$line" to a commit SHA with a version comment', ({ line }) => {
    expect(line).toMatch(/uses:\s+[\w.-]+\/[\w./-]+@[0-9a-f]{40}\s+# v\d+\.\d+\.\d+$/);
  });
});

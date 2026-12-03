import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

// The Lambda runtime lives in Terraform and the bundle target in package.json. Bumping only one ships
// a bundle built for a different Node than the one that runs it.
describe('Lambda runtime parity', () => {
  it('bundles for the same Node major the function runs on', () => {
    const runtime = readFileSync('infrastructure/terraform/main/api.tf', 'utf8').match(
      /runtime\s*=\s*"nodejs(\d+)\.x"/,
    )?.[1];
    const target = JSON.parse(readFileSync('package.json', 'utf8')).scripts['build:lambda'].match(
      /--target=node(\d+)/,
    )?.[1];
    expect(runtime).toBeDefined();
    expect(target).toBe(runtime);
  });
});

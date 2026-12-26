// Runs the real `changeset publish` and `pnpm publish` on a small workspace, against a registry of
// our own that writes down who asked for what. So this also tells when an update of either changes
// how they log in. Nothing leaves this machine.

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';

const TOKEN = 'first-publish-token';
const NAMES = ['@fixture/one', '@fixture/two'];

describe('publish', { timeout: 120_000 }, () => {
  /** On the registry, in an older version. */
  let known: string[] = [];
  /** With trusted publishing. */
  let trusted: string[] = [];
  /** What the registry answers when it is asked for a package. */
  let failure: number | undefined;

  let published: Record<string, string | undefined> = {};
  let access: unknown[] = [];
  let lookups: (string | undefined)[] = [];
  let audiences: (string | null)[] = [];

  let origin: string;
  let folder: string;

  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '', origin);
    const route = decodeURIComponent(url.pathname);
    const name = NAMES.find((candidate) => route.endsWith(candidate));
    const answer = (status: number, body: object) =>
      response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));

    let body = '';
    request.on('data', (part: Buffer) => (body += part.toString()));
    request.on('end', () => {
      if (route === '/id-token') {
        audiences.push(url.searchParams.get('audience'));
        return answer(500, {});
      }
      if (name === undefined) return answer(404, {});
      if (route.startsWith('/-/npm/v1/oidc/token/exchange/')) {
        return trusted.includes(name) ? answer(201, { token: `oidc:${name}` }) : answer(404, {});
      }
      if (request.method === 'PUT') {
        published[name] = request.headers.authorization;
        access.push((JSON.parse(body) as { access: unknown }).access);
        return answer(201, { ok: true });
      }
      lookups.push(request.headers.authorization);
      if (failure !== undefined) return answer(failure, {});
      if (!known.includes(name)) return answer(404, { error: 'Not found' });
      return answer(200, {
        name,
        'dist-tags': { latest: '0.0.1' },
        versions: {
          '0.0.1': { name, version: '0.0.1', dist: { tarball: `${origin}/a.tgz`, shasum: '0' } }
        }
      });
    });
  });

  before(async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  after(() => {
    server.closeAllConnections();
    server.close();
  });

  beforeEach(() => {
    known = [];
    trusted = [];
    failure = undefined;
    published = {};
    access = [];
    lookups = [];
    audiences = [];

    folder = mkdtempSync(path.join(os.tmpdir(), 'bnana-publish-test-'));
    const write = (file: string, content: object | string) => {
      mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
      writeFileSync(
        path.join(folder, file),
        typeof content === 'string' ? content : JSON.stringify(content)
      );
    };
    write('package.json', { name: 'fixture', private: true });
    write('pnpm-workspace.yaml', 'packages:\n  - packages/*\n');
    write('.changeset/config.json', { access: 'public', baseBranch: 'main', changelog: false });
    for (const name of NAMES) {
      write(`packages/${name.split('/')[1]}/package.json`, { name, version: '1.0.0' });
    }
    const git = (...args: string[]) =>
      execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: folder, env: clean() });
    git('init', '--quiet', '--initial-branch=main');
    git('add', '.');
    git('commit', '--quiet', '--message', 'first');
  });

  /** Nothing of this machine's own logins, and nothing of the workflow this may run in. */
  function clean(): NodeJS.ProcessEnv {
    const { PATH, Path, SystemRoot, PATHEXT, ComSpec, TEMP, TMP } = process.env;
    return {
      PATH: PATH ?? Path,
      ...(process.platform === 'win32' && { SystemRoot, PATHEXT, ComSpec, TEMP, TMP }),
      HOME: folder,
      USERPROFILE: folder,
      LOCALAPPDATA: path.join(folder, '.local'),
      GIT_AUTHOR_NAME: 'Test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'Test',
      GIT_COMMITTER_EMAIL: 'test@example.com'
    };
  }

  /** A token of GitHub for npm, as pnpm would get it in a workflow with `id-token: write`. */
  function idToken(): string {
    const encode = (part: object) => Buffer.from(JSON.stringify(part)).toString('base64url');
    return `${encode({ alg: 'none' })}.${encode({ aud: 'npm:127.0.0.1' })}.x`;
  }

  async function run(env: NodeJS.ProcessEnv): Promise<{ status: number | null; output: string }> {
    try {
      return await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [path.join(import.meta.dirname, 'publish.ts')], {
          cwd: folder,
          env: { ...clean(), PNPM_CONFIG_REGISTRY: `${origin}/`, ...env }
        });
        let output = '';
        child.stdout.on('data', (part: Buffer) => (output += part.toString()));
        child.stderr.on('data', (part: Buffer) => (output += part.toString()));
        child.on('error', reject);
        child.on('close', (status) => {
          assert.ok(!output.includes(TOKEN), 'the token is in the log');
          resolve({ status, output });
        });
      });
    } finally {
      rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
    }
  }

  it('publishes with the token when no package is on npm', async () => {
    const { status, output } = await run({ NPM_PUSH_TOKEN: TOKEN, NPM_ID_TOKEN: idToken() });
    assert.equal(status, 0, output);
    assert.deepEqual(published, {
      '@fixture/one': `Bearer ${TOKEN}`,
      '@fixture/two': `Bearer ${TOKEN}`
    });
    assert.deepEqual(access, ['public', 'public']);
  });

  it('uses trusted publishing for the one that has it, and the token for the new one', async () => {
    known = ['@fixture/one'];
    trusted = ['@fixture/one'];
    const { status, output } = await run({ NPM_PUSH_TOKEN: TOKEN, NPM_ID_TOKEN: idToken() });
    assert.equal(status, 0, output);
    assert.deepEqual(published, {
      '@fixture/one': 'Bearer oidc:@fixture/one',
      '@fixture/two': `Bearer ${TOKEN}`
    });
  });

  it('never uses the token when all packages are on npm', async () => {
    known = NAMES;
    trusted = NAMES;
    const { status, output } = await run({ NPM_PUSH_TOKEN: TOKEN, NPM_ID_TOKEN: idToken() });
    assert.equal(status, 0, output);
    assert.match(output, /no token is used/);
    assert.deepEqual(published, {
      '@fixture/one': 'Bearer oidc:@fixture/one',
      '@fixture/two': 'Bearer oidc:@fixture/two'
    });
    assert.ok(!lookups.includes(`Bearer ${TOKEN}`));
  });

  it('does not fall back to the token when trusted publishing is not set up', async () => {
    known = NAMES;
    await run({ NPM_PUSH_TOKEN: TOKEN, NPM_ID_TOKEN: idToken() });
    assert.deepEqual(Object.values(published), [undefined, undefined]);
  });

  it('warns when the token is missing, and still publishes what it can', async () => {
    known = ['@fixture/one'];
    trusted = ['@fixture/one'];
    // As GitHub sets it for a secret that doesn't exist.
    const { output } = await run({ NPM_PUSH_TOKEN: '', NPM_ID_TOKEN: idToken() });
    assert.match(output, /NPM_PUSH_TOKEN is missing: @fixture\/two can't be published/);
    assert.equal(published['@fixture/one'], 'Bearer oidc:@fixture/one');
    assert.equal(published['@fixture/two'], undefined);
  });

  it('publishes nothing when the registry has a problem', async () => {
    failure = 503;
    const { status, output } = await run({ NPM_PUSH_TOKEN: TOKEN, NPM_ID_TOKEN: idToken() });
    assert.notEqual(status, 0);
    assert.match(output, /Can't tell whether/);
    assert.deepEqual(published, {});
  });

  it('asks for provenance with the token, too', async () => {
    const { status } = await run({
      NPM_PUSH_TOKEN: TOKEN,
      GITHUB_ACTIONS: 'true',
      ACTIONS_ID_TOKEN_REQUEST_URL: `${origin}/id-token`,
      ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'x'
    });
    // Our server signs nothing, so it ends there: without provenance nothing is published.
    assert.ok(audiences.includes('sigstore'));
    assert.notEqual(status, 0);
    assert.deepEqual(published, {});
  });
});

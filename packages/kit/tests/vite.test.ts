import assert from 'node:assert/strict';
import { access, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

import { build, resolveConfig } from 'vite';

import { phoneApp } from '@bnana-phone/kit/vite';

const root = path.join(import.meta.dirname, 'fixture');

async function buildApp(entry: string, outDir: string): Promise<string[]> {
  await build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [phoneApp({ entry })],
    build: { outDir, emptyOutDir: true }
  });
  return (await readdir(outDir, { recursive: true })).sort();
}

describe('phoneApp', () => {
  let outDir: string;
  let files: string[];
  let code: string;

  before(async () => {
    outDir = await mkdtemp(path.join(os.tmpdir(), 'bnana-kit-'));
    files = await buildApp('src/main.tsx', outDir);
    code = await readFile(path.join(outDir, 'app.js'), 'utf8');
  });

  after(() => rm(outDir, { recursive: true, force: true }));

  it('gives one module and one stylesheet, also with a dynamic import and an image', () => {
    assert.deepEqual(files, ['app.css', 'app.js']);
    assert.match(code, /loaded-later/);
  });

  it('ignores the public folder', async () => {
    // Without the file the check of the output would prove nothing.
    await access(path.join(root, 'public', 'ignored.txt'));
    assert.ok(!files.includes('ignored.txt'));
  });

  it('builds into dist/ui unless the app says otherwise', async () => {
    const plugins = [phoneApp({ entry: 'src/main.tsx' })];
    const config = await resolveConfig({ root, configFile: false, plugins }, 'build');
    assert.equal(config.build.outDir, 'dist/ui');
  });

  it('leaves React and the kit as imports, and nothing else', () => {
    const imports = [...code.matchAll(/^import .*?["']([^"']+)["'];?$/gm)].map((found) => found[1]);
    assert.deepEqual([...new Set(imports)].sort(), [
      '@bnana-phone/kit',
      'react',
      'react-dom',
      'react/jsx-runtime'
    ]);
    // Something that only React's own code has.
    assert.doesNotMatch(code, /react\.transitional\.element|__CLIENT_INTERNALS/);
  });

  it('works for a CommonJS package that requires React', () => {
    assert.doesNotMatch(code, /\brequire\(/);
    assert.match(code, /legacy-production/);
    assert.doesNotMatch(code, /process\.env/);
  });

  it('exports the app as default', () => {
    assert.match(code, /export \{ \w+ as default \}/);
  });

  it('puts all styles and images into the stylesheet', async () => {
    const css = await readFile(path.join(outDir, 'app.css'), 'utf8');
    assert.match(css, /\.fixture\s*\{/);
    assert.match(css, /\.later\s*\{/);
    assert.match(css, /url\(["']?data:image\/png/);
  });

  it('gives a module that runs, and no stylesheet for an app without styles', async () => {
    const other = await mkdtemp(path.join(os.tmpdir(), 'bnana-kit-'));
    try {
      assert.deepEqual(await buildApp('src/plain.ts', other), ['app.js']);
      const plain = await readFile(path.join(other, 'app.js'), 'utf8');
      const module = await import(`data:text/javascript,${encodeURIComponent(plain)}`);
      assert.equal(module.default.home(), null);
    } finally {
      await rm(other, { recursive: true, force: true });
    }
  });

  it('refuses an app that needs more files', async () => {
    const other = await mkdtemp(path.join(os.tmpdir(), 'bnana-kit-'));
    try {
      await assert.rejects(buildApp('src/with-worker.ts', other), /only app\.js and app\.css/);
    } finally {
      await rm(other, { recursive: true, force: true });
    }
  });
});

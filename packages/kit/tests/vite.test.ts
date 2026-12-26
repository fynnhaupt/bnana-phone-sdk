import assert from 'node:assert/strict';
import { access, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { createRequire, SourceMap } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';

import * as React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import * as ReactDOM from 'react-dom';
import { renderToStaticMarkup } from 'react-dom/server';
import { build, resolveConfig, type BuildOptions } from 'vite';

import { phoneApp, type PhoneAppOptions } from '@bnana-phone/kit/vite';

import { provided } from '../src/provided.js';

const root = path.join(import.meta.dirname, 'fixture');
const PHONE = Symbol.for('bnana-phone');

let outDir: string;
let count = 0;

/** Builds into a new folder, as Node keeps a module it has loaded. */
async function buildApp(options: PhoneAppOptions, buildOptions: BuildOptions = {}) {
  const dir = path.join(outDir, String(count++));
  await build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [phoneApp(options)],
    build: { ...buildOptions, outDir: dir, emptyOutDir: true }
  });
  const found = await readdir(dir, { recursive: true, withFileTypes: true });
  const files = found
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(dir, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/')
    )
    .sort();
  return { dir, files, code: await readFile(path.join(dir, 'app.js'), 'utf8') };
}

/** What the phone puts on its page before it loads an app. */
function providePhone(kit: object, askedBy: string[] = []) {
  const modules = {
    react: React,
    'react/jsx-runtime': jsxRuntime,
    'react-dom': ReactDOM,
    '@bnana-phone/kit': kit
  };
  const provide = (url: string) => {
    askedBy.push(url);
    return modules;
  };
  Object.defineProperty(globalThis, PHONE, { value: { provide }, configurable: true });
}

function load(dir: string) {
  return import(pathToFileURL(path.join(dir, 'app.js')).href);
}

const kit = {
  Screen: ({ title, children }: { title: string; children: React.ReactNode }) =>
    React.createElement('main', { title }, children),
  Button: ({ children }: { children: React.ReactNode }) =>
    React.createElement('button', {}, children),
  usePhotoPicker: () => React.useState({ value: undefined })[0]
};

before(async () => {
  outDir = await mkdtemp(path.join(os.tmpdir(), 'bnana-kit-'));
});

after(() => rm(outDir, { recursive: true, force: true }));

describe('phoneApp', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  before(async () => {
    app = await buildApp({ entry: 'src/main.tsx' });
  });

  after(() => Reflect.deleteProperty(globalThis, PHONE));

  it('gives one module, one stylesheet and the pictures as files', () => {
    assert.deepEqual(
      app.files.map((file) => file.replace(/-[\w-]{8}\.png$/, '-<hash>.png')),
      ['app.css', 'app.js', 'assets/picture-<hash>.png']
    );
    assert.match(app.code, /loaded-later/);
  });

  it('ignores the public folder', async () => {
    // Without the file the check of the output would prove nothing.
    await access(path.join(root, 'public', 'ignored.txt'));
    assert.ok(!app.files.includes('ignored.txt'));
  });

  it('builds into dist/ui unless the app says otherwise', async () => {
    const plugins = [phoneApp({ entry: 'src/main.tsx' })];
    const config = await resolveConfig({ root, configFile: false, plugins }, 'build');
    assert.equal(config.build.outDir, 'dist/ui');
  });

  it('has no imports, no React and no kit inside', () => {
    assert.doesNotMatch(app.code, /^\s*import\b(?!\.meta)|\bfrom\s*["']/m);
    assert.doesNotMatch(app.code, /\brequire\(/);
    // Something that only React's own code has.
    assert.doesNotMatch(app.code, /react\.transitional\.element|__CLIENT_INTERNALS/);
    assert.doesNotMatch(app.code, /the phone provides the kit itself/);
  });

  // Hooks throw with a second React, also those of the CommonJS package in the fixture.
  it('runs with the React and the kit of the phone', async () => {
    const askedBy: string[] = [];
    providePhone(kit, askedBy);
    const { default: phone } = await load(app.dir);

    const html = renderToStaticMarkup(React.createElement(phone.home));
    assert.match(html, /<main title="legacy-production">/);
    assert.match(html, /<button>Open<\/button>/);

    // The phone tells from it which resource the app belongs to.
    const url = pathToFileURL(path.join(app.dir, 'app.js')).href;
    assert.deepEqual(askedBy, [url]);
    // The address of a picture is right wherever the page is.
    const picture = app.files.find((file) => file.endsWith('.png'))!;
    assert.ok(html.includes(`src="${new URL(picture, url).href}"`));
  });

  it('says which part of the kit an older phone does not have', async () => {
    const { dir } = await buildApp({ entry: 'src/main.tsx' });
    providePhone({ ...kit, usePhotoPicker: undefined });
    await assert.rejects(load(dir), /needs a newer Bnana Phone: usePhotoPicker is missing/);
  });

  it('says that it needs the phone', async () => {
    const { dir } = await buildApp({ entry: 'src/main.tsx' });
    Reflect.deleteProperty(globalThis, PHONE);
    await assert.rejects(load(dir), /only runs in the Bnana Phone/);
  });

  it('puts all styles into one file, with the pictures next to it', async () => {
    const css = await readFile(path.join(app.dir, 'app.css'), 'utf8');
    assert.match(css, /\.fixture\s*\{/);
    assert.match(css, /\.later\s*\{/);
    const url = /url\(["']?(?:\.\/)?([^"')]+)/.exec(css)?.[1];
    assert.ok(app.files.includes(url!), `${url} is not a file of the app`);
  });

  it('gives no stylesheet for an app without styles', async () => {
    const { files } = await buildApp({ entry: 'src/plain.ts' });
    assert.deepEqual(files, ['app.js']);
  });

  for (const entry of ['with-worker', 'with-inline-worker', 'with-shared-worker']) {
    it(`refuses the worker of ${entry}.ts`, async () => {
      await assert.rejects(buildApp({ entry: `src/${entry}.ts` }), /AmericasM allows no workers/);
    });
  }

  it('refuses the URL of a stylesheet', async () => {
    await assert.rejects(
      buildApp({ entry: 'src/with-style-url.ts' }),
      /can't have the URL of \.\/styles\.css\?url/
    );
  });

  it('refuses an app that still imports something', async () => {
    const external = [/legacy/];
    await assert.rejects(
      buildApp({ entry: 'src/main.tsx' }, { rolldownOptions: { external } }),
      /can't resolve imports, but app\.js still has some: .*legacy/
    );
  });

  it('refuses what the phone does not provide', async () => {
    await assert.rejects(
      buildApp({ entry: 'src/with-root.ts' }),
      /does not provide react-dom\/client/
    );
  });

  it('refuses a URL that AmericasM refuses, in the module and in the styles', async () => {
    await assert.rejects(
      buildApp({ entry: 'src/with-link.ts' }),
      /refuse app\.js, .* https:\/\/example\.com\/docs#why\./
    );
    await assert.rejects(
      buildApp({ entry: 'src/with-remote-style.ts' }),
      /refuse app\.css, .* \/\/example\.com\/picture\.png\./
    );
  });

  it('makes a link that is only text harmless, but still a URL', async () => {
    const { dir, code } = await buildApp({
      entry: 'src/with-link.ts',
      textLinks: ['https://example.com/docs']
    });
    assert.doesNotMatch(code, /https:/);
    const { default: app } = await load(dir);
    assert.equal(app.help, 'Read links://example.com/docs#why');
    assert.equal(app.address(), '/docs');
  });

  it('keeps the source map right after such a link', async () => {
    const { dir, code } = await buildApp(
      { entry: 'src/with-link.ts', textLinks: ['https://example.com/docs'] },
      { sourcemap: true }
    );
    const map = new SourceMap(JSON.parse(await readFile(path.join(dir, 'app.js.map'), 'utf8')));
    const line = code.split('\n').findIndex((text) => text.includes('marker'));
    const column = code.split('\n')[line]!.indexOf('marker') - 1;
    const source = await readFile(path.join(root, 'src/with-link.ts'), 'utf8');
    const original = source.split('\n').findIndex((text) => text.includes('marker'));

    const entry = map.findEntry(line, column);
    assert.ok('originalLine' in entry);
    assert.deepEqual(
      [entry.generatedColumn, entry.originalLine, entry.originalColumn],
      [column, original, source.split('\n')[original]!.indexOf("'marker'")]
    );
  });
});

// A name that is missing there can't be imported, though the phone has it.
describe('provided', () => {
  const require = createRequire(import.meta.url);

  for (const name of Object.keys(provided).filter((name) => name !== '@bnana-phone/kit')) {
    it(`has every name of ${name}`, () => {
      const names = Object.keys(require(name)).filter((name) => !name.startsWith('__'));
      assert.deepEqual([...provided[name]!].sort(), names.sort());
    });
  }

  it('has every name of the kit', async () => {
    const code = await readFile(path.join(import.meta.dirname, '../src/index.js'), 'utf8');
    const names = [...code.matchAll(/^export const (\w+)/gm)].map((found) => found[1]);
    assert.deepEqual([...provided['@bnana-phone/kit']!].sort(), names.sort());
  });
});

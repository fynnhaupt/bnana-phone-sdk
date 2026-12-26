// Publishes what isn't on npm yet with `changeset publish`, and decides how it logs in.
//
// Packages are published with trusted publishing, without a token. That can only be set up for a
// package that is on npm already, so the first publish needs one: NPM_PUSH_TOKEN. It is only
// handed on while at least one public package of the workspace isn't on npm.
//
// `changeset publish` runs `pnpm publish` for each package. pnpm tries trusted publishing first,
// also with a token configured, and takes the token if npm says no. So a package that has it set
// up already doesn't use the token of a new one. pnpm doesn't read a token from the environment by
// itself, only through an .npmrc.

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

import { findNewPackages } from './npm-registry.ts';

const TOKEN = 'NPM_PUSH_TOKEN';

/** pnpm reads the same variable, so both ask the same registry. */
const registry = process.env.PNPM_CONFIG_REGISTRY ?? 'https://registry.npmjs.org/';

function publicPackages(): string[] {
  const list = execFileSync('pnpm list --recursive --depth -1 --json', {
    encoding: 'utf8',
    // On Windows pnpm is a .cmd file, which only a shell can start.
    shell: true
  } as const);
  return (JSON.parse(list) as { name?: string; private?: boolean }[]).flatMap((found) =>
    found.private === true || found.name === undefined ? [] : [found.name]
  );
}

function publish(env: NodeJS.ProcessEnv): number {
  const changesets = createRequire(import.meta.url).resolve('@changesets/cli/package.json');
  const bin = path.join(path.dirname(changesets), 'bin.js');
  const { status, error } = spawnSync(process.execPath, [bin, 'publish'], {
    env,
    stdio: 'inherit'
  });
  if (error !== undefined) throw error;
  return status ?? 1;
}

/** With the token in an .npmrc that only names the variable, so that it is never in a file. */
function publishWithToken(env: NodeJS.ProcessEnv, token: string): number {
  const folder = mkdtempSync(path.join(os.tmpdir(), 'bnana-publish-'));
  try {
    const npmrc = path.join(folder, '.npmrc');
    const { host, pathname } = new URL(registry.endsWith('/') ? registry : `${registry}/`);
    writeFileSync(npmrc, `//${host}${pathname}:_authToken=\${${TOKEN}}\n`);
    return publish({
      ...env,
      [TOKEN]: token,
      PNPM_CONFIG_NPMRC_AUTH_FILE: npmrc,
      // pnpm only adds it by itself with trusted publishing. It needs `id-token: write`.
      ...(env.GITHUB_ACTIONS === 'true' && { PNPM_CONFIG_PROVENANCE: 'true' })
    });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function warn(title: string, message: string): void {
  const isGitHub = process.env.GITHUB_ACTIONS === 'true';
  console.log(isGitHub ? `::warning title=${title}::${message}` : `${title}: ${message}`);
}

const { [TOKEN]: token, ...env } = process.env;
const names = publicPackages();
if (names.length === 0) throw new Error('Found no public package in the workspace.');
const newPackages = await findNewPackages(names, registry);

if (newPackages.length === 0) {
  console.log(`All packages are on npm (${names.join(', ')}): no token is used.`);
  process.exitCode = publish(env);
} else if (token !== undefined && token !== '') {
  console.log(`Not on npm yet: ${newPackages.join(', ')}. ${TOKEN} is used for the first publish.`);
  process.exitCode = publishWithToken(env, token);
} else {
  warn(
    `${TOKEN} is missing`,
    `${newPackages.join(', ')} can't be published: the first publish needs a token, as the secret ` +
      `${TOKEN} of the GitHub environment Deploy. See "Releases" in the README.`
  );
  // Goes on, as other packages may be published without it. The new ones fail in there.
  process.exitCode = publish(env);
}

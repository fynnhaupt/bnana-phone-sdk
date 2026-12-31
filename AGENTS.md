## Project

Bnana SDK: a monorepo of public npm packages for building on Bnana, which brings a phone to [AmericasM](https://github.com/Vonsek/AmericasM) servers. The repository is public, `bnana-core` is not: name it, but don't link to its files or copy its code.

## Stack

pnpm workspace, Turborepo, Node 26.

- Language: TypeScript 6, in the exact version that `typescript-to-lua` asks for
- Tooling: `eslint` (`typescript-eslint`, one config per package), `prettier` (one config in the root), `husky`, `lint-staged`
- Releases: `@changesets/cli`, `@changesets/changelog-github`
- Tests: Node's built-in runner, which runs TypeScript directly

There is no build step: the packages are handwritten `.d.ts` files, and plain `.js` with a `.d.ts` next to it where something runs.

## Layout

- `packages/contracts/` — `@bnana/contracts`: the types of the contract between core, data resource and adapter
- `packages/kit/` — `@bnana/kit`: the types for custom apps, and the Vite plugin that builds them
- `.changeset/` — pending changesets and their config
- `turbo.json` — the tasks Turborepo runs across packages; `//#` marks those of the root

Before working in a package, read its `AGENTS.md`.

## Commands

Run from the root:

| Command                     | Purpose                               |
| --------------------------- | ------------------------------------- |
| `pnpm turbo run type-check` | Check types, also with the type tests |
| `pnpm turbo run lint`       | ESLint, zero warnings allowed         |
| `pnpm turbo run lint:fix`   | ESLint with fixes                     |
| `pnpm turbo run format`     | Prettier check                        |
| `pnpm turbo run format:fix` | Prettier                              |
| `pnpm turbo run test`       | Run the tests                         |
| `pnpm changeset`            | Add a changeset                       |

For one package, add a filter, such as `--filter @bnana/kit`.

A Husky pre-commit hook runs lint-staged (Prettier only). The Check workflow runs `format`, `lint`, `type-check` and `test` on every PR.

## Releases

Every change that should ship needs a changeset that names the affected packages. On push to `main`, the Deploy workflow opens a release PR; merging it publishes the packages via `pnpm publish-package` (the same tasks as the Check workflow, then `changeset publish`). `.changeset/pre.json` keeps the repository in prerelease mode: versions end in `-rc.<n>`. A package that only has such versions gets them as `latest`: npm does that with the first one, and Changesets with the others. The tag `rc` stays at the first one, so don't name it in the docs.

npm login is trusted publishing, without a token: each package on npmjs.com names this repository, `deploy.yaml` and the environment `Deploy`. So don't rename any of them. Until the two packages have that, `deploy.yaml` also passes a token for the first publish; the README has the steps. Never put it on a command line, in a file or in the log.

## Conventions

- Run `format`, `lint`, `type-check` and `test` before you call a change done.
- The packages are release candidates of what `bnana-core` and `bnana-data` do. Where one of them can't do something yet, say so, and don't add what the design doesn't have.
- Plain, short, friendly English in docs and comments.

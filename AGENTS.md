## Project

Bnana Phone SDK: a monorepo of public npm packages for building on the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM). The repository is public, `bnana-phone-core` is not: name it, but don't link to its files or copy its code.

## Stack

pnpm workspace, Turborepo, Node 26.

- Language: TypeScript 6, in the exact version that `typescript-to-lua` asks for
- Tooling: `eslint` (`typescript-eslint`, one config per package and one for the root), `prettier` (one config in the root), `husky`, `lint-staged`
- Releases: `@changesets/cli`, `@changesets/changelog-github`
- Tests: Node's built-in runner, which runs TypeScript directly

There is no build step: the packages are handwritten `.d.ts` files, and plain `.js` with a `.d.ts` next to it where something runs.

## Layout

- `packages/contracts/` — `@bnana-phone/contracts`: the types of the contract between core, data resource and adapter
- `packages/kit/` — `@bnana-phone/kit`: the types for custom apps, and the Vite plugin that builds them
- `scripts/` — `publish.ts` publishes and decides how to log in to npm, `npm-registry.ts` asks whether a package is on npm, with their tests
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

Without `turbo run`, a command covers only the files of the root. For one package, add a filter, such as `--filter @bnana-phone/kit`.

A Husky pre-commit hook runs lint-staged (Prettier only). The Check workflow runs `format`, `lint`, `type-check` and `test` on every PR.

## Releases

Every change that should ship needs a changeset that names the affected packages. On push to `main`, the Deploy workflow opens a release PR; merging it publishes the packages via `pnpm publish-package` (the same tasks as the Check workflow, then `scripts/publish.ts`, which runs `changeset publish`).

- npm login is trusted publishing. `NPM_PUSH_TOKEN`, a secret of the GitHub environment `Deploy`, is only for a package that isn't on npm yet. The README has the setup.
- `scripts/publish.test.ts` runs the real `changeset publish` and `pnpm publish` against a registry of its own. When an update of either breaks it, how they log in has changed: read their source before you change the test.
- Never put the token on a command line, in a file or in the log.

## Conventions

- Run `format`, `lint`, `type-check` and `test` before you call a change done.
- The packages are a draft of something that isn't built yet. Say so where a reader could think it works, and don't add what the design doesn't have.
- Plain, short, friendly English in docs and comments.

# Bnana Phone SDK

<div>
  <a href="https://github.com/fynnhaupt/bnana-phone-sdk/actions/workflows/deploy.yaml">
    <img src="https://github.com/fynnhaupt/bnana-phone-sdk/actions/workflows/deploy.yaml/badge.svg" alt="Deploy">
  </a>
  <a href="https://github.com/fynnhaupt/bnana-phone-sdk/actions/workflows/audit.yaml">
    <img src="https://github.com/fynnhaupt/bnana-phone-sdk/actions/workflows/audit.yaml/badge.svg" alt="Audit">
  </a>
</div>

## What is this?

The npm packages for building on the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM).

> **Status: draft.** The packages describe what the phone is going to offer. The phone doesn't use the contract yet and can't load custom apps yet, so nothing you build with them runs in the game today, and names and types may still change.

## Packages

| Package                                        | Use it for                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [`@bnana-phone/contracts`](packages/contracts) | The types of the contract between the phone, its data resource and the adapter of a server           |
| [`@bnana-phone/kit`](packages/kit)             | Custom apps for the phone: the types of what an app can use, and the Vite plugin that builds the app |

Each package's README covers its installation and usage.

The phone itself is `bnana-phone-core`. It talks to one other resource for all its data, `bnana-phone-data`, and that one to the **adapter**, which connects it to the framework of a server.

## Development

Requires [Node.js](https://nodejs.org) 26 and [pnpm](https://pnpm.io). The repository is a pnpm workspace, with tasks run by [Turborepo](https://turborepo.dev). There is no build step.

```sh
pnpm install
```

Run these from the root to cover every package:

| Command                     | What it does                   |
| --------------------------- | ------------------------------ |
| `pnpm turbo run type-check` | Check types with TypeScript    |
| `pnpm turbo run lint`       | Lint with ESLint               |
| `pnpm turbo run lint:fix`   | Lint and fix with ESLint       |
| `pnpm turbo run format`     | Check formatting with Prettier |
| `pnpm turbo run format:fix` | Fix formatting with Prettier   |
| `pnpm turbo run test`       | Run the tests                  |

To run a task for one package, add a filter, such as `--filter @bnana-phone/kit`.

## Releases

Releases are managed with [Changesets](https://github.com/changesets/changesets). Add one with `pnpm changeset` for every change that should land in a release. On push to `main`, the Deploy workflow opens a release PR; merging it publishes the packages to npm.

The repository is in [prerelease mode](https://changesets.dev/guides/prereleases): releases are versions such as `0.1.0-rc.0`, under the npm tag `rc` and not `latest`. `pnpm changeset pre exit` ends that.

The workflow logs in to npm with [trusted publishing](https://docs.npmjs.com/trusted-publishers), without a token. On npmjs.com, each package names this repository, the workflow file `deploy.yaml` and the environment `Deploy` as its trusted publisher.

## License

[MIT](LICENSE)

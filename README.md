# Bnana SDK

<div>
  <a href="https://github.com/fynnhaupt/bnana-sdk/actions/workflows/deploy.yaml">
    <img src="https://github.com/fynnhaupt/bnana-sdk/actions/workflows/deploy.yaml/badge.svg" alt="Deploy">
  </a>
  <a href="https://github.com/fynnhaupt/bnana-sdk/actions/workflows/audit.yaml">
    <img src="https://github.com/fynnhaupt/bnana-sdk/actions/workflows/audit.yaml/badge.svg" alt="Audit">
  </a>
</div>

## What is this?

The npm packages for building on Bnana, which brings a phone to [AmericasM](https://github.com/Vonsek/AmericasM) servers.

> **Status: release candidate.** Names and types may still change.

The packages were called `@bnana-phone/contracts` and `@bnana-phone/kit` up to `0.1.0-rc.2`. Those get no updates any more.

## Packages

| Package                                  | Use it for                                                                             |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| [`@bnana/contracts`](packages/contracts) | The types of the contract between core, the data resource and the adapter of a server  |
| [`@bnana/kit`](packages/kit)             | Custom apps: the types of what an app can use, and the Vite plugin that builds the app |

Each package's README covers its installation and usage.

The apps are in `bnana-core`, and `bnana-phone` is the device they run on. Core talks to one other resource for all its data, `bnana-data`, and that one to the **adapter**, which connects it to the framework of a server.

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

To run a task for one package, add a filter, such as `--filter @bnana/kit`.

## Releases

Releases are managed with [Changesets](https://github.com/changesets/changesets). Add one with `pnpm changeset` for every change that should land in a release. On push to `main`, the Deploy workflow opens a release PR; merging it publishes the packages to npm.

The repository is in [prerelease mode](https://changesets.dev/guide/prereleases): releases are versions such as `0.1.0-rc.3`. Install them by version, as neither of the npm tags `rc` and `latest` is sure to be the newest one. `pnpm changeset pre exit` ends that.

The workflow logs in to npm with [trusted publishing](https://docs.npmjs.com/trusted-publishers), without a token. On npmjs.com, each package names this repository, the workflow file `deploy.yaml` and the environment `Deploy` as its trusted publisher.

npm only lets you set that up for a package that exists, so a new package needs a token for its first version.

## License

[MIT](LICENSE)

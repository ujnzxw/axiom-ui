# Local runbook

These commands support development and verification. They do not publish packages or deploy an application.

## Requirements

- Node 22.18 or newer
- pnpm 12.14
- A local Chrome installation for browser verification
- Electron only when verifying an Electron consumer

## Build and test

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm docs:build
pnpm format:check
```

The token build validates WCAG contrast for every preset and scheme. TypeScript checks package contracts. Package tests cover tokens, theme compilation, React and Vue behavior, registry parity, audit rules, CLI commands and structured rendering.

## Documentation studio

```sh
pnpm docs:dev
```

Open `http://127.0.0.1:4180/`. The routes cover Foundations, Components, AI Native, Generative UI, Agent Skills, Patterns, Templates and Theme Playground. Use the preset selector and color scheme control to verify themes. The Playground compiles a scoped theme from the same public function shipped in the tokens package.

## Local packages

```sh
pnpm pack:local
pnpm check:release
```

The pack command discovers workspace packages from `packages/`, reads their versions and writes tarballs plus `releases/checksums.json`. The verifier checks hashes, manifest completeness and package version consistency. Tarballs are ignored by Git unless explicitly published by a separate release process.

To consume locally, install tarballs by version or use `axiom-ui sync --to <directory>` for the catalog, checksummed manifest and agent Skill. An application should keep its brand configuration in its own repository.

## Audit

```sh
node packages/cli/dist/cli.js audit src
node packages/cli/dist/cli.js doctor
node packages/cli/dist/cli.js components approval --category ai
```

Audit rules identify token violations, unnamed icon buttons, unsafe HTML and disallowed imports. Baselines suppress specific fingerprints only; they are technical debt with an expiry condition.

## Rollback

Source changes are recoverable through Git. Generated artifacts can be rebuilt from source. For an application, rollback consists of restoring the previous vendor tarballs, dependency lockfile and theme configuration, then rerunning its existing gates.

## Evidence

Record browser version, viewport, theme, scheme, density and fixture state for UI evidence. Check desktop and narrow layouts, keyboard focus, meaningful loading and error states, console errors and horizontal overflow. Separate automated gate results from visual judgment.

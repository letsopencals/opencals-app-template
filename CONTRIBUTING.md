# Contributing

Thanks for improving the Opencals app template. Every app built on Opencals starts from this repo, so a change here should keep it small, readable and copyable.

## What belongs here

- **Yes**: fixes, clearer code or docs, and examples every app needs
- **No**: features only some apps need, extra dependencies, or infrastructure. Those belong in your own app.

The platform wiring files (they start with `// Opencals platform wiring: configure, don't edit.`) are thin calls into `@opencals/app-bridge-next`. Fix behaviour in that package rather than here.

## Making a change

1. Fork the repo and create a branch.
2. Install and run the app as the README describes.
3. Make the change, with a test beside any parser, action or webhook handler you touch.
4. Run the checks CI runs:

   ```bash
   npm run typecheck
   npm run lint
   npm run format:check
   npm test
   npm run build
   ```

5. Open a pull request that says what changes for someone starting an app, and why.

Keep code comments about what the code does now or why a constraint exists. Leave history (issues, plans, reviews) to the pull request.

## Before launch

The `@opencals` packages aren't published to npm yet, so `npm install` can't find them. Until they are, install them from local checkouts with the pre-launch script:

```bash
scripts/use-local-packages.sh
```

It expects these checkouts next to this repo, or in the folder named by `OPENCALS_PACKAGES_DIR`:

| Folder                            | Package                     |
| --------------------------------- | --------------------------- |
| `apps-r/packages/app-bridge-next` | `@opencals/app-bridge-next` |
| `frontend/packages/app-bridge`    | `@opencals/app-bridge`      |
| `frontend/packages/ui`            | `@opencals/ui`              |
| `admin-sdk`                       | `@opencals/admin-sdk`       |

The script builds each package, packs it with `npm pack` into `.local-packages/` (ignored by git), and installs the tarballs with every other dependency, then checks that `@opencals/app-bridge` is installed once. It doesn't change `package.json` or write a lockfile. Pass `--skip-build` to pack the packages' existing builds. Run it again after a package changes.

Until launch:

- There is no `package-lock.json`: a lockfile can't resolve packages that aren't published. Without one, CI skips its checks with a notice, so run them yourself (above). Once `package-lock.json` is committed, CI runs every check and fails on any of them.

At launch:

1. Publish the packages. Bump the ranges between them together: the `@opencals/*` ranges in this `package.json` and the ones each package declares for the others (`@opencals/app-bridge-next` depends on `@opencals/app-bridge` and `@opencals/admin-sdk`). A `^0.0.1` range matches only `0.0.1`, so a package published at a new version with a stale range elsewhere installs twice.
2. Delete `scripts/use-local-packages.sh`, `scripts/pin-local-versions.mjs`, this section and the pre-launch note under “Run it locally” in the README, which links here.
3. Run `npm install`, then `npm run check:app-bridge`: it fails when `@opencals/app-bridge` is installed more than once, which breaks every dashboard hook. CI runs it too.
4. Commit `package-lock.json`. From then on CI runs every check; remove its lockfile step and the `if:` on each later step in `.github/workflows/ci.yml`, so a deleted lockfile fails CI instead of skipping it.
5. Confirm the security contact address in `SECURITY.md` and remove its placeholder note.

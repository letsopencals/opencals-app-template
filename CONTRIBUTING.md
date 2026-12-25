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
   npm run check:app-bridge
   npm run typecheck
   npm run lint
   npm run format:check
   npm run i18n:check
   npm test
   npm run build
   ```

   CI also runs `npm run scan:release`, which looks for secrets and private references in the tracked files and the history. While the repository is private it runs `npm run scan:files`, which leaves out the history. It needs [gitleaks](https://github.com/gitleaks/gitleaks) installed.

5. Open a pull request that says what changes for someone starting an app, and why.

Keep code comments about what the code does now or why a constraint exists. Leave history (issues, plans, reviews) to the pull request.

## Before launch

The `@opencals` packages aren't published to npm yet, so `npm install` can't find them. Until they are, install them from a folder with one tarball of each, made with `npm pack` in the package's own repo:

```bash
scripts/use-local-packages.sh path/to/tarballs
```

The folder can also come from `OPENCALS_TARBALLS_DIR`. The script installs `@opencals/admin-sdk`, `@opencals/app-bridge`, `@opencals/app-bridge-next` and `@opencals/ui` from it with every other dependency, then checks that `@opencals/app-bridge` is installed once. It doesn't change `package.json` or write a lockfile. Run it again after a package changes.

There is no `package-lock.json` yet: a lockfile can't resolve packages that aren't published. Without one, CI skips every check except the release scan with a notice, so run them yourself (above).

At launch, once the packages are on npm:

1. Delete `scripts/use-local-packages.sh`, this section and the note under “Run it locally” in the README that links here.
2. Delete `node_modules`, run `npm install`, then `npm run check:app-bridge`.
3. Commit `package-lock.json`, and remove the lockfile step and the `if:` on each later step in `.github/workflows/ci.yml`, so a deleted lockfile fails CI instead of skipping it.
4. Run `npm run scan:before-release` by hand before the repository becomes public. It scans the files and the full history, like `scan:release`, with extra terms: `RELEASE_SCAN_TERMS_FILE` names a file kept outside the repository, one term per line, and the script fails when it isn't set or holds no terms. Keep those terms out of CI, where the log would show which lines match.
5. Publish from a new repository with a new history: the scan reports old findings in the history of the private one. In a private repository CI scans the files only, and from the moment it is public the history too, so check that the first CI run after that ran `scan:release`.

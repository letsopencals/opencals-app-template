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

   CI also runs `npm run scan:release`, which looks for secrets and private references in the tracked files and the history. It needs [gitleaks](https://github.com/gitleaks/gitleaks) installed.

5. Open a pull request that says what changes for someone starting an app, and why.

Keep code comments about what the code does now or why a constraint exists. Leave history (issues, plans, reviews) to the pull request.

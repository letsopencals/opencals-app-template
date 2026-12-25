# AGENTS.md

This is an Opencals embedded app: a Next.js 16 App Router app (React 19, TypeScript strict, Tailwind 4) that the Opencals dashboard shows in a frame. `README.md` explains how it works; the package docs it links to are the reference.

## Which files you may change

Platform wiring files start with `// Opencals platform wiring: configure, don't edit.` Change only their configuration values, never their structure:

- `opencals.server.ts`: `appHandle`, `access`, `storage`, `locales` and other `createOpencalsApp` options
- `proxy.ts`: the `matcher` only
- `next.config.ts`: Next options inside `withOpencals({ ... })`
- `i18n/request.ts`: nothing; list a new message namespace in `i18n/namespaces.ts` and `global.d.ts`
- `app/layout.tsx`: `metadata` and the provider's `navMenu` only (its labels are `t()` calls)
- `app/(extensions)/layout.tsx`: nothing; it is the layout of the dashboard extensions
- `app/api/webhooks/route.ts`: the topic-to-handler map only
- `app/api/compliance/route.ts`: nothing; change what it erases in `lib/webhooks/erase-store-data.ts`

Everything else is the app’s own code. Put it where its role says:

- **`app/`**: routes only (`page.tsx`, `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`, `route.ts`). A page composes components and calls `lib/`; it defines no components inline.
- **`actions/`**: files that start with `'use server'`, one per feature
- **`components/`**: one exported component per file, named after the file (`note-form.tsx` exports `NoteForm`). Add `'use client'` only when the component needs state, effects or bridge hooks.
- **`lib/`**: logic and data access with no React or Next imports. Start a module with `import 'server-only'` when it must never reach the browser (storage, secrets).

Imports go one way: `app/` imports `actions/`, `components/` and `lib/`; `components/` imports `actions/` and `lib/`; `lib/` imports none of them.

## Adding a page

1. Create `app/<path>/page.tsx` as an async server component.
2. Start with the session, and render the refresh component without one:

   ```tsx
   const auth = await opencals.authenticate.optional();
   if (!auth) {
   	return <OpencalsSessionRefresh />;
   }
   ```

3. Render a title-bar component, and add the page to the provider's `navMenu` in `app/layout.tsx` for a link in the dashboard sidebar.
4. Navigate inside the app with `<Link>` or `router.push(path)`. `<OpencalsProvider>` reports each route change to the dashboard, so its address bar follows; don’t call `useNavigate` for that.

## Adding a server action

- Wrap the body in `opencals.action(parse, fn)`, or `opencals.action(fn)` when it takes no input. Never export an unwrapped action: the wrapper is what checks the session.
- Write `parse` in `lib/` with zod (`schema.parse`) and test it. It must reject everything `fn` can’t handle.
- Scope every read and write to `session.storeId` (and `session.userId` for a member’s own data). Never trust a store or member id sent by the client.
- Return plain data. Results are `{ ok: false, error: 'unauthorized' | 'invalid_input' }` or what `fn` returns.
- Call it from a client component through `useOpencalsAction(action)`.
- Test it beside the action (`actions/<feature>.test.ts`) with `runAction(action, input, { session })` from `@opencals/app-bridge-next/testing`, which runs it as a session made by `sessionFromVerifiedClaims`. `actions/notes.test.ts` shows how.

## Calling the Admin API

- Use `auth.admin.member()` (or `admin.store()` with `access: { store: true }`). Handle the `NoAccess` result (`ok: false`).
- Use the `@opencals/admin-sdk` client it returns. Never write `fetch` calls to the API, and never exchange tokens yourself.
- Never log, store or send to the browser a session token or an Admin API token.
- Errors are `OpencalsAdminError`; branch on `error.code`, not the message.

## Dashboard and UI

- Use `@opencals/ui` components (`Card`, `Button`, `Alert`, `Textarea`, ...) and Tailwind classes on its tokens (`text-muted-foreground`, `bg-card`).
- Paint no background on `html`, `body` or the page: the app shows the dashboard’s canvas.
- `dark:` utilities follow the dashboard’s colour scheme: the provider sets the `dark` class on `<html>` while the dashboard is dark (`darkClass={false}` on the provider turns that off). Don’t read `prefers-color-scheme`.
- For the title bar, toasts and confirm dialogs, use the hooks from `@opencals/app-bridge/react`, not your own chrome. Sidebar links come from the provider's `navMenu` in `app/layout.tsx`.
- When code needs the app's full address (an OAuth redirect URL, a link for an email), build it from `APP_BASE_URL`, not from the request. Don't set `allowedDevOrigins` yourself: `withOpencals` adds that host in `next dev`.
- No cookies for app state (the frame is third-party) and no `window.top`.

## Text and languages

- Never write user-facing text as a literal. Every string (headings, labels, buttons, toasts, confirm dialogs, `aria-label`s, errors) is `t('key')`, with its words in `messages/en/<namespace>.json`: `const t = useTranslations('namespace')` from `next-intl` in components, `const t = await getTranslations('namespace')` from `next-intl/server` in async pages and server code. `lib/` has no text: it returns codes, and the component picks the words.
- Keys are typed by the English files: `npm run typecheck` fails on one that isn't there. Write them as literals and never cast a key. For a code, build a map of `t()` calls in the component.
- Values go in ICU arguments (`t('greeting', { name })` for `Hello {name}`), counts in plurals (`{count, plural, one {# note} other {# notes}}`), inline markup in `t.rich` with tags.
- After adding or changing strings, write them in `messages/<locale>/*.json` for every language in `locales`, delete the keys nothing uses, and run `npm run i18n:check`. A new namespace is a file in every language, a name in `i18n/namespaces.ts` and a line in `global.d.ts`. Give a key whose meaning changes a new name, so `i18n:check` reports the languages still to translate.
- Dates, times and numbers: next-intl's `useFormatter`/`getFormatter`, with the store's time zone.

## Dashboard extensions

Extensions are pages the dashboard frames on its own appointment, order and customer pages: a block (a card) or an action (an item in More actions that opens a dialog). They live in `app/(extensions)/extensions/<name>/page.tsx`, under the `app/(extensions)/layout.tsx` layout (platform wiring).

- Start the page with `const auth = await opencals.authenticate.extension('<target>')`, and render `<OpencalsOpenInApp reason={auth.reason} />` (from `@opencals/app-bridge-next/react`, with `t()` texts) when `!auth.ok`. Never use `authenticate.optional()` or `<OpencalsSessionRefresh />` here: full-page helpers refuse extension tokens. Only a missing token is fetched again, once, by `<OpencalsOpenInApp />` itself.
- The record is `auth.extension.selected.id`, from the signed token. Never read a record id from `searchParams`, the URL, a cookie or an action's input. `useExtension()?.resourceId` is for display only.
- Server actions of an extension use `opencals.action.extension('<target>', parse, fn)` and read the record from `fn`'s `extension.selected.id`. Use the target of the page the action is called from: a block and an action are two targets, so each needs its own server action; share the logic in `lib/`.
- Wrap a block's content in `<ExtensionBlock>` (padding, no background). Pass `hidden` and a `summary` (a `t()` call, up to 60 characters) when the record has nothing to show. In an action's dialog, close with `useExtension()?.close({ refresh: true })` after a change, or `close()` to cancel.
- Nothing in an extension may take the viewport's height (`min-h-screen`, `h-screen`, `h-dvh`, `100vh`): the dashboard sizes the frame to the content. Use padding, not margins, on the outer element.
- No title bar, nav menu, `useNavigate`, `useConfirm` or redirects in extensions: the dashboard drops them. Toasts, links opened in a new tab (`_blank`) and `useExtension()?.openApp(path)` work.
- Add the handle, target, title and path to the README's extensions table, so whoever sets up the app can declare it on the app's page in the organization (the app also needs the record's view key: `appointments.view`, `orders.view` or `customers.view`).
- Test each extension action with `runAction` and a session from `testExtensionSession(target, recordId)` in `test/session.ts`, including a full-page session and another target's being answered `unauthorized`. `actions/appointment-notes.test.ts` shows how.

## Webhooks

Add a handler in `lib/webhooks/<name>.ts` typed `TopicHandler<'<topic>'>`, and map the topic to it in `app/api/webhooks/route.ts`. Handlers must be idempotent: delivery is at least once. Throw to make Opencals retry.

When the app starts keeping data of its own (in a database, per store or per customer), erase it in `lib/webhooks/erase-store-data.ts` too: `shop/redact` for a store's data, `customers/redact` for a customer's.

## Before you finish

Run these and fix what they report:

```bash
npm run i18n:check
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

Add or update a test beside each parser, action and webhook handler you change (`*.test.ts`).

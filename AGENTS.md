# AGENTS.md

This is an Opencals embedded app: a Next.js 16 App Router app (React 19, TypeScript strict, Tailwind 4) that the Opencals dashboard shows in a frame. `README.md` explains how it works; the package docs it links to are the reference.

## Which files you may change

Platform wiring files start with `// Opencals platform wiring: configure, don't edit.` Change only their configuration values, never their structure:

- `opencals.server.ts`: `appHandle`, `access`, `storage` and other `createOpencalsApp` options
- `proxy.ts`: the `matcher` only
- `next.config.ts`: Next options inside `withOpencals({ ... })`
- `app/layout.tsx`: `metadata` and the provider's `navMenu` only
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

3. Render a title-bar component, and add the page to `NAV_ITEMS` in `lib/navigation.ts` for a link in the dashboard sidebar.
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
- For the title bar, toasts and confirm dialogs, use the hooks from `@opencals/app-bridge/react`, not your own chrome. Sidebar links come from `NAV_ITEMS` in `lib/navigation.ts`.
- No cookies for app state (the frame is third-party) and no `window.top`.

## Webhooks

Add a handler in `lib/webhooks/<name>.ts` typed `TopicHandler<'<topic>'>`, and map the topic to it in `app/api/webhooks/route.ts`. Handlers must be idempotent: delivery is at least once. Throw to make Opencals retry.

When the app starts keeping data of its own (in a database, per store or per customer), erase it in `lib/webhooks/erase-store-data.ts` too: `shop/redact` for a store's data, `customers/redact` for a customer's.

## Before you finish

Run these and fix what they report:

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

Add or update a test beside each parser, action and webhook handler you change (`*.test.ts`).

# Opencals app template

Start an app that runs inside the Opencals dashboard. This is a Next.js 16 app with the Opencals platform wiring already in place: the session, Admin API access, server actions, webhooks and the dashboard’s look. You write pages, actions and components; the few platform files you configure once and then leave alone.

## What an Opencals embedded app is

An embedded app is your own web app that the Opencals dashboard shows in a frame, under **Apps** in its sidebar. When a store member opens it, the dashboard loads your app URL with a short-lived session token. Your server verifies that token, so every page and action knows which store and which member it serves. With the token, your app can call the Opencals Admin API as that member.

Inside the frame, your app talks to the dashboard around it: it sets the title bar, adds links to the sidebar, shows toasts and asks for confirmation in the dashboard’s own dialogs. It also takes the dashboard’s theme, so it looks like part of Opencals in light and dark mode.

This template shows each of those pieces once:

- **The session**: the overview page shows the store, the member and their access level
- **The Admin API**: the overview page reads the store with `admin.member()`
- **A server action**: the notes page saves a note through an action that checks the session and validates its input
- **The dashboard**: a title bar with a button, sidebar links, toasts, a confirm dialog and the dashboard’s theme
- **Dashboard extensions**: a note block on the dashboard’s appointment page, and an “Add note” action in its More actions menu
- **Webhooks**: `/api/webhooks` logs each `appointments/created` delivery
- **Compliance**: `/api/compliance` erases the store’s notes and Admin API tokens when Opencals sends `shop/redact`

## Set up once, then build your app

Two kinds of files live in this repo. The platform files start with `// Opencals platform wiring: configure, don't edit.` You set their configuration once; everything else is yours.

| Set up once (configure, don’t edit)                                                           | Your app (edit freely)                                                          |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `opencals.server.ts`: the app’s one config (handle, access, storage, languages)               | `app/**/page.tsx`: your pages                                                   |
| `proxy.ts`: the frame headers and the first page load’s session token                         | `app/loading.tsx`, `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx` |
| `next.config.ts`: the Next config, wrapped with `withOpencals`                                | `actions/`: server actions, one file per feature                                |
| `app/layout.tsx`: the head script, the dashboard provider and its sidebar links               | `components/`: one component per file                                           |
| `app/api/webhooks/route.ts`: one line per webhook topic you handle                            | `lib/`: your logic, data access and webhook handlers                            |
| `app/api/compliance/route.ts`: the compliance URL, with its erase handler                     | `messages/`: the app’s words, one folder per language                           |
| `i18n/request.ts`, `i18n/with-english.ts`: next-intl’s language and messages for each request | `i18n/namespaces.ts`, `global.d.ts`: the list of message files, and their types |
| `app/(extensions)/layout.tsx`: the layout of the dashboard extensions                         | `app/(extensions)/loading.tsx`, `app/(extensions)/error.tsx`                    |

`app/globals.css` sits in between: keep its two imports and add your own styles below them.

## Before you start

You need:

- **Node.js 22.12 or a later 22, 24, or 26 and later**: the versions Vitest supports
- **An Opencals organization with a store** to install the app on
- **An app in your organization**: in the dashboard, open your organization’s **Apps** page and create one. Turn on **Embedded in the dashboard**, and copy its client id and client secret.
- **A public https address for your local server**: the dashboard frames your app from there, and Opencals sends webhooks to it. A tunnel (Cloudflare Tunnel or ngrok, for example) gives you one.

## Run it locally

1. Start your tunnel to `http://localhost:3000`, and set the app’s **App URL** in Opencals to the tunnel’s address.
2. Copy the environment file and fill it in. `.env.example` describes each variable. Set `APP_BASE_URL` to the tunnel’s address, and `OPENCALS_DASHBOARD_URL` to the origin of the dashboard you open the app from: the app can’t serve a page without it.

   ```bash
   cp .env.example .env.local
   ```

3. Install and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

   Until the `@opencals` packages are published to npm, `npm install` can’t find them. Install them from tarballs as [Before launch in CONTRIBUTING.md](CONTRIBUTING.md#before-launch) describes, then run `npm run dev`.

4. Install the app on your store, then open it from **Apps** in the dashboard sidebar.

Opened outside the dashboard, the app shows “Open this app from your Opencals dashboard.” That’s expected: only the dashboard sends a session token.

To receive webhooks locally, subscribe the app to `appointments/created` with the address `<APP_BASE_URL>/api/webhooks`, and set `OPENCALS_WEBHOOK_SECRET` to the app’s webhook signing secret.

### The app’s public address

`APP_BASE_URL` is the address the app is reached at from outside. In `next dev`, `withOpencals` in `next.config.ts` adds its host to Next’s `allowedDevOrigins`, so the dev server answers the script and hot-reload requests that come through your tunnel. Next reads it at startup: restart the dev server when the tunnel’s address changes. When your code needs a full address of its own, such as an OAuth redirect URL, build it from `APP_BASE_URL` too, not from the request, which can carry the local address behind a tunnel.

These addresses in Opencals start with it as well:

| Setting in Opencals | Address                         |
| ------------------- | ------------------------------- |
| App URL             | `<APP_BASE_URL>`                |
| Webhook addresses   | `<APP_BASE_URL>/api/webhooks`   |
| Compliance URL      | `<APP_BASE_URL>/api/compliance` |

## How the pieces fit

### Pages read the session

A page asks for the session with `opencals.authenticate.optional()`. Without one, it renders `<OpencalsSessionRefresh />`, which fetches the page again with a fresh token from the dashboard. A reload needs this, because the token is removed from the address bar on the first load.

```tsx
const auth = await opencals.authenticate.optional();

if (!auth) {
	return <OpencalsSessionRefresh />;
}

const member = await auth.admin.member();
```

### The Admin API

`auth.admin.member()` answers `{ ok: true, client }`, where `client` is an [`@opencals/admin-sdk`](https://github.com/letsopencals/admin-sdk) client acting as the member. It answers a `NoAccess` result when the member can’t use the API, which `components/no-access-alert.tsx` explains. The package exchanges the session token for an Admin API token on first use and keeps it in storage until it expires. Use `admin.store()` and set `access: { store: true }` when the app acts for the whole store.

```ts
const { data: store } = await member.client.store.get();
```

### Server actions

Wrap every action in `opencals.action(parse, fn)`. It verifies the session from the request, then runs `parse` on the input. A refused session answers `{ ok: false, error: 'unauthorized' }` and input that `parse` throws on answers `{ ok: false, error: 'invalid_input' }`, so `fn` only ever runs with a member and checked input. See `actions/notes.ts` and its parser, `lib/notes/note-input.ts`.

On the client, call actions through `useOpencalsAction(action)`. When a session token expires in flight, it gets a new one from the dashboard and calls the action once more.

### The dashboard around the app

`<OpencalsProvider>` in `app/layout.tsx` keeps the dashboard and the app in step. It puts the `navMenu` links under the app in the dashboard sidebar, and it reports each of the app’s route changes to the dashboard’s address bar. Navigate with `<Link>` or `router.push` as in any Next.js app.

The hooks in `@opencals/app-bridge/react` do the rest: `useTitleBar`, `useToast`, `useConfirm` and `useHostContext`. The components in `components/` use each of them. The dashboard’s theme reaches the page as CSS variables, so the [`@opencals/ui`](https://www.npmjs.com/package/@opencals/ui) components follow it into dark mode. The provider also sets the `dark` class on `<html>` while the dashboard is dark, so Tailwind’s `dark:` utilities follow the dashboard, not the device’s setting. Pass `darkClass={false}` to the provider to turn that off. The page paints no background of its own and shows the dashboard’s canvas.

### Languages

The dashboard opens the app in the member’s language, one of the 17 it speaks, and reloads it when the member switches. The app is translated with [next-intl](https://next-intl.dev): `opencals.locale()` gives the member’s language in pages, server actions and route handlers, as one of the `locales` in `opencals.server.ts`, and English for any other; `i18n/request.ts` loads that language’s messages, with the English text wherever one is missing or empty. The template ships English only (`locales: ['en']`).

Every string the app shows is a `t('key')` call: `useTranslations('namespace')` from `next-intl` in components (server or client), `await getTranslations('namespace')` from `next-intl/server` in async pages and server code. The words are in `messages/<locale>/<namespace>.json`. `global.d.ts` types the keys by the English files, so `npm run typecheck` fails on a key English doesn’t have. Format dates and times with next-intl’s formatter (`useFormatter`), naming the store’s time zone.

To add a string, add its key to `messages/en/<namespace>.json` and to every other language, and call `t()` with it. A new namespace also goes in `i18n/namespaces.ts` and `global.d.ts`.

To add a language:

1. Add it to `locales` in `opencals.server.ts` (`DASHBOARD_LOCALES` from `@opencals/app-bridge-next` lists all of the dashboard’s).
2. Copy `messages/en` to `messages/<locale>`.
3. Translate every value. Keep each `{argument}` and `<tag>` as it is in English, and write a count’s plural forms as the language needs them (`{count, plural, one {# note} few {# notes} other {# notes}}`).
4. Run `npm run i18n:check`: it fails while a language misses a key, has an empty value or a different `{argument}`.

`app/global-error.tsx` stays in English: it replaces the layout that knows the language.

### Dashboard extensions

An extension is a small page of your app that the dashboard shows on one of its own pages, bound to the record that page shows. A **block** is a card on the page; an **action** is an item under your app’s name in the page’s **More actions** menu, and opens a dialog. The template has one of each on the appointment page, both on the appointment’s note:

| Handle             | Target                       | Title          | Path                           |
| ------------------ | ---------------------------- | -------------- | ------------------------------ |
| `appointment-note` | `appointment.details.block`  | `Booking note` | `/extensions/appointment-note` |
| `add-note`         | `appointment.details.action` | `Add note`     | `/extensions/add-note`         |

The pages live in `app/(extensions)/`, a route group whose layout has no title bar, no sidebar links and nothing that takes the window’s height: the dashboard sizes the frame to the content. The block page reads the session with `opencals.authenticate.extension('appointment.details.block')`, which answers `{ ok: false, reason }` for any token not minted for that block, and renders `<OpencalsOpenInApp reason={auth.reason} />` then: a frame reloaded without its token (`reason` `missing`) gets one from the dashboard once and reloads, a refused one stays as it is. The appointment comes from the token, as `auth.extension.selected.id`, never from the URL. Its server actions use `opencals.action.extension(target, parse, fn)`, which checks the same and hands `fn` the same id (`actions/appointment-notes.ts`). The block wraps its content in `<ExtensionBlock>` and hides itself while the appointment has no note. The action’s dialog saves the note and closes with `useExtension()?.close({ refresh: true })`, so the dashboard refreshes the page and the block shows the new note.

#### Add a dashboard extension

1. **Write the page** under `app/(extensions)/extensions/<name>/page.tsx`, starting with `opencals.authenticate.extension('<target>')`, and its actions with `opencals.action.extension('<target>', parse, fn)`. Use the target of the page the action belongs to: a block and an action are two targets, so each has its own server action.
2. **Give the app the record’s view key** on its app page in your organization: `appointments.view`, `orders.view` or `customers.view`. Without it the dashboard doesn’t show the extension.
3. **Declare it** on the app’s page in your organization, under **Extensions**: a handle (lower-case letters, digits and hyphens), the target, a title of up to 40 characters (the dashboard shows it with your logo) and the page’s path. The table above has the template’s two. The app must be embedded.
4. **Open a record.** Saved declarations show in every store with the app installed, on the next page view, to members whose level opens the app. Run `npm run dev` with your tunnel as in [Run it locally](#run-it-locally), open an appointment in the dashboard, and the block appears in its sidebar; the action is under **More actions**, then your app’s name. Edit the page and reload the dashboard page to see the change.

Targets: `appointment.details.block`, `order.details.block`, `customer.details.block`, and the same three pages with `.action`. A page can have one block and up to five actions from each app; an app can declare up to 20. A block is 48 to 300 px high (taller content gets “Show more”); a dialog is 560 px wide, or 720 px with `size: large`. An extension can send toasts (shown with your app’s name), open links in a new tab, and open your app’s full page with `useExtension()?.openApp('/path')`; the title bar, sidebar links, confirm dialogs and navigation are for full pages only. The [package docs](https://github.com/letsopencals/app-bridge/tree/main/packages/app-bridge-next#dashboard-extensions) have the details.

### Webhooks

`app/api/webhooks/route.ts` maps each topic to a handler in `lib/webhooks/`. The package checks the signature before your handler runs and skips deliveries it already handled. Delivery is at least once, so make each handler safe to run twice.

`app/api/compliance/route.ts` is the app’s compliance URL. Opencals sends it `shop/redact` 48 hours after a store uninstalls the app, and `customers/redact` when a customer’s personal data is erased. Its handler, `lib/webhooks/erase-store-data.ts`, deletes the store’s notes and calls `opencals.tokens.forgetStore` for `shop/redact`. The app keeps no customer data, so `customers/redact` erases nothing. When your app stores more, erase it there too.

## Storage in production

`opencals.server.ts` passes storage as a function, which the package calls at first use, so `next build` never builds it:

```ts
storage: () => memoryStorage({ key: APP_HANDLE }),
```

Memory storage keeps Admin API tokens and handled webhook deliveries in the server’s memory. The key makes every Next bundle of one server share the same memory. It loses everything on restart and doesn’t share it between server instances, so use it for development only. In production, implement `AppStorage` over your own database and return it from the same function, where settings that exist only at run time are already set:

```ts
import type { AppStorage } from '@opencals/app-bridge-next';

export function databaseStorage(): AppStorage {
	return {
		tokens: {
			get: (key) => db.tokens.find(key),
			put: (key, record) => db.tokens.putIfNewer(key, record),
			delete: (key, tokenEnc) => db.tokens.delete(key, tokenEnc),
			deleteByPrefix: (prefix) => db.tokens.deleteByPrefix(prefix),
		},
		nonces: {
			claim: (key, ttlSeconds) => db.nonces.insertIfAbsent(key, ttlSeconds),
			has: (key) => db.nonces.exists(key),
			release: (key) => db.nonces.delete(key),
		},
	};
}
```

Then pass `storage: () => databaseStorage()` in `opencals.server.ts`. Each method’s contract is in the [`@opencals/app-bridge-next` README](https://github.com/letsopencals/app-bridge/tree/main/packages/app-bridge-next#storage): `put` stores a record only when it’s newer than the stored one, and `claim` must be atomic. Token records hold only ciphertext, encrypted with `OPENCALS_TOKEN_KEY`. The notes in `lib/notes/note-store.ts` are in memory too: move them to the same database.

## Deploy

The app runs on any host that runs Next.js: Vercel, or any Node.js server with `npm run build` and `npm start`.

1. Set every variable from `.env.example` in the host’s settings, with the deployed address as `APP_BASE_URL`. `OPENCALS_DASHBOARD_URL` is required in every environment, and `OPENCALS_TOKEN_KEY` in production.
2. Pass your own `AppStorage` in `opencals.server.ts` (see [Storage in production](#storage-in-production)).
3. Set the app’s addresses in Opencals from `APP_BASE_URL`, as [The app’s public address](#the-apps-public-address) lists them.

## Troubleshooting

- **The frame is blank**: the dashboard’s origin doesn’t match `OPENCALS_DASHBOARD_URL`, so the browser refuses to frame the app. Check the variable and restart the server.
- **The `next dev` log warns about a blocked cross-origin request**: `APP_BASE_URL` isn’t the address the dashboard opens. Set it to your tunnel’s address and restart the dev server.
- **“Open this app from your Opencals dashboard.” inside the dashboard**: the session token was refused. Check that `OPENCALS_CLIENT_ID` is this app’s client id and `OPENCALS_API_URL` is the API the dashboard uses.
- **Every page answers “Internal Server Error”**: a setting the frame headers need is missing or invalid, most often `OPENCALS_DASHBOARD_URL`. The server log names the variable. Set it and restart the server.
- **An error names a missing variable**: the package reads each setting at its first use and names the one it couldn’t read. Set it and try again.
- **A staging site behind HTTP Basic auth fails**: the app sends its session token in the `Authorization` header, which replaces Basic credentials. Protect staging another way, such as an IP allowlist.
- **A route answers 401**: answer 401 only when the session itself is refused. The head script retries a 401 with a fresh token, so use 403 or another status for anything else.

## Using AI coding agents

`AGENTS.md` tells coding agents (Claude Code, Codex, Cursor and others) how this repo is laid out, which files they may change and what to check before they finish. `CLAUDE.md` points Claude Code at it.

## Docs

- [`@opencals/app-bridge-next`](https://github.com/letsopencals/app-bridge/tree/main/packages/app-bridge-next): the Next.js layer: config, sessions, Admin API access, actions, webhooks
- [`@opencals/app-bridge`](https://github.com/letsopencals/app-bridge/tree/main/packages/app-bridge): the dashboard hooks and how a request is authenticated
- [`@opencals/ui`](https://www.npmjs.com/package/@opencals/ui): the dashboard’s components and theme
- [`@opencals/admin-sdk`](https://github.com/letsopencals/admin-sdk): the Admin API client, its errors and webhook topics
- [Admin API docs](https://opencals.com/docs/admin-api/overview): the API itself, its permissions, webhooks and compliance requests

## Contributing, security and license

See [CONTRIBUTING.md](CONTRIBUTING.md) to propose a change and [SECURITY.md](SECURITY.md) to report a vulnerability. MIT licensed; see [LICENSE](LICENSE).

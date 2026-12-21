// Opencals platform wiring: configure, don't edit.
import 'server-only';
import { createOpencalsApp } from '@opencals/app-bridge-next';
import { memoryStorage } from '@opencals/app-bridge-next/storage/memory';

// Your app's handle in Opencals: lower-case letters, digits and hyphens.
export const APP_HANDLE = 'my-app';

/**
 * The app's one configuration. URLs and credentials come from the environment (see `.env.example`); a missing one
 * fails at its first use with an error that names the variable.
 */
export const opencals = createOpencalsApp({
	appHandle: APP_HANDLE,
	// `personal`: the member's own Admin API token. Add `store: true` if the app acts for the whole store.
	access: { personal: true },
	// Built at first use, never during `next build`. Memory is for development: it forgets tokens on restart and isn't
	// shared between servers. In production return your own `AppStorage` (README, "Storage in production").
	storage: () => memoryStorage({ key: APP_HANDLE }),
	// The languages the app has messages for. The dashboard opens it in the member's language; any other is English.
	// `DASHBOARD_LOCALES` (from `@opencals/app-bridge-next`) lists all 17 of the dashboard's.
	locales: ['en'],
});

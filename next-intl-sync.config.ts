import type { SyncConfig } from '@opencals/next-intl';

/**
 * `npm run i18n:sync`: finds every `t('key', 'English')` in the app and keeps `messages/<locale>/<namespace>.json` in
 * step: English from the code, a new key empty in every other language, an unused key removed. It doesn't
 * translate. Add a language here and to `locales` in `opencals.server.ts`.
 */
const config: SyncConfig = {
	messagesDir: './messages',
	sourceDir: '.',
	defaultLocale: 'en',
	additionalLocales: [],
	include: ['{app,components,actions,i18n,lib}/**/*.{ts,tsx}'],
	exclude: ['**/node_modules/**', '**/*.test.ts', '**/*.test.tsx'],
	localeCleanup: { mode: 'mirror', deleteEmptyNamespaces: true, logRemovals: true },
};

export default config;

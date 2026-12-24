import type app from './messages/en/app.json';
import type extensions from './messages/en/extensions.json';
import type notes from './messages/en/notes.json';
import type overview from './messages/en/overview.json';

// Types next-intl's `t()` by the English messages, one line per namespace: `npm run typecheck` and `npm run build`
// fail on a key that isn't in `messages/en`.
declare module 'next-intl' {
	interface AppConfig {
		Messages: {
			app: typeof app;
			extensions: typeof extensions;
			notes: typeof notes;
			overview: typeof overview;
		};
	}
}

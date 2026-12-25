// Opencals platform wiring: configure, don't edit.
import { getRequestConfig } from 'next-intl/server';
import { opencals } from '../opencals.server';
import { MESSAGE_NAMESPACES } from './namespaces';
import { withEnglish, type Messages } from './with-english';

/** The messages of one file in one language. */
async function load(locale: string, namespace: string): Promise<Messages> {
	return (await import(`../messages/${locale}/${namespace}.json`)).default;
}

/**
 * next-intl's settings for a request: the member's language as the dashboard opened the app in, one of the
 * `locales` in `opencals.server.ts` (English for any other), and its messages, in English where it has none. A
 * language asked for by name (`getTranslations({ locale })`) is matched the same way. Dates and times are formatted
 * in a zone each call names, such as the store's.
 */
export default getRequestConfig(async ({ locale: asked }) => {
	const locale = asked ? opencals.locale.match(asked) : await opencals.locale();
	const files = await Promise.all(
		MESSAGE_NAMESPACES.map(
			async (namespace) =>
				[namespace, withEnglish(await load('en', namespace), await load(locale, namespace))] as const,
		),
	);

	return { locale, messages: Object.fromEntries(files), timeZone: 'UTC' };
});

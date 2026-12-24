import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import ExtensionError from './error';

// The page's words are its defaults here; the message files are checked by `npm run i18n:check`.
vi.mock('@opencals/next-intl/runtime', () => ({
	useTranslations: () => (_key: string, fallback: string) => fallback,
}));

describe('the extensions’ error page', () => {
	it('fits a block or a dialog, with a way to try again and without the error’s message', () => {
		const html = renderToStaticMarkup(
			createElement(ExtensionError, { error: new Error('notes table throttled'), retry: () => undefined }),
		);

		expect(html).toContain('Try again');
		expect(html).not.toContain('throttled');
		expect(html).not.toContain('<main');
	});
});

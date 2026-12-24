import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import app from '../../messages/en/app.json';
import ExtensionError from './error';

describe('the extensions’ error page', () => {
	it('fits a block or a dialog, with a way to try again and without the error’s message', () => {
		const html = renderToStaticMarkup(
			<NextIntlClientProvider locale="en" messages={{ app }} timeZone="UTC">
				<ExtensionError error={new Error('notes table throttled')} retry={() => undefined} />
			</NextIntlClientProvider>,
		);

		expect(html).toContain('Try again');
		expect(html).not.toContain('throttled');
		expect(html).not.toContain('<main');
	});
});

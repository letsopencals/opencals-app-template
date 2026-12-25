import { expect, test } from 'vitest';
import { withEnglish } from './with-english';

const english = { title: 'Notes', form: { save: 'Save', errors: { empty: 'Write something', long: 'Too long' } } };

test('uses the English text where a language has none, at any depth', () => {
	const german = { title: 'Notizen', form: { save: '', errors: { empty: '  ', long: 'Zu lang' } } };

	expect(withEnglish(english, german)).toEqual({
		title: 'Notizen',
		form: { save: 'Save', errors: { empty: 'Write something', long: 'Zu lang' } },
	});
});

test('uses the English group where a language has none', () => {
	expect(withEnglish(english, { title: 'Notizen' })).toEqual({ ...english, title: 'Notizen' });
	expect(english.title).toBe('Notes');
});

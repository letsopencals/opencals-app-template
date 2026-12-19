import { describe, expect, it } from 'vitest';
import { parseNoteInput } from './note-input';
import { NOTE_MAX_LENGTH } from './note-limits';

describe('parseNoteInput', () => {
	it('accepts a note and trims it', () => {
		expect(parseNoteInput({ text: '  Call the supplier  ' })).toEqual({ text: 'Call the supplier' });
	});

	it('accepts a note of the longest allowed length', () => {
		const text = 'a'.repeat(NOTE_MAX_LENGTH);

		expect(parseNoteInput({ text })).toEqual({ text });
	});

	it('drops fields it does not know', () => {
		expect(parseNoteInput({ text: 'Hi', storeId: 'another-store' })).toEqual({ text: 'Hi' });
	});

	it.each([
		['a note that is too long', { text: 'a'.repeat(NOTE_MAX_LENGTH + 1) }],
		['an empty note', { text: '' }],
		['a note of spaces only', { text: '   ' }],
		['a note that is not a string', { text: 42 }],
		['a missing note', {}],
		['no object at all', 'hello'],
	])('refuses %s', (_case, input) => {
		expect(() => parseNoteInput(input)).toThrow();
	});
});

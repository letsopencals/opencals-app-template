// Opencals platform wiring: configure, don't edit.
/** A message file's content: texts, in groups of any depth. */
export type Messages = { [key: string]: string | Messages };

/** A language's messages, with the English text wherever the language's own is missing or empty. */
export function withEnglish(english: Messages, translated: Messages): Messages {
	const merged = { ...english };

	for (const [key, value] of Object.entries(translated)) {
		const base = english[key];

		if (typeof value === 'object') {
			merged[key] = withEnglish(typeof base === 'object' ? base : {}, value);
		} else if (value.trim() !== '') {
			merged[key] = value;
		}
	}

	return merged;
}

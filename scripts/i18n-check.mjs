// Checks every language's messages against English, and exits 1 on:
// - a key English has that a language is missing, or one a language has that English doesn't;
// - an empty value (what `npm run i18n:sync` writes for a new key until it is translated);
// - an ICU argument (`{count}`) or rich-text tag (`<code>`) that doesn't match English's, or unbalanced braces;
// - a message that doesn't format in its language (a plural without `other`, a stray quote);
// - a namespace file that `i18n/namespaces.ts` doesn't load, or one it loads that doesn't exist.
//
// Usage: npm run i18n:check
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { IntlMessageFormat } from 'intl-messageformat';

const MESSAGES = 'messages';
const BASE = 'en';

/** Flattens a namespace file to `{ 'ns.a.b': 'text' }`. */
function flatten(value, path, out) {
	if (typeof value === 'string') {
		out[path] = value;
	} else if (value && typeof value === 'object') {
		for (const [key, inner] of Object.entries(value)) {
			flatten(inner, `${path}.${key}`, out);
		}
	}

	return out;
}

function namespaces(locale) {
	return readdirSync(join(MESSAGES, locale))
		.filter((file) => file.endsWith('.json'))
		.map((file) => basename(file, '.json'))
		.sort();
}

function load(locale) {
	const out = {};

	for (const namespace of namespaces(locale)) {
		flatten(JSON.parse(readFileSync(join(MESSAGES, locale, `${namespace}.json`), 'utf8')), namespace, out);
	}

	return out;
}

/** ICU argument names (`{name}`, `{name, plural, …}`); a plural branch's text doesn't count. */
const argumentsOf = (text) =>
	[...new Set([...text.matchAll(/\{\s*([A-Za-z_][\w-]*)\s*[,}]/g)].map((m) => m[1]))].sort();
/** Rich-text tag names (`<code>…</code>`). */
const tagsOf = (text) => [...new Set([...text.matchAll(/<\/?([A-Za-z][\w-]*)>/g)].map((m) => m[1]))].sort();

/** Null when the braces balance (ignoring ICU-quoted text), else why not. */
function braceProblem(text) {
	let depth = 0;

	for (const character of text.replace(/'[{}][^']*'/g, '')) {
		depth += character === '{' ? 1 : character === '}' ? -1 : 0;
		if (depth < 0) return 'a "}" closes nothing';
	}

	return depth ? 'a "{" is never closed' : null;
}

/** Null when the message formats in its language with stand-in values (each count at 1, 2, 5 and 21), else why not. */
function formatProblem(text, locale, english) {
	const tags = Object.fromEntries(tagsOf(english).map((tag) => [tag, (chunks) => chunks.join('')]));

	try {
		for (const count of [1, 2, 5, 21]) {
			const values = Object.fromEntries(argumentsOf(english).map((name) => [name, count]));
			new IntlMessageFormat(text, locale).format({ ...values, ...tags });
		}
		return null;
	} catch (error) {
		return `doesn't format: ${String(error.message).split('\n')[0]}`;
	}
}

const problems = [];
const english = load(BASE);
const listFile = join('i18n', 'namespaces.ts');

if (existsSync(listFile)) {
	const list = /MESSAGE_NAMESPACES\s*=\s*\[([^\]]*)\]/.exec(readFileSync(listFile, 'utf8'))?.[1] ?? '';
	const listed = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();

	if (listed.join() !== namespaces(BASE).join()) {
		problems.push(`i18n/namespaces.ts lists ${listed.join(', ')}; messages/en has ${namespaces(BASE).join(', ')}`);
	}
}

for (const locale of readdirSync(MESSAGES).sort()) {
	const messages = load(locale);

	for (const [key, text] of Object.entries(english)) {
		const translated = messages[key];
		const where = `${locale} ${key}`;

		if (translated === undefined) {
			problems.push(`${where}: missing`);
		} else if (translated.trim() === '') {
			problems.push(`${where}: empty`);
		} else {
			const braces = braceProblem(translated) ?? formatProblem(translated, locale, text);
			if (braces) problems.push(`${where}: ${braces}`);
			if (argumentsOf(translated).join() !== argumentsOf(text).join()) {
				problems.push(`${where}: arguments ${argumentsOf(translated)} differ from English's ${argumentsOf(text)}`);
			}
			if (tagsOf(translated).join() !== tagsOf(text).join()) {
				problems.push(`${where}: tags ${tagsOf(translated)} differ from English's ${tagsOf(text)}`);
			}
		}
	}

	for (const key of Object.keys(messages).filter((key) => !(key in english))) {
		problems.push(`${locale} ${key}: not in English`);
	}
}

if (problems.length) {
	for (const problem of problems) {
		console.error(`✗ ${problem}`);
	}
	console.error(`${problems.length} problem(s) in the messages.`);
	process.exit(1);
}

console.info(`Messages complete in ${readdirSync(MESSAGES).length} language(s).`);

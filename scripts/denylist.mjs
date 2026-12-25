// What must not be in this public repository, besides the secrets gitleaks finds.
// The patterns are written so that this file doesn't match itself.

const PUBLIC_REPOS = new Set(['admin-sdk', 'app-bridge', 'opencals-app-template']);
const PUBLIC_HOSTS = new Set(['www.opencals.com', 'api.opencals.com', 'app.opencals.com']);
const PUBLIC_EMAILS = new Set(['security@opencals.com', 'git@github.com', 'support@github.com']);
const NOREPLY_EMAIL = /@users\.noreply\.github\.com$/i;

const UUID_START = '[\\da-f]{8}-(?:[\\da-f]{4}-){3}';

/** What GitHub itself writes into the merge commit of a pull request: a branch name. */
const isMergeLine = ({ input }) => /^Merge pull request #\d+ from letsopencals\/[\w./-]+$/.test(input);

/** package-lock.json holds hashes and other people's notices, so rules with `skipInLockfile` don't read it. */
const RULES = [
	{
		kind: 'private repository',
		pattern: /(?<!@)letsopencals\/([\w.-]+)/gi,
		allow: (match) => PUBLIC_REPOS.has(match[1].toLowerCase().replace(/\.git$|\.$/, '')) || isMergeLine(match),
	},
	{ kind: 'internal documentation', pattern: /\bhand[b]ook\b/gi },
	{
		kind: 'internal host',
		pattern: /[\w-]+(?:\.[\w-]+)*\.opencals\.com\b/gi,
		allow: ([host]) => PUBLIC_HOSTS.has(host.toLowerCase()),
	},
	{ kind: 'internal host', pattern: /\/\/[\w.-]+\.(?:internal|local|lan)\b/gi },
	{
		kind: 'private IP address',
		pattern: /(?<![\w.])(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?![\w.])/g,
	},
	{ kind: 'local path', pattern: /\/(?:Users|home)\/[A-Za-z][\w.-]*\/|\b[A-Za-z]:[\\/]+Users[\\/]+\w/g },
	{ kind: 'AWS ARN', pattern: /arn:aws[\w-]*:/gi },
	{ kind: 'AWS host or bucket', pattern: /s3:\/\/\w|\.amazonaws\.com|\.cloudfront\.net/gi },
	{
		// `+` starts a phone number.
		kind: 'AWS account id',
		pattern: new RegExp(`(?<![a-z\\d+]|\\d\\.|${UUID_START})\\d{12}(?![a-z\\d])`, 'gi'),
	},
	{
		kind: 'email address',
		skipInLockfile: true,
		pattern: /[\w.%+-]+@[a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,}\b/gi,
		allow: (match) => PUBLIC_EMAILS.has(match[0].toLowerCase()) || NOREPLY_EMAIL.test(match[0]),
	},
	{
		// Admin and storefront keys are `<prefix><hex id>.<secret>`; Stripe's keys, which start the same, are for gitleaks.
		kind: 'Opencals credential',
		pattern: /\b(?:(?:oca|occ|ocr|odc|odt|oc_secret|ik|spk|whsec)_[\w-]{16,}|(?:sk|sfk)_[\da-f]{16,}\.[\w+/=-]{16,})/g,
	},
	{ kind: 'decision or finding number', pattern: /\b(?:decisions?|findings?|ADR|STP)[ #-]*\d+/gi },
	{ kind: 'decision or finding number', skipInLockfile: true, pattern: /\b(?:X|PKG|SEC|DT|FIX)-?\d{1,3}\b/g },
];

/** Extra words to refuse, one per line; `#` starts a comment. "Blue Door" also matches "blue-door" and "BlueDoor". */
export function termRules(text) {
	return text
		.split(/\r?\n/)
		.map((line) =>
			line
				.split('#')[0]
				.normalize('NFC')
				.match(/[\p{L}\p{N}]+/gu),
		)
		.filter(Boolean)
		.map((words) => ({
			kind: 'extra term',
			pattern: new RegExp(`(?<![\\p{L}\\p{N}])${words.join('[^\\p{L}\\p{N}]*')}(?![\\p{L}\\p{N}])`, 'giu'),
		}));
}

/** For authors and committers. Anyone's address may be there, except one of ours. */
const PEOPLE_RULES = [{ kind: 'company email address', pattern: /@(?:[\w-]+\.)*opencals\.com\b/gi }];

/** Findings as `{ line, kind }`, never with the matched text. `path` is the file the text comes from. */
export function scanText(text, extraRules = [], path = '') {
	const isLockfile = /(^|\/)package-lock\.json$/.test(path);
	return findings(text, [...RULES.filter(({ skipInLockfile }) => !(isLockfile && skipInLockfile)), ...extraRules]);
}

export const scanPeople = (text, extraRules = []) => findings(text, [...PEOPLE_RULES, ...extraRules]);

/** A letter with an accent can be written in two ways: normalized, both match the same term. */
function findings(text, rules) {
	const lines = text.normalize('NFC').split('\n');
	return lines.flatMap((content, index) =>
		rules
			.filter(({ pattern, allow }) => [...content.matchAll(pattern)].some((match) => !allow?.(match)))
			.map(({ kind }) => ({ line: index + 1, kind })),
	);
}

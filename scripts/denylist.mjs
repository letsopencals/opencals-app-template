// What must not be in this public repository, besides the secrets gitleaks finds.
// The patterns are written so that this file doesn't match itself.

const PUBLIC_REPOS = new Set(['admin-sdk', 'app-bridge', 'opencals-app-template']);
const PUBLIC_HOSTS = new Set(['www.opencals.com', 'api.opencals.com', 'app.opencals.com']);
const PUBLIC_EMAILS = new Set(['security@opencals.com', 'git@github.com']);

const RULES = [
	{
		kind: 'private repository',
		pattern: /letsopencals\/([\w.-]+)/gi,
		allow: ([, repo]) => PUBLIC_REPOS.has(repo.toLowerCase().replace(/\.git$|\.$/, '')),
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
	{ kind: 'local path', pattern: /\/(?:Users|home)\/[a-z][\w.-]*\//g },
	{ kind: 'AWS ARN', pattern: /arn:aws[\w-]*:/gi },
	{ kind: 'AWS host or bucket', pattern: /s3:\/\/\w|\.amazonaws\.com|\.cloudfront\.net/gi },
	{ kind: 'AWS account id', pattern: /(?<![\w.+/=-])\d{12}(?![\w.+/=-])/g },
	{
		kind: 'email address',
		pattern: /[\w.%+-]+@[a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,}\b/gi,
		allow: ([address]) => PUBLIC_EMAILS.has(address.toLowerCase()),
	},
	{ kind: 'Opencals credential', pattern: /\b(?:oca|occ|ocr|spk|whsec)_[\w-]{16,}/g },
	{ kind: 'decision or finding number', pattern: /\b(?:decisions?|findings?|ADR|STP)[ #-]*\d+/gi },
	{ kind: 'decision or finding number', pattern: /\b(?:X|PKG|SEC|DT|FIX)-?\d{1,3}\b/g },
];

/** Extra words to refuse, one per line. "Blue Door" also matches "blue-door" and "BlueDoor". */
export function termRules(text) {
	return text
		.split(/\r?\n/)
		.map((line) => line.trim().match(/[\p{L}\p{N}]+/gu))
		.filter(Boolean)
		.map((words) => ({
			kind: 'extra term',
			pattern: new RegExp(`(?<![\\p{L}\\p{N}])${words.join('[^\\p{L}\\p{N}]*')}(?![\\p{L}\\p{N}])`, 'giu'),
		}));
}

/** Findings as `{ line, kind }`, never with the matched text. */
export function scanText(text, extraRules = []) {
	return text
		.split('\n')
		.flatMap((content, index) =>
			[...RULES, ...extraRules]
				.filter(({ pattern, allow }) => [...content.matchAll(pattern)].some((match) => !allow?.(match)))
				.map(({ kind }) => ({ line: index + 1, kind })),
		);
}

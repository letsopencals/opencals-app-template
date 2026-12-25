// Scans the tracked files and the history of this public repository for secrets (gitleaks) and private references
// (denylist.mjs).
// Prints file, line and kind, never the matched text. It guards the template's own repository: an app started from
// the template can delete these files and the `scan` job in .github/workflows/ci.yml.
//
// Usage: npm run scan:release (needs gitleaks on the PATH)
// RELEASE_SCAN_TERMS_FILE names a file outside the repository with more words to refuse, one per line.
// `npm run scan:before-release`, run by hand, is the same scan and fails when that file isn't set (--require-terms).
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanText, termRules } from './denylist.mjs';
import { historyTexts } from './history.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

function readExtraRules() {
	const file = process.env.RELEASE_SCAN_TERMS_FILE;

	if (!file && process.argv.includes('--require-terms')) throw new Error('RELEASE_SCAN_TERMS_FILE is not set');
	if (!file) {
		console.log('RELEASE_SCAN_TERMS_FILE is not set: no extra terms are checked.');
		return [];
	}

	const rules = termRules(readFileSync(file, 'utf8'));
	if (rules.length === 0) throw new Error('RELEASE_SCAN_TERMS_FILE has no terms in it');
	return rules;
}

/** The scanned files can't weaken the scan: a gitleaks config, ignore file or allow comment among them isn't used. */
function gitleaks(work, target, source = ['dir', target]) {
	const config = join(work, 'gitleaks.toml');
	const report = join(work, 'gitleaks.json');
	const noIgnores = join(work, 'no-ignores');
	mkdirSync(noIgnores, { recursive: true });
	rmSync(report, { force: true });
	writeFileSync(config, '[extend]\nuseDefault = true\n');

	const { error, status, stderr } = spawnSync(
		'gitleaks',
		[
			...[...source, '--config', config, '--gitleaks-ignore-path', noIgnores, '--ignore-gitleaks-allow'],
			...['--redact', '--no-banner', '--exit-code', '0', '--report-format', 'json', '--report-path', report],
		],
		{ encoding: 'utf8' },
	);
	if (error || status !== 0 || !existsSync(report))
		throw new Error(`gitleaks did not run: ${error?.message ?? stderr}`);

	return JSON.parse(readFileSync(report, 'utf8')).map(({ File, StartLine, RuleID, Commit }) => ({
		file: Commit ? `history commit ${Commit.slice(0, 12)} ${File}` : relative(target, File),
		line: StartLine,
		kind: `gitleaks ${RuleID}`,
	}));
}

const extraRules = readExtraRules();
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
	.split('\0')
	.filter((file) => file && existsSync(join(root, file)));
const work = mkdtempSync(join(tmpdir(), 'scan-release-'));

try {
	const target = join(work, 'files');

	for (const file of files) {
		mkdirSync(dirname(join(target, file)), { recursive: true });
		cpSync(join(root, file), join(target, file));
	}

	const findings = [
		...gitleaks(work, target),
		...files.flatMap((file) => [
			// The path itself may be the leak, so it isn't printed.
			...scanText(file, extraRules).map(({ kind }) => ({ file: '(a file name)', line: 0, kind })),
			...scanText(readFileSync(join(target, file), 'utf8'), extraRules).map((finding) => ({ file, ...finding })),
		]),
		...gitleaks(work, root, ['git', root, '--log-opts=--all -m']),
		...historyTexts(root).flatMap(({ place, text }) =>
			scanText(text, extraRules).map((finding) => ({ file: place, ...finding })),
		),
	];

	console.log(`${files.length} files and the history, ${findings.length} findings`);
	for (const { file, line, kind } of findings) console.log(`  ${file}:${line} ${kind}`);
	if (findings.length) process.exitCode = 1;
} finally {
	rmSync(work, { recursive: true, force: true });
}

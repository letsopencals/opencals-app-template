// Runs gitleaks for the release scan. Findings are `{ file, line, kind }`, never with the secret.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

/**
 * The scanned files can't weaken the scan: a gitleaks config or allow comment among them isn't used. gitleaks always
 * reads the ignore file of the folder it scans, so that file is a finding itself.
 */
export function gitleaks(target, source = ['dir', target]) {
	const work = mkdtempSync(join(tmpdir(), 'gitleaks-'));

	try {
		const config = join(work, 'gitleaks.toml');
		const report = join(work, 'gitleaks.json');
		const noIgnores = join(work, 'no-ignores');
		mkdirSync(noIgnores);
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

		const ignoreFile = existsSync(join(target, '.gitleaksignore'))
			? [{ file: '.gitleaksignore', line: 1, kind: 'gitleaks ignore file' }]
			: [];
		const secrets = JSON.parse(readFileSync(report, 'utf8')).map(({ File, StartLine, RuleID, Commit }) => ({
			file: Commit ? `history commit ${Commit.slice(0, 12)} ${File}` : relative(target, File),
			line: StartLine,
			kind: `gitleaks ${RuleID}`,
		}));
		return [...ignoreFile, ...secrets];
	} finally {
		rmSync(work, { recursive: true, force: true });
	}
}

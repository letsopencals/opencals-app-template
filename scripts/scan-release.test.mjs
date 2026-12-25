// Run with: npm run test:scan. Plants forbidden text and expects the release scan to find each piece.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanText, termRules } from './denylist.mjs';
import { historyTexts } from './history.mjs';

const work = mkdtempSync(join(tmpdir(), 'scan-release-test-'));
after(() => rmSync(work, { recursive: true, force: true }));

// Put together here, so this file holds none of the text the scan looks for.
const joined = (...parts) => parts.join('');
const PERSONAL_ADDRESS = joined('someone', '@', 'gmail.com');
const PLANTED = [
	['private repository', joined('https://github.com/letsopencals', '/', 'some-private-repo')],
	['private repository', joined('pull request #1 from letsopencals', '/', 'some-private-repo')],
	['private repository', joined('Merge pull request #1 from letsopencals', '/', 'some-branch and more')],
	['internal documentation', joined('see the hand', 'book')],
	['internal host', joined('https://dev', '.opencals.com')],
	['internal host', joined('http://mysql.', 'internal:3306')],
	['private IP address', joined('10.', '0.12.7')],
	['local path', joined('/Us', 'ers/someone/project')],
	['local path', joined('/Us', 'ers/Anna/project')],
	['local path', joined('C:', '\\Us', 'ers\\anna\\project')],
	['local path', joined('C:', '\\\\Us', 'ers\\\\anna\\\\project')],
	['AWS ARN', joined('arn', ':aws:iam::x:role/deploy')],
	['AWS host or bucket', joined('s3', '://some-bucket/key')],
	['AWS host or bucket', joined('https://some-bucket.s3.eu-west-2', '.amazon', 'aws.com/key')],
	['AWS host or bucket', joined('https://s3.eu-west-2', '.amazon', 'aws.com/some-bucket')],
	['AWS host or bucket', joined('https://s3', '.amazon', 'aws.com/some-bucket')],
	['AWS account id', joined('123456', '789012')],
	['AWS account id', joined('123456', '789012', '.dkr.ecr.eu-west-2.example')],
	['AWS account id', joined('assets-', '123456', '789012', '-eu-west-2')],
	['email address', PERSONAL_ADDRESS],
	['email address', joined('noreply', '@', 'github.com')],
	['Opencals credential', joined('oca', '_', 'a1b2c3d4e5f6a7b8c9d0')],
	['Opencals credential', joined('odc', '_', 'a1b2c3d4e5f6a7b8c9d0')],
	['Opencals credential', joined('odt', '_', 'a1b2c3d4e5f6a7b8c9d0')],
	['decision or finding number', joined('decision ', '905')],
	['decision or finding number', joined('X-', '12')],
];

for (const [index, [kind, text]] of PLANTED.entries()) {
	test(`finds a planted ${kind} (${index})`, () => {
		assert.deepEqual(scanText(`fine\n${text}`), [{ line: 2, kind }]);
	});
}

test('passes what the template normally holds', () => {
	const clean = [
		'https://github.com/letsopencals/app-bridge.git',
		'https://api.opencals.com/users/someone/bookings',
		'security@opencals.com, example@users.noreply.github.com',
		'0.123456789012, +442071234567, 2f1c9f0e-5f0b-4c57-9d5e-123456789012',
		joined('Merge pull request #1 from letsopencals', '/', 'fix/some-branch'),
		joined('GitHub <noreply', '@', 'github.com>'),
		joined('dependabot[bot] <support', '@', 'github.com>'),
	];
	assert.deepEqual(scanText(clean.join('\n')), []);
});

function repository(name) {
	const dir = mkdtempSync(join(work, name));
	const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' });
	const write = (file, text) => writeFileSync(join(dir, file), text);
	const commit = (message) => {
		git('add', '-A');
		git('commit', '--quiet', '--allow-empty', '-m', message);
	};
	git('init', '--quiet', '-b', 'main');
	git('config', 'user.name', 'Example');
	git('config', 'user.email', 'example@users.noreply.github.com');
	write('index.js', 'export {};\n');
	commit('Add a file');
	return { dir, git, write, commit };
}

function historyFindings(dir, extraRules) {
	return historyTexts(dir).flatMap(({ place, text }) =>
		scanText(text, extraRules).map(({ kind }) => `${place.replace(/ [\da-f]{7,}$/, '')}: ${kind}`),
	);
}

test('finds a deleted version, an author, a message and a tag in the history', () => {
	const { dir, git, write, commit } = repository('history-');
	write('index.js', PERSONAL_ADDRESS);
	commit('Change a file');
	write('index.js', 'export {};\n');
	git('config', 'user.email', PERSONAL_ADDRESS);
	commit(joined('see the hand', 'book'));
	git('config', 'user.email', 'example@users.noreply.github.com');
	git('tag', '-a', 'v1', '-m', joined('10.', '0.12.7'));

	assert.deepEqual([...new Set(historyFindings(dir))].sort(), [
		'history blob: email address',
		'history commit: email address',
		'history commit: internal documentation',
		'history tags and branches: internal documentation',
		'history tags and branches: private IP address',
	]);
});

test('finds the old path of a renamed file', () => {
	const { dir, write, commit } = repository('paths-');
	write('Blue Door.md', 'Some notes\n');
	commit('Add notes');
	renameSync(join(dir, 'Blue Door.md'), join(dir, 'notes.md'));
	commit('Rename the notes');

	assert.deepEqual(historyFindings(dir, termRules('Blue Door')), ['history file names: extra term']);
});

test("passes GitHub's own merge commit at the tip of a branch", () => {
	const { dir, git, commit } = repository('merge-');
	git('config', 'user.name', 'GitHub');
	git('config', 'user.email', joined('noreply', '@', 'github.com'));
	commit(joined('Merge pull request #1 from letsopencals', '/', 'fix/some-branch\n\nFix something'));

	assert.deepEqual(historyFindings(dir), []);
});

test('fails when the terms are required and the file is not set or holds none', () => {
	const empty = join(work, 'terms.txt');
	writeFileSync(empty, '# nothing yet\n\n');
	const scan = (termsFile) =>
		spawnSync(process.execPath, [fileURLToPath(new URL('./scan-release.mjs', import.meta.url)), '--require-terms'], {
			encoding: 'utf8',
			env: { ...process.env, RELEASE_SCAN_TERMS_FILE: termsFile },
		});

	assert.equal(scan('').status, 1);
	assert.match(scan('').stderr, /RELEASE_SCAN_TERMS_FILE is not set/);
	assert.equal(scan(empty).status, 1);
	assert.match(scan(empty).stderr, /has no terms in it/);
});

test('the denylist does not match its own source', () => {
	assert.deepEqual(scanText(readFileSync(new URL('./denylist.mjs', import.meta.url), 'utf8')), []);
});

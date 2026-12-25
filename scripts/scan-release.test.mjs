// Run with: npm run test:scan. Plants forbidden text and expects the release scan to find each piece.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanText, termRules } from './denylist.mjs';
import { gitleaks } from './gitleaks.mjs';
import { historyFindings } from './history.mjs';

const work = mkdtempSync(join(tmpdir(), 'scan-release-test-'));
after(() => rmSync(work, { recursive: true, force: true }));

// Put together here, so this file holds none of the text the scan looks for.
const joined = (...parts) => parts.join('');
const PERSONAL_ADDRESS = joined('someone', '@', 'gmail.com');
const SECRET = joined('ghp', '_', 'x7Kq2mVb9TzR4wYc6NsJ8dLf3GhP5aQe1UoZ');
const PLANTED = [
	['private repository', joined('https://github.com/letsopencals', '/', 'some-private-repo')],
	['private repository', joined('pull request #1 from letsopencals', '/', 'some-private-repo')],
	['private repository', joined('Merge pull request #1 from letsopencals', '/', 'some-branch and more')],
	['private repository', joined('https://raw.githubusercontent.com/letsopencals', '/', 'some-private-repo/main/x')],
	['private repository', joined('https://api.github.com/repos/letsopencals', '/', 'some-private-repo')],
	['private repository', joined('https://codecov.io/gh/letsopencals', '/', 'some-private-repo')],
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
	...['oca', 'occ', 'ocr', 'odc', 'odt', 'oc_secret', 'ik', 'spk', 'whsec'].map((prefix) => [
		'Opencals credential',
		joined(prefix, '_a1b2c3d4e5f6a7b8c9d0'),
	]),
	...['sk', 'sfk', 'spk'].map((prefix) => [
		'Opencals credential',
		joined(prefix, '_', 'a1b2c3d4'.repeat(4), '.c2VjcmV0dmFsdWVoZXJl'),
	]),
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
		'https://api.opencals.com/users/someone/bookings @letsopencals/anything',
		'oca_token, sk_your_key_id.your_secret, oc_client_a1b2c3d4e5f6a7b8c9d0a1b2c3d4e5f6',
		'security@opencals.com, example@users.noreply.github.com',
		'0.123456789012, +442071234567, 2f1c9f0e-5f0b-4c57-9d5e-123456789012',
		joined('Merge pull request #1 from letsopencals', '/', 'fix/some-branch'),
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

/** Each kind found in the history once, with its place but without the hash. */
function found(dir, extraRules) {
	const findings = historyFindings(dir, extraRules);
	return [...new Set(findings.map(({ file, kind }) => `${file.replace(/ [\da-f]{7,}\b/, '')}: ${kind}`))].sort();
}

test('finds a deleted version, a message and a tag in the history', () => {
	const { dir, git, write, commit } = repository('history-');
	write('index.js', `${PERSONAL_ADDRESS}\n${SECRET}\n`);
	commit('Change a file');
	write('index.js', 'export {};\n');
	commit(joined(`Change it back\n\nsee the hand`, `book ${SECRET}`));
	git('tag', '-a', 'v1', '-m', joined('10.', `0.12.7 ${SECRET}`));

	assert.deepEqual(found(dir), [
		'history blob: email address',
		'history commit index.js: gitleaks github-pat',
		'history commit: gitleaks github-pat',
		'history commit: internal documentation',
		'history tag: gitleaks github-pat',
		'history tag: private IP address',
	]);
});

test("passes anyone's address as an author, but not ours or a refused word", () => {
	const { dir, git, commit } = repository('people-');
	git('config', 'user.email', PERSONAL_ADDRESS);
	commit('Change nothing');
	assert.deepEqual(found(dir), []);

	git('config', 'user.name', 'Blue Door');
	git('config', 'user.email', joined('someone', '@', 'opencals.com'));
	commit('Change nothing');
	assert.deepEqual(found(dir, termRules('Blue Door')), [
		'history commit: company email address',
		'history commit: extra term',
	]);
});

test('finds the old path of a renamed file', () => {
	const { dir, write, commit } = repository('paths-');
	write('Blue Door.md', 'Some notes\n');
	commit('Add notes');
	renameSync(join(dir, 'Blue Door.md'), join(dir, 'notes.md'));
	commit('Rename the notes');

	assert.deepEqual(found(dir, termRules('Blue Door')), ['history file names: extra term']);
});

test('finds the name of a remote branch', () => {
	const { dir, git } = repository('remote-');
	git('update-ref', 'refs/remotes/origin/blue-door', 'HEAD');

	assert.deepEqual(found(dir, termRules('Blue Door')), ['history tag and branch names: extra term']);
});

test("passes GitHub's own merge commit at the tip of a branch", () => {
	const { dir, git, commit } = repository('merge-');
	git('config', 'user.name', 'GitHub');
	git('config', 'user.email', joined('noreply', '@', 'github.com'));
	commit(joined('Merge pull request #1 from letsopencals', '/', 'fix/some-branch\n\nFix something'));

	assert.deepEqual(found(dir), []);
});

test('finds a secret in the history of a file marked as binary', () => {
	const { dir, write, commit } = repository('attributes-');
	write('.gitattributes', '*.js -diff\n');
	write('index.js', `${SECRET}\n`);
	commit('Change a file');

	assert.deepEqual(found(dir), ['history commit index.js: gitleaks github-pat']);
});

test('reports a gitleaks ignore file, which could hide a secret', () => {
	const { dir, write, commit } = repository('ignore-');
	write('.gitleaksignore', 'anything\n');
	commit('Ignore something');

	assert.deepEqual(gitleaks(dir), [{ file: '.gitleaksignore', line: 1, kind: 'gitleaks ignore file' }]);
	assert.deepEqual(found(dir), ['.gitleaksignore: gitleaks ignore file']);
});

test('stops in a shallow clone', () => {
	const { dir, commit } = repository('full-');
	commit('Change nothing');
	const shallow = join(work, 'shallow');
	execFileSync('git', ['clone', '--quiet', '--depth', '1', `file://${dir}`, shallow], { stdio: 'pipe' });

	assert.throws(() => historyFindings(shallow), /This clone is shallow/);
});

test('reads a lockfile without the rules for addresses and numbers', () => {
	const { dir, write, commit } = repository('lockfile-');
	const text = `${PERSONAL_ADDRESS}\n${joined('MIT/X', '11')}\n`;
	write('package-lock.json', text);
	commit('Add a lockfile');

	assert.equal(scanText(text).length, 2);
	assert.deepEqual(found(dir), []);
	const link = joined('https://github.com/letsopencals', '/', 'some-private-repo');
	assert.deepEqual(scanText(link, [], 'package-lock.json'), [{ line: 1, kind: 'private repository' }]);
});

test('reads refused words up to a comment, and finds an accent however it is written', () => {
	const rules = termRules('# all of them\nBlue Door # a comment\nCaf\u00e9 Bleu\n');
	assert.equal(rules.length, 2);
	assert.deepEqual(
		scanText('blue-door\nCafe\u0301 Bleu\nCaf\u00e9 Bleu', rules).map(({ line }) => line),
		[1, 2, 3],
	);
	assert.equal(scanText('Caf\u00e9 Bleu', termRules('Cafe\u0301 Bleu')).length, 1);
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

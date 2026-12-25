// Scans what the history makes public: every version and path of every file, every commit, tag and branch name.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanPeople, scanText } from './denylist.mjs';
import { gitleaks } from './gitleaks.mjs';

/** Findings as `{ file, line, kind }`. A place never holds a path or a ref name, since that may be the leak. */
export function historyFindings(root, extraRules = []) {
	const git = (args, input) => execFileSync('git', args, { cwd: root, input, encoding: 'utf8', maxBuffer: 1 << 30 });

	if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true')
		throw new Error('This clone is shallow. Run `git fetch --unshallow` first, so the whole history is scanned');

	const { commits, tags, people } = peopleAndMessages(git);
	const texts = [...fileVersions(git), ...names(git), ...commits, ...tags];

	return [
		// `--text`: a .gitattributes file can't pass a text off as binary, which has no patch to read.
		...gitleaks(root, ['git', root, '--log-opts=--all -m --text']),
		...messageSecrets([...commits, ...tags]),
		...texts.flatMap(({ place, text, path }) => at(place, scanText(text, extraRules, path))),
		...people.flatMap(({ place, text }) => at(place, scanPeople(text, extraRules))),
	];
}

const at = (place, findings) => findings.map((finding) => ({ file: place, ...finding }));

function fileVersions(git) {
	return git(['cat-file', '--batch-check=%(objecttype) %(objectname) %(rest)'], git(['rev-list', '--objects', '--all']))
		.split('\n')
		.filter((line) => line.startsWith('blob '))
		.map((line) => {
			const [, blob, path] = /^blob (\S+) ?(.*)$/.exec(line);
			return { place: `history blob ${blob.slice(0, 12)}`, text: git(['cat-file', 'blob', blob]), path };
		});
}

function names(git) {
	// A merge lists its files once per parent, and a rename counts as its old and its new path.
	const options = ['--all', '-m', '--no-renames', '--name-only', '-z', '--format='];
	const paths = git(['-c', 'log.showRoot=true', 'log', ...options]).split('\0');
	const refs = git(['for-each-ref', '--format=%(refname)', 'refs/tags', 'refs/heads', 'refs/remotes']);

	return [
		{ place: 'history file names', text: [...new Set(paths)].join('\n') },
		{ place: 'history tag and branch names', text: refs },
	];
}

function peopleAndMessages(git) {
	const records = (text) => text.split('\0').filter((record) => record.trim());
	const logged = records(git(['log', '--all', '-z', '--format=%h%n%an <%ae> %cn <%ce>%n%B']));
	const tagged = records(
		git(['for-each-ref', '--format=%(objectname:short)%0a%(taggername) %(taggeremail)%0a%(contents)%00', 'refs/tags']),
	);
	const split = (kind) => (record) => {
		const [hash, person, ...message] = record.trimStart().split('\n');
		return { place: `history ${kind} ${hash}`, person, text: message.join('\n') };
	};
	const commits = logged.map(split('commit'));
	const tags = tagged.map(split('tag'));

	return { commits, tags, people: [...commits, ...tags].map(({ place, person }) => ({ place, text: person })) };
}

/** gitleaks reads patches only, so the messages are scanned as files. */
function messageSecrets(messages) {
	const folder = mkdtempSync(join(tmpdir(), 'scan-messages-'));

	try {
		messages.forEach(({ text }, index) => writeFileSync(join(folder, String(index)), text));
		return gitleaks(folder).map((finding) => ({ ...finding, file: messages[Number(finding.file)].place }));
	} finally {
		rmSync(folder, { recursive: true, force: true });
	}
}

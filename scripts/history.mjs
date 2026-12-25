// The texts the history makes public: every version and path of every file, every commit and every tag.
import { execFileSync } from 'node:child_process';

/** Texts as `{ place, text }`. A place never holds a path or a ref name, since that may be the leak. */
export function historyTexts(root) {
	const git = (args, input) => execFileSync('git', args, { cwd: root, input, encoding: 'utf8', maxBuffer: 1 << 30 });

	const objects = git(['rev-list', '--objects', '--all', '--no-object-names']);
	const blobs = git(['cat-file', '--batch-check=%(objecttype) %(objectname)'], objects)
		.split('\n')
		.filter((line) => line.startsWith('blob '))
		.map((line) => line.slice('blob '.length));
	const commits = git(['log', '--all', '-z', '--format=%h%n%an <%ae>%n%cn <%ce>%n%B']).split('\0').filter(Boolean);
	// A merge lists its files once per parent, and a rename counts as its old and its new path.
	const paths = git([
		'-c',
		'log.showRoot=true',
		'log',
		'--all',
		'-m',
		'--no-renames',
		'--name-only',
		'-z',
		'--format=',
	]);
	const refs = git([
		'for-each-ref',
		'--format=%(refname) %(taggername) %(taggeremail)%0a%(contents)',
		'refs/tags',
		'refs/heads',
	]);

	return [
		...blobs.map((blob) => ({ place: `history blob ${blob.slice(0, 12)}`, text: git(['cat-file', 'blob', blob]) })),
		...commits.map((commit) => {
			const [hash, ...lines] = commit.split('\n');
			return { place: `history commit ${hash}`, text: lines.join('\n') };
		}),
		{ place: 'history file names', text: [...new Set(paths.split('\0'))].join('\n') },
		{ place: 'history tags and branches', text: refs },
	];
}

// Fails when `@opencals/app-bridge` is installed more than once. The app and `@opencals/app-bridge-next` both import
// its React context: with two copies, the provider in the root layout and the hooks in components read different
// contexts, and every bridge hook silently finds no dashboard. app-bridge-next takes the package
// as a peer dependency, so a second copy means the app's range doesn't fit the peer range.
import { execFileSync } from 'node:child_process';

const PACKAGE = '@opencals/app-bridge';

let output;

try {
	output = execFileSync('npm', ['ls', PACKAGE, '--all', '--parseable'], { encoding: 'utf8' });
} catch (error) {
	// npm ls exits non-zero when a range doesn't match what's installed (invalid) or a dependency is missing.
	process.stderr.write(error.stdout ?? '');
	process.stderr.write(error.stderr ?? '');
	console.error(`npm ls ${PACKAGE} failed: fix the version ranges above, then install again.`);
	process.exit(1);
}

const copies = [...new Set(output.split('\n').filter((line) => line.endsWith(`/node_modules/${PACKAGE}`)))];

if (copies.length === 0) {
	console.error(`${PACKAGE} is not installed. Install the dependencies first.`);
	process.exit(1);
}

if (copies.length > 1) {
	console.error(`${PACKAGE} is installed ${copies.length} times; the app needs one copy:`);
	for (const copy of copies) {
		console.error(`  ${copy}`);
	}
	console.error(`Align the ${PACKAGE} range in package.json with the one @opencals/app-bridge-next declares.`);
	process.exit(1);
}

console.log(`${PACKAGE}: one copy, ${copies[0]}`);

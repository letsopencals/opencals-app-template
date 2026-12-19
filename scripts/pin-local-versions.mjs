// Before launch only, run by use-local-packages.sh: rewrites the `file:` dependencies between the packed
// @opencals packages to the versions packed beside them, so the tarballs install outside their monorepos.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const staging = process.argv[2];
const manifests = readdirSync(staging, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => join(staging, entry.name, 'package', 'package.json'));

const packed = new Map(
	manifests.map((path) => {
		const { name, version } = JSON.parse(readFileSync(path, 'utf8'));
		return [name, version];
	}),
);

for (const path of manifests) {
	const manifest = JSON.parse(readFileSync(path, 'utf8'));

	for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
		for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
			if (!spec.startsWith('file:')) {
				continue;
			}

			if (!packed.has(name)) {
				throw new Error(`${manifest.name} depends on ${name} by a file: path, and ${name} isn't packed here`);
			}

			manifest[field][name] = packed.get(name);
		}
	}

	writeFileSync(path, `${JSON.stringify(manifest, null, '\t')}\n`);
}

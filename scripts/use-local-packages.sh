#!/usr/bin/env bash
# Before launch only: the @opencals packages aren't on npm yet, so this installs them from a folder of tarballs made
# with `npm pack`, together with every other dependency. It doesn't change package.json or write a lockfile.
# Once the packages are published, delete this script and run `npm install`.
#
# Usage: scripts/use-local-packages.sh [folder]
#   folder  holds one tarball of each package; $OPENCALS_TARBALLS_DIR when left out
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
folder="${1:-${OPENCALS_TARBALLS_DIR:-}}"

if [[ ! -d "$folder" ]]; then
	echo "Name the folder of tarballs: scripts/use-local-packages.sh <folder>, or set OPENCALS_TARBALLS_DIR" >&2
	exit 1
fi

folder="$(cd "$folder" && pwd)"
tarballs=()

for package in admin-sdk app-bridge app-bridge-next ui; do
	# The version starts with a digit, which tells app-bridge from app-bridge-next.
	found=("$folder/opencals-$package"-[0-9]*.tgz)

	if [[ ${#found[@]} -ne 1 || ! -f "${found[0]}" ]]; then
		echo "Expected one tarball of @opencals/$package in $folder" >&2
		exit 1
	fi

	tarballs+=("${found[0]}")
done

cd "$root"
npm install --no-save --no-package-lock --no-audit --no-fund "${tarballs[@]}"
npm run --silent check:app-bridge

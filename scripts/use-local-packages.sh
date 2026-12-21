#!/usr/bin/env bash
# Before launch only: the @opencals packages aren't on npm yet, so this installs them from local checkouts instead.
#
# It builds each package in its sibling checkout, packs it with `npm pack` into .local-packages/ (gitignored), and
# installs the tarballs together with every other dependency, without touching package.json or writing a lockfile.
# Then it checks that @opencals/app-bridge is installed once (scripts/check-single-app-bridge.mjs).
# Once the packages are published, delete this script and run `npm install`.
#
# Expected checkouts, next to this repo:
#   ../apps-r/packages/app-bridge-next   @opencals/app-bridge-next
#   ../apps-r/packages/next-intl         @opencals/next-intl
#   ../frontend/packages/app-bridge      @opencals/app-bridge
#   ../frontend/packages/ui              @opencals/ui
#   ../admin-sdk                         @opencals/admin-sdk
#
# Usage: scripts/use-local-packages.sh [--skip-build]
#   --skip-build  pack each package's existing dist instead of building it first.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
siblings="${OPENCALS_PACKAGES_DIR:-$root/..}"
out="$root/.local-packages"
build=true

if [[ "${1:-}" == "--skip-build" ]]; then
	build=false
fi

packages=(
	"admin-sdk"
	"frontend/packages/app-bridge"
	"frontend/packages/ui"
	"apps-r/packages/app-bridge-next"
	"apps-r/packages/next-intl"
)

rm -rf "$out"
mkdir -p "$out/staging"

for package in "${packages[@]}"; do
	dir="$siblings/$package"

	if [[ ! -f "$dir/package.json" ]]; then
		echo "Missing checkout: $dir" >&2
		exit 1
	fi

	if $build; then
		echo "Building $package"
		(cd "$dir" && npm run build --silent)
	fi

	if [[ ! -d "$dir/dist" ]]; then
		echo "No dist in $dir: build it, or run without --skip-build" >&2
		exit 1
	fi

	tarball="$(cd "$dir" && npm pack --silent --pack-destination "$out/staging")"
	mkdir -p "$out/staging/${tarball%.tgz}"
	tar -xzf "$out/staging/$tarball" -C "$out/staging/${tarball%.tgz}"
done

# Inside the monorepos a package can depend on another one by a `file:` path, which means nothing once packed.
# Point those dependencies at the version of the package packed here, then pack again.
node "$root/scripts/pin-local-versions.mjs" "$out/staging"

tarballs=()
for staged in "$out"/staging/*/package; do
	tarballs+=("$out/$(cd "$staged" && npm pack --silent --ignore-scripts --pack-destination "$out")")
done

rm -rf "$out/staging"

echo "Installing ${#tarballs[@]} local packages"
cd "$root"
npm install --no-save --no-package-lock --no-audit --no-fund "${tarballs[@]}"
npm run --silent check:app-bridge

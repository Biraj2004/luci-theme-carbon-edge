#!/bin/sh
#
# Assemble the GitHub release body (English-only).
#
#   sh scripts/release-notes.sh TAG [owner/repo] > notes.md
#
# docs/releases/TAG.md and docs/releases/install.md use "## English" sections
# (legacy single-language files without headings are included directly).
# RELEASE_NOTES_DIR overrides docs/releases.
#
set -eu

TAG=${1:?usage: sh scripts/release-notes.sh TAG [owner/repo]}
REPO=${2:-Biraj2004/luci-theme-carbon-edge}
DIR=${RELEASE_NOTES_DIR:-$(cd "$(dirname "$0")/.." && pwd)/docs/releases}
NOTES="$DIR/$TAG.md"
INSTALL="$DIR/install.md"
EN='English'

printf '%s\n' "$REPO" | grep -Eq '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$' || { echo "invalid repository: $REPO" >&2; exit 1; }
printf '%s\n' "$TAG" | grep -Eq '^v[0-9]+\.[0-9]+\.[0-9]+(-r[0-9]+)?$' || { echo "invalid tag: $TAG" >&2; exit 1; }

has_section() { grep -qx "## $2" "$1"; }
section() {
	awk -v want="## $2" '
		/^## / { on = ($0 == want); next }
		on { lines[++n] = $0 }
		END {
			first = 1; while (first <= n && lines[first] == "") first++
			last = n; while (last >= first && lines[last] == "") last--
			for (i = first; i <= last; i++) print lines[i]
		}' "$1"
}

has_section "$INSTALL" "$EN" || { echo "$INSTALL: missing section ## $EN" >&2; exit 1; }

printf '## %s\n\n' "$EN"
if [ -f "$NOTES" ]; then
	if has_section "$NOTES" "$EN"; then
		section "$NOTES" "$EN"
	else
		cat "$NOTES"
	fi
	printf '\n'
fi
section "$INSTALL" "$EN" | sed "s#@REPOSITORY@#$REPO#g"

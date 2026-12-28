#!/usr/bin/env bash
# Builds the site before and after the upgrade, each from a clean checkout of its commit so
# neither build leaves anything in the other, and photographs both. The builds and the browser
# run code of the project, or code the agent could have changed, so they run confined: they write
# only in their own checkout and the directory of the pictures.
# In: BUILD, SITE (or what the agent found). Out: made.
source "${BASH_SOURCE[0]%/*}/lib.sh"

if [ -z "$BUILD" ]; then
	BUILD="$(jq --raw-output '.build // empty' "$TOOLS/site.json")"
	SITE="$(jq --raw-output '.site // empty' "$TOOLS/site.json")"
fi
if [ -z "$BUILD" ] || [ -z "$SITE" ]; then
	echo "No pictures: nothing says how this project builds a site."
	exit 0
fi

git -C "$PROJECT" worktree add --quiet --detach "$TOOLS/after" HEAD
for version in before after; do
	if ! (cd "$TOOLS/$version" && confine "$TOOLS/$version" -- sh -c "$BUILD"); then
		echo "::warning::The site did not build ($version the upgrade), so the pull request has no pictures. The command: ${BUILD//[$'\n\r']/ }"
		exit 0
	fi
done
PLAYWRIGHT_BROWSERS_PATH="$TOOLS/browsers" confine "$TOOLS/compare" -- \
	nldd compare "$TOOLS/before/$SITE" "$TOOLS/after/$SITE" --out "$TOOLS/compare" --report "$TOOLS/compare/compare.md" --playwright "$TOOLS/tools/node_modules/playwright" ||
	# Where no page could be opened, the report says so, and that is what the pull request has to show.
	[ -s "$TOOLS/compare/compare.md" ]
output made true

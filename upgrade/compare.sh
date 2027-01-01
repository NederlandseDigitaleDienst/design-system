#!/usr/bin/env bash
# Builds the site before and after the upgrade, each from a clean checkout so
# neither build leaves anything in the other, and photographs both. The builds and the browser
# run code of the project, or code the agent could have changed, so they run confined: they write
# only in their own checkout and the directory of the pictures.
# Each part has a limit of its own, so an app that hangs does not hold the job until the runner ends it.
# In: BUILD and SITE, or the command that starts an app, from the team or else as the agent found it. Out: made.
source "${BASH_SOURCE[0]%/*}/lib.sh"
# For this script only. A build has a meaning of its own for such a name: Astro takes `SITE` for the address of the site.
export -n BUILD SITE

# The files of the upgrade on the commit of before. A site that shows its own commit, or the date git has for a page,
# then shows the same on both sides, and only what the upgrade changed differs.
# `--no-checkout` leaves the index empty, so `read-tree` writes the files of the upgrade and none that it removed.
check_out_after() {
	git -C "$PROJECT" worktree add --quiet --detach --no-checkout "$TOOLS/after" "$(git -C "$TOOLS/before" rev-parse HEAD)"
	git -C "$TOOLS/after" read-tree --reset -u "$(git -C "$PROJECT" rev-parse HEAD)"
}

if [ -f "$TOOLS/given.json" ] || { [ -z "$BUILD" ] && jq --exit-status .serve "$TOOLS/site.json" > /dev/null; }; then
	check_out_after
	if NLDD_SITE="$TOOLS/site.json" NLDD_SERVE_TIMEOUT="${NLDD_SERVE_TIMEOUT:-600}" PLAYWRIGHT_BROWSERS_PATH="$TOOLS/browsers" confine "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare" -- \
		timeout --kill-after=1m 30m nldd-photograph "$TOOLS/before" "$TOOLS/after" "$TOOLS/compare" || [ -s "$TOOLS/compare/compare.md" ]; then
		output made true
	else
		echo "::warning::The app did not start or could not be photographed, so the pull request has no pictures. What it said is above."
	fi
	exit 0
fi

if [ -z "$BUILD" ]; then
	BUILD="$(jq --raw-output '.build // empty' "$TOOLS/site.json")"
	SITE="$(jq --raw-output '.site // empty' "$TOOLS/site.json")"
fi
if [ -z "$BUILD" ] || [ -z "$SITE" ]; then
	echo "No pictures: nothing says how this project builds a site, or starts with \`serve\`."
	exit 0
fi

check_out_after
for version in before after; do
	if ! (cd "$TOOLS/$version" && confine "$TOOLS/$version" -- timeout --kill-after=1m 20m sh -c "$BUILD"); then
		echo "::warning::The site did not build ($version the upgrade), so the pull request has no pictures. The command: ${BUILD//[$'\n\r']/ }"
		exit 0
	fi
done
PLAYWRIGHT_BROWSERS_PATH="$TOOLS/browsers" confine "$TOOLS/compare" -- \
	timeout --kill-after=1m 30m nldd compare "$TOOLS/before/$SITE" "$TOOLS/after/$SITE" --out "$TOOLS/compare" --report "$TOOLS/compare/compare.md" --playwright "$TOOLS/tools/node_modules/playwright" ||
	# Where no page could be opened, the report says so, and that is what the pull request has to show.
	[ -s "$TOOLS/compare/compare.md" ]
output made true

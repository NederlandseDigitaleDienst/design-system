#!/usr/bin/env bash
# Commits what changed on the branch and opens the pull request, or adds to the one that is open.
# A pull request that holds nothing beyond the default branch any more is closed.
# In: CHANGED, BLOCKED, FINDINGS, GH_TOKEN. Out: number.
#
# This step holds the token, after an agent and the project's own code have run: see lib.sh.
source "${BASH_SOURCE[0]%/*}/lib.sh"
number="$NUMBER"

# Which pull request the findings come from, for the job of the fleet that links them back.
name_source() {
	jq --null-input --arg repository "$REPOSITORY" --argjson number "$number" '{repository: $repository, number: $number}' > "$TOOLS/findings/source.json"
	output number "$number"
}

# Nothing new in the project, and the design system still stands in the way, or still does not.
was_blocked="$(jq 'any(.pending[]?; .blocking)' "$TOOLS/state.json")"
if [ "$CHANGED" != true ] && [ "$BLOCKED" = "$was_blocked" ]; then
	echo "Nothing new for $REPOSITORY."
	name_source
	exit 0
fi

cd "$PROJECT"
reset_git
use_identity
title="chore: designsysteem naar $VERSION"

# What the repository tracks, and a file made after the command ran: the agent's.
git switch --quiet --create "$BRANCH" 2> /dev/null || true
git add --update
git ls-files --others --exclude-standard | sort | comm -13 "$TOOLS/untracked" - | xargs --no-run-if-empty --delimiter '\n' git -c core.hooksPath=/dev/null add --
git diff --cached --quiet || git commit --quiet --no-verify --message "$title"

# The project got to the version without this pull request: nothing in it is beyond the default branch.
if [ -n "$number" ] && { [ -z "$MERGE" ] || [ "$MERGE" = resolved ]; } && git diff --quiet "origin/$BASE" HEAD; then
	gh pr close "$number" --repo "$REPOSITORY" --delete-branch --comment "Het project staat al op $VERSION. Deze pull request is niet meer nodig."
	exit 0
fi

# Without force where a pull request is open: it keeps every commit on it. A branch left by one
# that was closed is no one's work any more, and starts again.
[ -n "$number" ] && force='' || force=--force
git push --no-verify $force origin "HEAD:refs/heads/$BRANCH"

# The pull requests of Dependabot and Renovate that do the same as this one, without the fixes.
duplicates="$(gh pr list --repo "$REPOSITORY" --state open --json number,title,author --jq '[.[] | select(.author.login | test("dependabot|renovate")) | select(.title | contains("@nldd/design-system")) | .number]')"
jq --null-input --arg version "$VERSION" --arg base "$BASE" --arg merge "$MERGE" --arg findings "$FINDINGS" --argjson continued "${number:-null}" --argjson duplicates "$duplicates" \
	'{version: $version, base: $base, merge: $merge, inFleet: ($findings == "fleet"), continued: ($continued != null), duplicates: $duplicates}' > "$TOOLS/run.json"
"$NODE" "$ACTION/body.mjs" "$TOOLS" > "$TOOLS/body.md"

if [ -n "$number" ]; then
	gh pr edit "$number" --repo "$REPOSITORY" --title "$title" --body-file "$TOOLS/body.md"
else
	url="$(gh pr create --repo "$REPOSITORY" --base "$BASE" --head "$BRANCH" --title "$title" --body-file "$TOOLS/body.md")"
	number="${url##*/}"
fi
remember NUMBER "$number"
name_source

# A pull request that waits for the design system is a draft, so it is not merged by accident. The
# first run after the release that solves it makes it ready again; one the team made a draft stays.
if [ "$BLOCKED" = true ]; then
	gh pr ready "$number" --repo "$REPOSITORY" --undo > /dev/null 2>&1 || true
elif [ "$was_blocked" = true ]; then
	gh pr ready "$number" --repo "$REPOSITORY" > /dev/null 2>&1 || true
fi

# A report too long for one text continues in comments. Those of an earlier run go first.
part_mark='<!-- nldd-upgrade -->'
drop_comments "$number" "$part_mark"
find "$TOOLS/report" -name 'upgrade.*.md' | sort --version-sort | while read -r part; do
	{ echo "$part_mark"; cat "$part"; } | gh pr comment "$number" --repo "$REPOSITORY" --body-file -
done
echo "$REPOSITORY naar $VERSION: https://github.com/$REPOSITORY/pull/$number" >> "$GITHUB_STEP_SUMMARY"

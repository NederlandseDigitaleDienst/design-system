#!/usr/bin/env bash
# Commits what changed on the branch and opens the pull request, or adds to the one that is open.
# A pull request that holds nothing beyond the default branch any more is closed.
# In: CHANGED (by the upgrade or the agent), BLOCKED, FINDINGS, SITE, GH_TOKEN. Out: number, findings.
#
# This step holds the token, after an agent and the project's own code have run: see lib.sh.
source "${BASH_SOURCE[0]%/*}/lib.sh"
number="$NUMBER"

# name_source [<number>]: where the findings come from, for the job of the fleet, and the pull request it
# links them back to. Without a number there is none that waits, and the findings are filed all the same.
name_source() {
	jq --null-input --arg repository "$REPOSITORY" --argjson number "${1:-null}" '{repository: $repository, number: $number}' > "$TOOLS/findings/source.json"
	output findings true
}

was_blocked="$(jq 'any(.pending[]?; .blocking and (.carried | not))' "$TOOLS/state.json")"
quiet=''
[ "$CHANGED" = true ] || [ "$BLOCKED" != "$was_blocked" ] || quiet=true
# Nothing changed and there is no pull request: only findings an earlier one still had to report.
if [ -n "$quiet" ] && [ -z "$number" ]; then
	echo "Nothing new for $REPOSITORY."
	name_source
	output number ''
	exit 0
fi

cd "$PROJECT"
reset_git
use_identity
title="chore: designsysteem naar $VERSION"
start="$(git rev-parse HEAD)"

# What the repository tracks, and a file made after the command ran: the agent's.
git switch --quiet --create "$BRANCH" 2> /dev/null || true
git add --update
# What a build writes is not work, also where the project does not ignore it. The text of the pull request
# names the rest, because a new file is easy to miss in a long diff.
[ -n "${SITE:-}" ] || SITE="$(jq --raw-output '.site // ""' "$TOOLS/site.json")"
git ls-files -z --others --exclude-standard | sort --zero-terminated | comm --zero-terminated -13 "$TOOLS/untracked" - |
	"$NODE" "$ACTION/added.mjs" "$SITE" > "$TOOLS/new.json"
if [ "$(jq length "$TOOLS/new.json")" -gt 0 ]; then
	jq --join-output '.[] + "\u0000"' "$TOOLS/new.json" | GIT_LITERAL_PATHSPECS=1 git add --pathspec-from-file=- --pathspec-file-nul
fi
git diff --cached --quiet || git commit --quiet --no-verify --message "$title"
# Those of an earlier run too, as long as they are only in this pull request.
git diff --name-only -z --diff-filter=A "origin/$BASE...HEAD" | jq --raw-input --slurp 'split("\u0000") | map(select(. != ""))' > "$TOOLS/beyond.json"
jq --null-input --slurpfile new "$TOOLS/new.json" --slurpfile beyond "$TOOLS/beyond.json" --slurpfile state "$TOOLS/state.json" \
	'($state[0].added // []) + $new[0] | unique | map(select(. as $file | $beyond[0] | index([$file])))' > "$TOOLS/added.json"

# finish_empty <comment>: when nothing in the project is beyond the default branch, there is nothing to deliver.
finish_empty() {
	if { [ -n "$MERGE" ] && [ "$MERGE" != resolved ]; } || ! git diff --quiet "origin/$BASE" HEAD; then return 0; fi
	if [ -n "$number" ]; then
		name_source
		gh pr close "$number" --repo "$REPOSITORY" --delete-branch --comment "$1"
	fi
	exit 0
}
# The project got to the version without this pull request.
if [ -n "$number" ]; then
	# Not raised, or a lockfile that stayed behind: then there is work left, and only not in this pull request.
	if jq --exit-status '(.was // "current") != "unknown" and all(.notRaised[]?; .reason == "range") and all(.lockfiles[]?; .ok)' "$TOOLS/report.json" > /dev/null; then
		finish_empty "Het project staat al op $VERSION. Deze pull request is niet meer nodig."
	else
		finish_empty "Deze pull request verandert niets meer, en gaat daarom dicht. Het project staat nog niet overal op $VERSION: het log van de run noemt de plekken."
	fi
fi

# Without force where a pull request is open: it keeps every commit on it. A branch left by one
# that was closed is no one's work any more, and starts again: that one, and not what someone pushed
# there while this ran.
[ -n "$number" ] && force='' || force="--force-with-lease=refs/heads/$BRANCH:$BRANCH_WAS"
push() {
	local status=0
	git push --no-verify $force origin "HEAD:refs/heads/$BRANCH" 2> "$TOOLS/push.log" || status=$?
	without_commands cat "$TOOLS/push.log" >&2
	if [ "$status" != 0 ] && [ -n "$force" ] && grep --quiet 'stale info' "$TOOLS/push.log"; then
		echo "::error::Someone pushed to $BRANCH while this ran. Nothing was written over it. Run this again."
		exit 1
	fi
	return "$status"
}
# GitHub takes a change to a workflow only from who may make one, and the token of a workflow never may.
# Then the workflows stay as they were, and the pull request names the lines for the team to raise.
echo '[]' > "$TOOLS/held.json"
if ! push; then
	grep --quiet --extended-regexp 'refusing to allow .* to create or update workflow' "$TOOLS/push.log" || exit 1
	"$NODE" "$ACTION/workflows.mjs" held "$PROJECT" "$start" > "$TOOLS/held.json"
	if [ "$(jq length "$TOOLS/held.json")" -gt 0 ]; then
		git checkout --quiet "$start" -- .github/workflows
		if git diff --cached --quiet "$start"; then git reset --quiet --soft "$start"; else git commit --quiet --no-verify --amend --no-edit; fi
		echo "::warning::This token may not change a workflow, so the version there stays as it was: $(jq --raw-output 'map("\(.file):\(.line)") | join(", ") | gsub("[\r\n]"; " ")' "$TOOLS/held.json"). Raise it by hand, or give the action an app or a token with the right to write workflows."
		finish_empty "Alleen een versie in een workflow staat nog niet op $VERSION, en die mag het token van de action niet wijzigen: $(jq --raw-output 'map("`\(.file | gsub("[`[:cntrl:]]"; "")):\(.line)`") | join(", ")' "$TOOLS/held.json"). Hoog haar zelf op."
	fi
	if ! push; then
		echo "::error::This token may not push a change to a workflow that came from $BASE. Merge $BASE into $BRANCH yourself, or give the action an app or a token with the right to write workflows."
		exit 1
	fi
fi

# What gave way to the default branch in this run, and in an earlier one as long as the team did not put it back.
[ -f "$TOOLS/settled.json" ] || echo '{"lost": [], "removed": [], "relocked": false}' > "$TOOLS/settled.json"
jq '.lost // []' "$TOOLS/state.json" | "$NODE" "$ACTION/manifest.mjs" standing "$PROJECT" "origin/$BASE" > "$TOOLS/lost.json"

# An agent that stopped halfway, in this run or in an earlier one, until one gets through the list.
unfinished="$(jq '.unfinished // false' "$TOOLS/state.json")"
[ ! -e "$TOOLS/worked" ] || unfinished=false
[ ! -e "$TOOLS/unfinished" ] || unfinished=true

# The pull requests of Dependabot and Renovate that do the same as this one, without the fixes.
duplicates="$(gh pr list --repo "$REPOSITORY" --state open --json number,title,author --jq '[.[] | select(.author.login | test("dependabot|renovate")) | select(.title | contains("@nldd/design-system")) | .number]')"
jq --null-input --arg base "$BASE" --arg merge "$MERGE" --arg findings "$FINDINGS" --argjson duplicates "$duplicates" --argjson unfinished "$unfinished" \
	--slurpfile added "$TOOLS/added.json" --slurpfile held "$TOOLS/held.json" \
	--slurpfile settled "$TOOLS/settled.json" --slurpfile lost "$TOOLS/lost.json" --argjson stale "$(cat "$TOOLS/stale.json" 2> /dev/null || echo '[]')" \
	'$settled[0] + {lost: ($settled[0].lost + $lost[0] | unique), stale: $stale, unfinished: $unfinished, added: $added[0], held: $held[0], base: $base, merge: $merge, inFleet: ($findings == "fleet"), duplicates: $duplicates}' > "$TOOLS/run.json"
# A run that changed nothing can still have something to say: the team worked the list, or merged the default
# branch. When it has not, also after a push, the text stays as it is, with what the team ticked and wrote in it.
if [ -n "$number" ] && [ "$BLOCKED" = "$was_blocked" ] && [ "$("$NODE" "$ACTION/body.mjs" "$TOOLS" same)" = true ]; then
	echo "Nothing new for $REPOSITORY."
	name_source "$number"
	output number "$number"
	exit 0
fi
"$NODE" "$ACTION/body.mjs" "$TOOLS" > "$TOOLS/body.md"

if [ -n "$number" ]; then
	gh pr edit "$number" --repo "$REPOSITORY" --title "$title" --body-file "$TOOLS/body.md"
else
	if ! url="$(gh pr create --repo "$REPOSITORY" --base "$BASE" --head "$BRANCH" --title "$title" --body-file "$TOOLS/body.md" 2> "$TOOLS/create.log")"; then
		without_commands cat "$TOOLS/create.log" >&2
		if grep --quiet 'not permitted to create' "$TOOLS/create.log"; then
			echo "::error::$REPOSITORY does not let a workflow open a pull request. Turn on 'Allow GitHub Actions to create and approve pull requests' under Settings, Actions, General, and run this again: the branch $BRANCH is there. Or give the action an app or a token."
		fi
		exit 1
	fi
	number="${url##*/}"
fi
remember NUMBER "$number"
name_source "$number"
output number "$number"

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
for part in {2..20}; do
	[ -f "$TOOLS/report/upgrade.$part.md" ] || break
	{ echo "$part_mark"; "$NODE" "$ACTION/findings.mjs" text "$TOOLS/report/upgrade.$part.md"; } | gh pr comment "$number" --repo "$REPOSITORY" --body-file -
done
echo "$REPOSITORY naar $VERSION: https://github.com/$REPOSITORY/pull/$number" >> "$GITHUB_STEP_SUMMARY"

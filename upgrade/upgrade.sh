#!/usr/bin/env bash
# Runs the upgrade. It loads the project's own TypeScript, so it runs confined, and this step has no token.
# Out: changed, new-places.
source "${BASH_SOURCE[0]%/*}/lib.sh"

# Where the project came from: what the state of the pull request says. One without a state, whose
# text someone rewrote, holds the version of the run before; then it is what the default branch has.
# Asked of a copy, because the command raises the version there too.
#
# That copy also says what the whole pull request did. In one that is continued the version is raised and the
# fixes are there, so this run finds nothing to do, and its report would leave out what earlier runs did.
done=''
# A command takes a version that is out, and the state can hold another.
from="$(jq --raw-output '.from // "" | select(test("^[0-9]+\\.[0-9]+\\.[0-9]+$"))' "$TOOLS/state.json")"
if [ -n "$NUMBER" ]; then
	cp -R "$TOOLS/before" "$TOOLS/from"
	(cd "$TOOLS/from" && confine "$TOOLS/from" -- nldd upgrade --install full ${from:+--from "$from"} --issues "$TOOLS/issues.json" --format json) > "$TOOLS/done.json"
	from="$(jq --raw-output '.from // empty' "$TOOLS/done.json")"
	done="$TOOLS/done.json"
fi

cd "$PROJECT"
# In a directory of its own: WORK is where the agent leaves its choices and findings, and code of the
# project, which runs here, has none. Only the parts of the report go there.
# The project before the upgrade has the tags an earlier run renamed, which is how the changelog names them.
read="$(< "$TOOLS/read")"
confine "$PROJECT" "$TOOLS/made" -- nldd upgrade --install full ${from:+--from "$from"} --before "$TOOLS/before" ${done:+--done "$done"} ${read:+--read "$read"} --issues "$TOOLS/issues.json" --report "$TOOLS/made/upgrade.md" --format json > "$TOOLS/upgrade.json"
# The action is pinned and the command is the newest: what this reads of it, they have to agree on.
format="$(jq --raw-output '.format // "none"' "$TOOLS/upgrade.json")"
if [ "$format" != 1 ]; then
	echo "::error::nldd $VERSION writes its result in format ${format//[$'\n\r']/ }, and this action reads format 1. Raise the action to the release of $VERSION."
	exit 1
fi
missing="$("$NODE" "$ACTION/state.mjs" check "$TOOLS/upgrade.json")"
if [ -n "$missing" ]; then
	echo "::error::This action cannot read ${missing//[$'\n\r']/, } in the result of nldd $VERSION. Raise the action to the release of $VERSION."
	exit 1
fi
take_report "$TOOLS/made" "$WORK"
# A lockfile that came from the default branch does not know what the branch added. The command wrote it
# again only where it holds the package. One that could not be written in an earlier run is tried once more.
{ if [ "$MERGE" = resolved ]; then cat "$TOOLS/settled"; fi; jq --raw-output '.stale[]?' "$TOOLS/state.json"; } > "$TOOLS/relock"
if [ -s "$TOOLS/relock" ]; then
	confine "$PROJECT" -- "$NODE" "$ACTION/relock.mjs" "$PROJECT" < "$TOOLS/relock" > "$TOOLS/stale.json"
fi
# Dependabot and Renovate leave this package to the action: an exception in the configuration the
# project has, in this pull request, for the team to see. The yaml library keeps the comments.
confine "$PROJECT" -- "$NODE" "$ACTION/bots.mjs" "$PROJECT" "$TOOLS/tools/node_modules/yaml" "$(jq --compact-output '.bots // []' "$TOOLS/state.json")" > "$TOOLS/bots.json"
# An earlier run put the exception in: the copy says where, as it did for the rest. Where the team took it out since, this one does.
if [ -n "$NUMBER" ]; then
	confine "$TOOLS/from" -- "$NODE" "$ACTION/bots.mjs" "$TOOLS/from" "$TOOLS/tools/node_modules/yaml" > "$TOOLS/bots.before.json"
	jq --slurpfile now "$TOOLS/bots.json" '($now[0] | map(select(.removed))) as $removed | map(select(.file as $file | $removed | all(.file != $file))) + $removed' "$TOOLS/bots.before.json" > "$TOOLS/bots.all.json"
	mv "$TOOLS/bots.all.json" "$TOOLS/bots.json"
fi

# What did not get to the version, also in a run that opens no pull request: that one would look as if all is well.
behind="$(jq --raw-output '[(.notRaised[]? | select(.reason != "range") | "\(.file):\(.line)"), (.lockfiles[]? | select(.ok | not) | .file)] | join(", ")' "$TOOLS/upgrade.json")"
if [ -n "$behind" ]; then
	printf '::warning::Not at %s yet, and to be done by hand: %s\n' "$VERSION" "${behind//[$'\n\r']/ }"
fi

# Changed: the upgrade wrote something, the default branch came in, or it can no longer come in.
if git diff --quiet && { [ -z "$MERGE" ] || [ "$MERGE" = resolved ]; } && [ "$(git rev-parse HEAD)" = "$(git rev-parse "@{upstream}")" ]; then
	output changed false
else
	output changed true
fi
# The agent works what is new: a place the list did not hold before, or a breaking change no rule finds
# and no one went through. What it left on purpose does not call it again. For a new pull request the
# state holds nothing yet, and a version that went up is enough: how the pages look is work too. Not one
# in a workflow alone: that changes nothing in the app, and with a token that may not write there it
# stays behind, so the agent would come back for it with every run.
if [ -z "$NUMBER" ] && jq --exit-status '.pinned | length > 0' "$TOOLS/upgrade.json" > /dev/null; then
	output new-places "$(jq '.pinned | any(.file | startswith(".github/workflows/") | not)' "$TOOLS/upgrade.json")"
else
	output new-places "$("$NODE" "$ACTION/state.mjs" new "$TOOLS/upgrade.json" "$TOOLS/state.json")"
fi
# What the install left behind, so that only a file made after this is taken for work.
git ls-files -z --others --exclude-standard | sort --zero-terminated > "$TOOLS/untracked"

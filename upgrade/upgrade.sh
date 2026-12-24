#!/usr/bin/env bash
# Runs the upgrade. It loads the project's own TypeScript, so it runs confined, and this step has no token.
# Out: changed, new-places.
source "${BASH_SOURCE[0]%/*}/lib.sh"

# Where the project came from: what the state of the pull request says. One without a state, whose
# text someone rewrote, holds the version of the run before; then it is what the default branch has.
# Asked of a copy, because the command raises the version there too.
from="$(jq --raw-output '.from // empty' "$TOOLS/state.json")"
if [ -n "$NUMBER" ] && [ -z "$from" ]; then
	cp -R "$TOOLS/before" "$TOOLS/from"
	from="$(cd "$TOOLS/from" && confine "$TOOLS/from" -- nldd upgrade --install none --format json | jq --raw-output '.from // empty')"
fi

cd "$PROJECT"
# In a directory of its own: WORK is where the agent leaves its choices and findings, and code of the
# project, which runs here, has none. Only the parts of the report go there.
confine "$PROJECT" "$TOOLS/made" -- nldd upgrade --install full ${from:+--from "$from"} --report "$TOOLS/made/upgrade.md" --format json > "$TOOLS/upgrade.json"
take_report "$TOOLS/made" "$WORK"
# Dependabot and Renovate leave this package to the action: an exception in the configuration the
# project has, in this pull request, for the team to see. The yaml library keeps the comments.
confine "$PROJECT" -- "$NODE" "$ACTION/bots.mjs" "$PROJECT" "$TOOLS/tools/node_modules/yaml" > "$TOOLS/bots.json"

# Changed: the upgrade wrote something, the default branch came in, or it can no longer come in.
if git diff --quiet && { [ -z "$MERGE" ] || [ "$MERGE" = resolved ]; } && [ "$(git rev-parse HEAD)" = "$(git rev-parse "@{upstream}")" ]; then
	output changed false
else
	output changed true
fi
# The agent works what is new: everything, for a new pull request, and for one that is continued
# only a place the list did not hold before. What it left on purpose does not call it again.
if [ -n "$NUMBER" ]; then
	output new-places "$("$NODE" "$ACTION/state.mjs" new "$TOOLS/upgrade.json" "$TOOLS/state.json")"
else
	output new-places true
fi
# What the install left behind, so that only a file made after this is taken for work.
git ls-files -z --others --exclude-standard | sort --zero-terminated > "$TOOLS/untracked"

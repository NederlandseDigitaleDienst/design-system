#!/usr/bin/env bash
# Writes the report as it stands now, with the choices under it: those of an agent in this run, and
# those an earlier run of a continued pull request wrote down. And brings over what the agent left in
# WORK, where `seal` left no links.
source "${BASH_SOURCE[0]%/*}/lib.sh"

mkdir -p "$TOOLS/report"
# Nothing writes in the project after this but git.
reset_git
undone="$("$NODE" "$ACTION/workflows.mjs" "$PROJECT" "$VERSION")"
[ ! -f "$WORK/keuzes.md" ] || sed --in-place '/^- Een wijziging in `\.github\/workflows` of/d' "$WORK/keuzes.md"
if [ -n "$undone" ]; then
	echo "::warning::A change in a workflow or an action was undone: ${undone//[$'\n\r']/, }"
	printf '\n- Een wijziging in `.github/workflows` of `.github/actions` door de agent of door code van het project is teruggezet. Een workflow krijgt de geheimen van de repository, dus zo een wijziging is aan jullie.\n' >> "$WORK/keuzes.md"
fi
reports="$WORK"
read="$(< "$TOOLS/read")"
cp "$TOOLS/upgrade.json" "$TOOLS/report.json"
if [ -f "$WORK/keuzes.md" ]; then
	# The linter loads the TypeScript of the project, which the agent could have changed, so it runs
	# confined, and writes to a directory of its own.
	reports="$TOOLS/since"
	mkdir "$reports"
	"$NODE" "$ACTION/findings.mjs" text "$WORK/keuzes.md" > "$TOOLS/keuzes.md"
	(cd "$PROJECT" && confine "$reports" -- nldd upgrade --since "$TOOLS/upgrade.json" --notes "$TOOLS/keuzes.md" ${read:+--read "$read"} --issues "$TOOLS/issues.json" --report "$reports/upgrade.md" --format json) > "$TOOLS/report.json"
fi
take_report "$reports" "$TOOLS/report"

git -C "$PROJECT" ls-files > "$TOOLS/tracked"
"$NODE" "$ACTION/findings.mjs" drafts "$WORK/issues" "$REPOSITORY" "$TOOLS/tracked" > "$TOOLS/drafts.json"
# How the site builds or the app starts. The agent wrote it, so what has another form is left out.
"$NODE" "$ACTION/state.mjs" site "$WORK/site.json" > "$TOOLS/site.json"

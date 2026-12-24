#!/usr/bin/env bash
# Writes the report as it stands now, with the choices under it: those of an agent in this run, and
# those an earlier run of a continued pull request wrote down. And brings over what the agent left in
# WORK, where `seal` left no links.
source "${BASH_SOURCE[0]%/*}/lib.sh"

mkdir -p "$TOOLS/report"
reports="$WORK"
if [ -f "$WORK/keuzes.md" ]; then
	# The linter loads the TypeScript of the project, which the agent could have changed, so it runs
	# confined, and writes to a directory of its own.
	reports="$TOOLS/since"
	mkdir "$reports"
	cp "$WORK/keuzes.md" "$TOOLS/keuzes.md"
	(cd "$PROJECT" && confine "$reports" -- nldd upgrade --since "$TOOLS/upgrade.json" --notes "$TOOLS/keuzes.md" --report "$reports/upgrade.md")
fi
# The parts by their number, and never by the names that are there: code of the project can write next to
# them, and a name can hold a line break or anything else.
cp "$reports/upgrade.md" "$TOOLS/report/"
for part in {2..20}; do
	[ -f "$reports/upgrade.$part.md" ] || break
	cp "$reports/upgrade.$part.md" "$TOOLS/report/"
done

reset_git
git -C "$PROJECT" ls-files > "$TOOLS/tracked"
"$NODE" "$ACTION/findings.mjs" drafts "$WORK/issues" "$REPOSITORY" "$TOOLS/tracked" > "$TOOLS/drafts.json"
# How the site builds. The agent wrote it, so a file that is no JSON is left out.
jq '{build, site}' "$WORK/site.json" > "$TOOLS/site.json" 2> /dev/null || echo null > "$TOOLS/site.json"

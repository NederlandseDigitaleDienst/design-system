#!/usr/bin/env bash
# Everything that needs a token or the network before code of the project runs: who commits, which
# version, the pull request that is open, the tools of the later steps, and a clone.
# In: REPOSITORY, RUN_IS_PRIVATE, BASE, WANTED, FROM_SOURCE, APP, AGENT, BUILD, SERVE, PAGES, FINDINGS, GH_TOKEN.
# Out: version, number, carried, pictured, go.
#
# Without an open pull request of the action, it starts from the default branch. With one, it
# continues that branch: what the team and an earlier agent did there stays, the default branch
# is merged in, and the upgrade goes on from there. Nothing is pushed with force.
rm -rf "${RUNNER_TEMP:?}/nldd" "$RUNNER_TEMP/nldd-work" "$RUNNER_TEMP/nldd-project" "$RUNNER_TEMP/nldd-claude"
source "${BASH_SOURCE[0]%/*}/lib.sh"

# npm and the others read a configuration from the directory they run in, which can be a checkout of the job.
cd "$TOOLS"

remember REPOSITORY "$REPOSITORY"
gh api "repos/$REPOSITORY" > "$TOOLS/repository.json"
remember BASE "${BASE:-$(jq --raw-output .default_branch "$TOOLS/repository.json")}"

# The log and the artifacts of a run are as public as the repository it runs in. So the content of a
# private repository stays out of the run of a public one.
if [ "$(jq .private "$TOOLS/repository.json")" = true ] && [ "$REPOSITORY" != "${GITHUB_REPOSITORY:-$REPOSITORY}" ] &&
	[ "${RUN_IS_PRIVATE:-$(gh api "repos/$GITHUB_REPOSITORY" --jq .private 2> /dev/null || true)}" != true ]; then
	echo "::error::$REPOSITORY is private, and this run is public, or GitHub did not say. Use the action in a workflow of $REPOSITORY itself."
	exit 1
fi

if [ -n "$APP" ]; then
	remember NAME "${APP}[bot]"
	id="$(gh api "users/$NAME" --jq .id)"
elif name="$(gh api user --jq .login 2> /dev/null)"; then
	remember NAME "$name"
	id="$(gh api user --jq .id)"
else
	remember NAME 'github-actions[bot]'
	id=41898282
fi
remember EMAIL "$id+$NAME@users.noreply.github.com"
use_identity

if [ "$FROM_SOURCE" = true ]; then
	version="$("$NODE" --print "require('$ACTION/../package.json').version")"
else
	version="$(env -u GH_TOKEN npm view "@nldd/design-system@$WANTED" version)"
fi
if ! [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$ ]]; then
	echo "::error::$WANTED is not one version of @nldd/design-system."
	exit 1
fi
remember VERSION "$version"
remember RELEASED "$(env -u GH_TOKEN npm view @nldd/design-system time --json 2> /dev/null | jq --raw-output --arg version "$version" '.[$version] // empty' || true)"
output version "$version"

# The pull requests of the action itself: a fork can have a branch of the same name.
pulls() {
	gh api "repos/$REPOSITORY/pulls?state=$1&head=${REPOSITORY%%/*}:$BRANCH" --jq '[.[] | select(.head.repo.full_name == .base.repo.full_name)][0] // empty'
}
pulls open > "$TOOLS/pull.json"
pulls closed > "$TOOLS/closed.json"
number="$(jq --raw-output .number "$TOOLS/pull.json")"
remember NUMBER "$number"
output number "$number"

# A pull request the team closed without merging is a no for that minor. The patches of it do not
# ask again; the next minor, which may break something, does. A pull request the action closed
# itself, because the project got there without it, is no answer of the team.
if [ -z "$number" ]; then
	read -r declined was < <(jq --raw-output 'select(.merged_at == null) | "\(.number) \(.title | split(" ") | last)"' "$TOOLS/closed.json") || true
	if [ -n "${declined:-}" ] && [ "${was%.*}" = "${version%.*}" ]; then
		closer="$(gh api --paginate "repos/$REPOSITORY/issues/$declined/events" --jq '.[] | select(.event == "closed") | .actor.login' | tail -n 1)"
		if [ "$closer" != "$NAME" ]; then
			echo "The team closed #$declined for $was. $version is of the same minor, so it waits for the next one."
			output go false
			exit 0
		fi
	fi
fi
output go true

# What an earlier run left in the text of the pull request: where the project came from, the
# choices made so far, and how the site builds, so the pictures come without the agent too.
echo '{}' > "$TOOLS/state.json"
if [ -n "$number" ]; then
	jq --raw-output '.body // ""' "$TOOLS/pull.json" > "$TOOLS/previous.md"
	# A long report goes on in comments, and then the boxes the team ticks are there.
	gh api --paginate "repos/$REPOSITORY/issues/$number/comments" > "$TOOLS/comments.json"
	jq --raw-output --arg marker '<!-- nldd-upgrade -->' --arg name "$NAME" '.[] | select(.user.login == $name and (.body | startswith($marker))) | .body' "$TOOLS/comments.json" > "$TOOLS/previous.parts.md"
	"$NODE" "$ACTION/state.mjs" read "$TOOLS/previous.md" "$TOOLS/previous.parts.md" > "$TOOLS/state.json"
	# What an earlier run said about its own agent is no choice about the project.
	"$NODE" "$ACTION/state.mjs" choices "$TOOLS/previous.md" | sed '/^- De agent die de lijst afwerkt is niet /d' > "$WORK/keuzes.md"
	grep --quiet '[^[:space:]]' "$WORK/keuzes.md" || rm "$WORK/keuzes.md"
	jq --exit-status .site "$TOOLS/state.json" > "$WORK/site.json" || rm "$WORK/site.json"
# How to start an app takes an agent a while to find out, so a new pull request takes it over from the one before.
elif [ -s "$TOOLS/closed.json" ]; then
	jq --raw-output '.body // ""' "$TOOLS/closed.json" > "$TOOLS/closed.md"
	"$NODE" "$ACTION/state.mjs" read "$TOOLS/closed.md" | jq --exit-status .site > "$WORK/site.json" || rm "$WORK/site.json"
fi

# What the pull request before this one still had to report, merged or closed as it is by now. It says
# nothing about this upgrade; the fleet files it. A team that runs the action itself had the links.
if [ "${FINDINGS:-}" = fleet ] && [ -s "$TOOLS/closed.json" ]; then
	jq --raw-output '.body // ""' "$TOOLS/closed.json" > "$TOOLS/closed.md"
	"$NODE" "$ACTION/state.mjs" carry "$TOOLS/state.json" "$TOOLS/closed.md" > "$TOOLS/carried.json"
	mv "$TOOLS/carried.json" "$TOOLS/state.json"
fi
# Up to which version an agent or the team went through the breaking changes that no rule finds.
jq --raw-output '.read // ""' "$TOOLS/state.json" > "$TOOLS/read"
output carried "$(jq 'any(.pending[]?; .carried)' "$TOOLS/state.json")"

# The tools, each in a directory only the action writes. `nldd` is the command of the version the
# project goes to, in every step from here.
if [ "$FROM_SOURCE" = true ]; then
	package="$(cd "$ACTION/.." && pwd)"
	env -u GH_TOKEN npm ci --prefix "$package" --omit=dev --ignore-scripts --no-audit --no-fund
	remember SKILLS "$package/skills"
else
	env -u GH_TOKEN npm install --prefix "$TOOLS/npm" --ignore-scripts --no-audit --no-fund "@nldd/design-system@$version" > /dev/null
	package="$TOOLS/npm/node_modules/@nldd/design-system"
fi
printf '#!/bin/sh\nexec "%s" "%s" "$@"\n' "$NODE" "$package/lint/cli.js" > "$TOOLS/bin/nldd"
chmod +x "$TOOLS/bin/nldd"
# The rest is in tools/package.json, at the versions and hashes of its lockfile, where Dependabot raises
# them. What the sandbox of the agent does depends on the version of Claude Code. Its program is an
# optional dependency, one per platform, that its own script puts in place: without an agent both stay out.
mkdir "$TOOLS/tools"
cp "$ACTION/tools/package.json" "$ACTION/tools/package-lock.json" "$TOOLS/tools/"
omit=()
[ "$AGENT" = true ] || omit=(--omit=optional)
env -u GH_TOKEN npm ci --prefix "$TOOLS/tools" --ignore-scripts --no-audit --no-fund "${omit[@]}" > /dev/null
[ "$AGENT" != true ] || env -u GH_TOKEN "$NODE" "$TOOLS/tools/node_modules/@anthropic-ai/claude-code/install.cjs"
# For the pictures, where something says or may find how the site builds. They are an extra, so a
# browser that does not install stops nothing.
if [ "$AGENT" = true ] || [ -n "$BUILD" ] || [ -n "${SERVE:-}" ] || [ -f "$WORK/site.json" ]; then
	env -u GH_TOKEN PLAYWRIGHT_BROWSERS_PATH="$TOOLS/browsers" "$TOOLS/tools/node_modules/.bin/playwright" install --with-deps chromium ||
		echo "::warning::The browser for the pictures did not install, so there are none."
fi
# For an app that has to run. The command is in a file and not in the environment: an address of a test
# database holds a password, and `forget_secrets` would take it away.
if [ -n "${SERVE:-}" ]; then
	# One on each line, without the empty lines and the spaces around it.
	PAGES="$(sed 's/^[[:space:]]*//; s/[[:space:]]*$//; /^$/d' <<< "${PAGES:-}")"
	while read -r page; do
		[[ "${page:-/}" = /* ]] || { echo "::error::A page starts with a slash, and this one does not: $page"; exit 1; }
	done <<< "$PAGES"
	jq --null-input --arg serve "$SERVE" --arg pages "$PAGES" '{serve: $serve, pages: ($pages | split("\n"))}' > "$TOOLS/given.json"
fi
# What the team gave goes first. Without it the command reads what the agent writes, so the agent tries that the way
# the action runs it. compare.sh names the copy that report.sh read.
{
	echo '#!/usr/bin/env bash'
	printf 'export PLAYWRIGHT=%q\n' "$TOOLS/tools/node_modules/playwright"
	printf 'for file in %q "${NLDD_SITE:-%q}"; do if [ -f "$file" ]; then export SITE_FILE="$file"; break; fi; done\n' "$TOOLS/given.json" "$WORK/site.json"
	printf 'exec bash %q "$@"\n' "$ACTION/photograph.sh"
} > "$TOOLS/bin/nldd-photograph"
chmod +x "$TOOLS/bin/nldd-photograph"
# Bubblewrap, and a runner that lets a process without privileges make a namespace. Some runners have
# it and not socat, without which Claude Code turns its sandbox off.
if ! command -v bwrap > /dev/null || ! command -v socat > /dev/null; then
	sudo apt-get update --quiet --quiet
	sudo apt-get install --yes --quiet --quiet --no-install-recommends bubblewrap socat
fi
sudo sysctl --quiet --write kernel.apparmor_restrict_unprivileged_userns=0
# Claude Code makes a second namespace inside its sandbox, and the profile Ubuntu 26.04 has for
# bubblewrap denies that. Whether the sandbox holds without it, agent.sh finds out before it starts.
profile=/etc/apparmor.d/bwrap-userns-restrict
if [ "$AGENT" = true ] && [ -f "$profile" ]; then
	sudo apparmor_parser --remove "$profile" || echo "::warning::The AppArmor profile for bubblewrap stays, so the agent may not start."
fi

# A plain clone, and not the checkout action. The token is asked for when git needs it and is
# never written to disk, so a later step without it cannot push. And the action stops on a
# repository whose tree holds a submodule without an address, which a real app turned out to have.
# The history comes along whole: a site generator may read it for the date of a page, and confined
# code cannot fetch what is missing.
gh auth setup-git
git clone --quiet --branch "$BASE" "https://github.com/$REPOSITORY" "$PROJECT"
cp "$PROJECT/.git/config" "$TOOLS/git-config"
cd "$PROJECT"
# Where the branch stood, or nothing: deliver.sh writes over that one and over no other.
remember BRANCH_WAS "$(git rev-parse --verify --quiet "refs/remotes/origin/$BRANCH" || true)"

merge=''
if [ -n "$number" ]; then
	git fetch --quiet origin "$BRANCH"
	git switch --quiet --create "$BRANCH" "origin/$BRANCH"
	# Whether the pictures under the pull request are of what is on it. When the site did not build in an earlier run,
	# there are none or they are older, and then this run makes them, also when it changes nothing. The last line that
	# names a commit counts: that is the one of pictures.sh, and what stands before it holds words of the site.
	pictured="$(jq --raw-output --arg marker '<!-- nldd-upgrade-compare -->' --arg name "$NAME" '.[] | select(.user.login == $name and (.body | startswith($marker))) | .body' "$TOOLS/comments.json" |
		sed --quiet --regexp-extended 's/^Gemaakt van commit ([0-9a-f]{7,40})\..*/\1/p' | tail -n 1)"
	if [ -n "$pictured" ] && [[ "$(git rev-parse HEAD)" = "$pictured"* ]]; then output pictured true; fi
	if ! git merge --quiet --no-edit "origin/$BASE"; then
		# A lockfile or the manifest is what changes on both sides: manifest.mjs settles those, value by value.
		# Anything else is the team's to settle: the branch goes on without the default branch.
		conflicted="$(git -c core.quotePath=false diff --name-only --diff-filter=U)"
		if ! grep --quiet --invert-match --extended-regexp '(^|/)(package\.json|package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$' <<< "$conflicted"; then
			echo "$conflicted" > "$TOOLS/settled"
			"$NODE" "$ACTION/manifest.mjs" settle "$PROJECT" < "$TOOLS/settled" > "$TOOLS/settled.json"
			git commit --quiet --no-edit
			merge=resolved
		else
			git merge --abort
			merge="$conflicted"
		fi
	fi
fi
# Empty, `resolved`, or the files of the conflict that keeps the default branch out.
remember MERGE "$merge"

# The project as it was before the upgrade: where the pull request leaves the default branch, as
# GitHub shows its diff.
git worktree add --quiet --detach "$TOOLS/before" "$(git merge-base "origin/$BASE" HEAD)"

# What a workaround in the project waits for. Asked here, with the token: without one GitHub answers 60 questions an
# hour for each address, and a runner shares its address with others. The command has no token, as it runs code of the project.
"$NODE" "$ACTION/issues.mjs" "$PROJECT" HEAD "$(git -C "$TOOLS/before" rev-parse HEAD)" > "$TOOLS/issues.json"

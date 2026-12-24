#!/usr/bin/env bash
# Sourced by every step of the action: where things are, which commands a step runs, and `confine`.
#
# Three kinds of code meet here: that of the action, that of the project, and that of an agent. What
# keeps them apart:
#   - A step with a token runs no code of the project. prepare.sh installs every tool before any does.
#   - What runs code of the project, or code the agent could have changed, goes through `confine`.
#   - A step with a token reads only from TOOLS, which neither of them can write. report.sh, which has
#     no token, brings over what the agent left in WORK.
#   - What they leave for a later step holds no links: outside `confine` a link shows what it points at,
#     such as a credential of the runner, which would end up in the text of the pull request.
#   - Every step takes its commands from the system and from the node of this job, not from a PATH with
#     directories in the home directory on it.
set -euo pipefail

ACTION="$(cd "${BASH_SOURCE[0]%/*}" && pwd)"
TOOLS="$RUNNER_TEMP/nldd"
WORK="$RUNNER_TEMP/nldd-work"
PROJECT="$RUNNER_TEMP/nldd-project"
BRANCH=nldd/design-system-upgrade

# Keeps a value for the later steps. In a file of the action and not in the environment of the job,
# which is that of the team that uses the action.
remember() {
	printf -v "$1" '%s' "$2"
	printf '%s=%q\n' "$1" "$2" >> "$TOOLS/env"
}

if [ -f "$TOOLS/env" ]; then
	source "$TOOLS/env"
else
	mkdir -p "$TOOLS/bin" "$WORK"
	: > "$TOOLS/empty"
	remember NODE "$(command -v node)"
	remember RUNNER_PATH "$PATH"
fi
# A test of the action points this at its stand-ins.
export PATH="${NLDD_SYSTEM_PATH:-${NODE%/*}:/usr/bin:/bin}"

git() { command git -c core.hooksPath=/dev/null "$@"; }
output() { printf '%s=%s\n' "$1" "$2" >> "$GITHUB_OUTPUT"; }

# The files of the runner that hold a credential, one per line: its own, and those of the tools on it.
# The network is open to code of the project, so what it can read it can send. This is a list of known
# places and no guarantee: a build needs the rest of the home directory, for its compilers and settings.
credentials() {
	find "$HOME/actions-runner" "${RUNNER_TEMP%/*/*}" -maxdepth 2 -type f \( -name '.credentials*' -o -name .runner \) 2> /dev/null || true
	find "$HOME/.docker/config.json" "$HOME/.config/gh" "$HOME/.config/gcloud" "$HOME/.aws" "$HOME/.azure" "$HOME/.kube" "$HOME/.ssh" "$HOME/.netrc" "$HOME/.git-credentials" -type f 2> /dev/null || true
}

# seal <directory>... -- <command>
#
# Everything is read-only except the directories named. The caches in the home directory are others
# than those of the runner, so nothing left there reaches a later step. The history of the project
# stays as it is, the files through which a step reaches the next are out of reach, and no token of
# GitHub is in the environment. The credentials of the runner read as empty. The network stays,
# because a build installs what it needs. RUNNER_TEMP is /tmp there, empty and gone afterwards: the
# one of the job is read-only, and a build that uses it as the CI of the project does would fail.
#
# In a directory that is no checkout, only plain files and directories stay behind. This happens here
# and not where a step reads them, because writing follows a link too: `sed --in-place` puts what a link
# points at in a plain file. In a checkout a link can be the project's own, and git keeps it as a link.
seal() {
	local binds=() left=() dir file status=0
	for dir in .cache .npm .local; do
		mkdir -p "$HOME/$dir" "$TOOLS/home/$dir"
		binds+=(--bind "$TOOLS/home/$dir" "$HOME/$dir")
	done
	while read -r file; do binds+=(--ro-bind "$TOOLS/empty" "$file"); done < <(credentials | sort --unique)
	while [ "$1" != -- ]; do
		mkdir -p "$1"
		binds+=(--bind "$1" "$1")
		[ ! -d "$1/.git" ] || binds+=(--ro-bind "$1/.git" "$1/.git")
		[ -e "$1/.git" ] || left+=("$1")
		shift
	done
	shift
	env -u GH_TOKEN -u GITHUB_TOKEN -u GITHUB_ENV -u GITHUB_PATH -u GITHUB_OUTPUT -u GITHUB_STATE -u GITHUB_STEP_SUMMARY \
		-u ACTIONS_RUNTIME_TOKEN -u ACTIONS_ID_TOKEN_REQUEST_TOKEN -u ACTIONS_ID_TOKEN_REQUEST_URL \
		PATH="$TOOLS/bin:$RUNNER_PATH" RUNNER_TEMP=/tmp \
		bwrap --ro-bind / / --dev /dev --tmpfs /dev/shm --proc /proc --tmpfs /tmp "${binds[@]}" --unshare-pid --die-with-parent -- "$@" || status=$?
	[ "${#left[@]}" = 0 ] || find "${left[@]}" ! -type f ! -type d -delete
	return "$status"
}

# The same for code of the project, which gets no key for the model either.
confine() { (unset OAUTH_TOKEN API_KEY CLAUDE_CODE_OAUTH_TOKEN ANTHROPIC_API_KEY && seal "$@"); }

# After an agent worked in the project: the git configuration as it was cloned, and no hooks, so
# nothing it left there runs in a step after it.
reset_git() {
	if [ ! -d "$PROJECT/.git" ] || [ -L "$PROJECT/.git" ]; then
		echo "::error::The repository in the project is no longer the one that was cloned."
		exit 1
	fi
	rm -rf "$PROJECT/.git/config" "$PROJECT/.git/hooks" "$PROJECT/.git/commondir"
	cp "$TOOLS/git-config" "$PROJECT/.git/config"
}

# The name and address a commit of the action carries: those of whoever opens the pull request.
use_identity() {
	export GIT_AUTHOR_NAME="$NAME" GIT_COMMITTER_NAME="$NAME" GIT_AUTHOR_EMAIL="$EMAIL" GIT_COMMITTER_EMAIL="$EMAIL"
}

# drop_comments <number> <marker>: the comments of an earlier run that start with this marker.
drop_comments() {
	gh api --paginate "repos/$REPOSITORY/issues/$1/comments" --jq ".[] | select(.body | startswith(\"$2\")) | .id" |
		while read -r comment; do gh api --method DELETE "repos/$REPOSITORY/issues/comments/$comment"; done
}

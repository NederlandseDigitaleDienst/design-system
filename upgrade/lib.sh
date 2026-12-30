#!/usr/bin/env bash
# Sourced by every step of the action: where things are, which commands a step runs, and `confine`.
#
# Three kinds of code meet here: that of the action, that of the project, and that of an agent. What
# keeps them apart:
#   - A step with a token runs no code of the project. prepare.sh installs every tool before any does.
#   - What runs code of the project, or code the agent could have changed, goes through `confine`.
#   - A step with a token reads only from TOOLS, which neither of them can write. report.sh, which has
#     no token, brings over what the agent left in WORK.
#   - What they leave for a later step is cleared of what could reach further: see `clean`.
#   - Every step takes its commands from the system and from the node of this job, not from a PATH with
#     directories in the home directory on it.
set -euo pipefail

ACTION="$(cd "${BASH_SOURCE[0]%/*}" && pwd)"
TOOLS="$RUNNER_TEMP/nldd"
WORK="$RUNNER_TEMP/nldd-work"
PROJECT="$RUNNER_TEMP/nldd-project"
# Kept apart: `forget_secrets` takes the variable for a key when the name of the repository looks like one.
NLDD_CHECKOUT="${GITHUB_WORKSPACE:-}"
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
if [ -e "$TOOLS/unclean" ]; then
	echo "::error::What code of the project left behind could not be cleared, so nothing runs after it."
	exit 1
fi
# A test of the action points this at its stand-ins.
export PATH="${NLDD_SYSTEM_PATH:-${NODE%/*}:/usr/bin:/bin}"

git() { command git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c diff.ignoreSubmodules=all "$@"; }
random() { tr --delete - < /proc/sys/kernel/random/uuid; }
# Runs a command whose output goes to the log, and holds what others wrote. The runner takes a line there
# that starts with `::` for a command, up to the word this ends with. On stderr, as stdout can be caught.
without_commands() {
	local word status=0
	word="$(random)"
	echo "::stop-commands::$word" >&2
	"$@" || status=$?
	printf '\n::%s::\n' "$word" >&2
	return "$status"
}
output() { printf '%s=%s\n' "$1" "$2" >> "$GITHUB_OUTPUT"; }

# The files of the runner that hold a credential, one per line: its own, and those of the tools on it.
# The network is open to code of the project, so what it can read it can send. This is a list of known
# places and no guarantee: a build needs the rest of the home directory, for its compilers and settings.
credentials() {
	[ ! -f "$NLDD_CHECKOUT/.git/config" ] || echo "$NLDD_CHECKOUT/.git/config"
	find "$HOME/actions-runner" "${RUNNER_TEMP%/*/*}" -maxdepth 2 -type f \( -name '.credentials*' -o -name .runner \) 2> /dev/null || true
	# One can be a link, and what is mounted over it goes over the file itself.
	find -L "$HOME/.docker/config.json" "$HOME/.config/gh" "$HOME/.config/gcloud" "$HOME/.aws" "$HOME/.azure" "$HOME/.kube" "$HOME/.ssh" "$HOME/.netrc" "$HOME/.npmrc" "$HOME/.yarnrc" "$HOME/.yarnrc.yml" "$HOME/.bunfig.toml" "$HOME/.gitconfig" "$HOME/.git-credentials" "$HOME/.config/git/credentials" "$HOME/.pypirc" "$HOME/.cargo/credentials.toml" -type f -exec readlink --canonicalize {} + 2> /dev/null || true
}

# Takes every variable whose name or value says it holds a secret out of the environment: the job of a team can
# hold others than those of the action. Git takes configuration from it as well, such as a header with a token.
forget_secrets() {
	local name
	for name in $(compgen -e | grep --ignore-case --extended-regexp '(^|_)(auth|key|pat)($|_)|api_?key|private|webhook|(^|_)dsn($|_)|token|secret|passw|credential|^GIT_CONFIG_(COUNT|KEY|VALUE|PARAMETERS)' || true); do unset "$name"; done
	# An address with a password in it, a key in a file, and the beginning that the tokens of GitHub, GitLab, npm, Slack, AWS and the models have.
	# For a model with a digit or a capital in it too: `sk-` can start the name of a repository, and that stands in every path of it.
	# Of any length, so `sk-app2` still counts as a key: where it is not certain, a build misses a setting and leaks no key.
	for name in $(compgen -e); do
		if [[ "${!name}" =~ ://[^/@[:space:]]*:[^/@[:space:]]+@|-----BEGIN|(^|[^A-Za-z0-9])(gh[pousr]_|github_pat_|glpat-|npm_[A-Za-z0-9]{20}|xox[a-z]-|AKIA[A-Z0-9]{12}|sk-[a-z_-]*[A-Z0-9]|eyJ[A-Za-z0-9_-]+\.eyJ) ]]; then unset "$name"; fi
	done
}

# What code of the project may not leave behind, in the directories it could write in. Outside `seal`:
#   - git runs in the repositories inside a repository, with the configuration they hold, and that can
#     name a command. The clone has none, so each one was put there.
#   - A link shows what it points at, such as a credential of the runner, which would end up in the text
#     of the pull request. Writing follows it too: `sed --in-place` puts what it points at in a plain
#     file. So this happens here, and not where a step reads. In a checkout a link can be the project's
#     own, and git keeps it as a link.
# clean <checkout|output> <directory>
clean() {
	local depth=1
	[ "$1" != checkout ] || depth=2
	# A directory without permissions would hide what is in it.
	find "$2" -type d ! -perm -700 -exec chmod u+rwx {} \; &&
		find "$2" -mindepth "$depth" -name .git -prune -exec rm -rf {} + &&
		{ [ "$1" = checkout ] || find "$2" ! -type f ! -type d -delete; }
}

# seal <directory>... -- <command>
#
# Everything is read-only except the directories named. The caches in the home directory are others
# than those of the runner, so nothing left there reaches a later step; yarn and bun keep theirs elsewhere and are pointed there. The history of the project
# stays as it is, the files through which a step reaches the next are out of reach, and no token of
# GitHub is in the environment. The credentials of the runner read as empty. The network stays,
# because a build installs what it needs. RUNNER_TEMP is /tmp there, empty and gone afterwards. Of the
# one of the job only the directories of the action are there: the runner keeps the outputs of earlier
# steps in it, and the token of the app is one. /run is empty but for the name servers: it holds the
# sockets of the machine, and who reaches the one of Docker is root outside. With `PRIVATE_HOME` a command
# can also add files to the home directory, and those are gone afterwards.
seal() {
	local names=() home=() binds=() checkouts=() outputs=() caches="${CACHES:-$TOOLS/home}" resolv dir file name status=0
	[ "${PRIVATE_HOME:-}" != true ] || while IFS= read -r -d '' name; do home+=("$name"); done < <(private_home)
	resolv="$(readlink --canonicalize /etc/resolv.conf || true)"
	for dir in "$PROJECT" "$WORK"; do binds+=(--ro-bind-try "$dir" "$dir"); done
	for dir in .cache .npm .local; do
		mkdir -p "$HOME/$dir" "$caches/$dir"
		binds+=(--bind "$caches/$dir" "$HOME/$dir")
	done
	while IFS= read -r -d '' name; do names+=(-u "$name"); done < <(odd_names)
	while read -r file; do binds+=(--ro-bind "$TOOLS/empty" "$file"); done < <(credentials | sort --unique)
	while [ "$1" != -- ]; do
		mkdir -p "$1"
		binds+=(--bind "$1" "$1")
		if [ -e "$1/.git" ]; then
			binds+=(--ro-bind "$1/.git" "$1/.git")
			checkouts+=("$1")
		else
			outputs+=("$1")
		fi
		shift
	done
	shift
	without_commands env "${names[@]}" -u GH_TOKEN -u GITHUB_TOKEN -u GITHUB_ENV -u GITHUB_PATH -u GITHUB_OUTPUT -u GITHUB_STATE -u GITHUB_STEP_SUMMARY \
		-u ACTIONS_RUNTIME_TOKEN -u ACTIONS_ID_TOKEN_REQUEST_TOKEN -u ACTIONS_ID_TOKEN_REQUEST_URL \
		PATH="$TOOLS/bin:$RUNNER_PATH" RUNNER_TEMP=/tmp YARN_GLOBAL_FOLDER="$HOME/.cache/yarn-berry" BUN_INSTALL_CACHE_DIR="$HOME/.cache/bun" \
		bwrap --ro-bind / / --dev /dev --tmpfs /dev/shm --proc /proc --tmpfs /tmp --tmpfs /run --ro-bind-try "$resolv" "$resolv" \
		"${home[@]}" --tmpfs "$RUNNER_TEMP" --ro-bind "$TOOLS" "$TOOLS" "${binds[@]}" --unshare-pid --unshare-ipc --new-session --die-with-parent -- "$@" || status=$?
	for dir in "${checkouts[@]}"; do clean checkout "$dir" || touch "$TOOLS/unclean"; done
	for dir in "${outputs[@]}"; do clean output "$dir" || touch "$TOOLS/unclean"; done
	if [ -e "$TOOLS/unclean" ]; then return 1; fi
	return "$status"
}

# A build writes settings in the home directory, each tool in a place of its own: Astro in ~/.config/astro, Next in
# ~/.config/nextjs-nodejs, Storybook in ~/.storybook, Cargo and Go in ~/.cargo and ~/go. So the home directory and
# each directory in it are empty ones in memory, with what the runner has there put back read-only. Prints that as
# arguments for bwrap, each ended by a zero byte. A link stays a link: a mount of it would show the file it points
# to, also where that is a credential that reads as empty.
# bwrap takes 9000 arguments at most, for all of it together. So a directory of more than 100 entries stays closed, and so
# does each one after the room is used up: a command can read it, and add nothing to it. The names with a dot go first,
# as the settings are there. A home directory that is too full by itself stays as it is, read-only.
private_home() {
	local home entry count room=6000
	home="$(readlink --canonicalize "$HOME")"
	[ "$home" != / ] || return 0
	room=$((room - 3 * $(find "$home" -mindepth 1 -maxdepth 1 -printf x | wc --bytes)))
	[ "$room" -ge 0 ] || return 0
	printf '%s\0' --tmpfs "$home"
	while IFS= read -r -d '' entry; do
		count=101
		if [ -d "$entry" ] && [ ! -L "$entry" ] && [ -r "$entry" ] && [ -x "$entry" ]; then count="$(find "$entry" -mindepth 1 -maxdepth 1 -printf x | wc --bytes)"; fi
		if [ "$count" -le 100 ] && [ "$((3 * count))" -le "$room" ]; then
			room=$((room - 3 * count))
			printf '%s\0' --tmpfs "$entry"
			find "$entry" -mindepth 1 -maxdepth 1 \( -type l -printf '--symlink\0%l\0%p\0' -o -printf '--ro-bind-try\0%p\0%p\0' \)
		elif [ -L "$entry" ]; then
			printf '%s\0' --symlink "$(readlink "$entry")" "$entry"
		else
			printf '%s\0' --ro-bind-try "$entry" "$entry"
		fi
	done < <(find "$home" -mindepth 1 -maxdepth 1 ! -name .cache ! -name .npm ! -name .local -print0 | LC_ALL=C sort --zero-terminated)
}

# unset cannot take a name that bash has no variable for, such as `my-token` or the one npm reads a token from,
# and the command would still get it. So `seal` leaves all of those out: prints them, each ended by a zero byte.
odd_names() {
	local entry
	while IFS= read -r -d '' entry; do
		if [[ "$entry" = ?*=* && ! "${entry%%=*}" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then printf '%s\0' "${entry%%=*}"; fi
	done < <(env --null)
}

# The same for code of the project, which gets no key for the model either, and a home directory it can write in. The
# agent does not: Claude Code reads its shell settings from there, outside its own sandbox and with the key.
# What a build installs for the whole machine (`npm install --global pnpm`, the gems of Bundler) goes there too.
confine() {
	(
		forget_secrets
		export npm_config_prefix="$HOME/.local" BUNDLE_PATH="$HOME/.local/bundle"
		RUNNER_PATH="$RUNNER_PATH:$HOME/.local/bin" PRIVATE_HOME=true seal "$@"
	)
}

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

# take_report <from> <to>: the report of `nldd upgrade`. The parts by their number, and never by the names
# that are there: code of the project can write next to them, and a name can hold a line break.
take_report() {
	local part
	cp "$1/upgrade.md" "$2/upgrade.md"
	for part in {2..20}; do
		[ -f "$1/upgrade.$part.md" ] || break
		cp "$1/upgrade.$part.md" "$2/upgrade.$part.md"
	done
	[ ! -f "$1/upgrade.21.md" ] || echo "::warning::The report is longer than twenty comments. nldd upgrade lists all of it on your own machine."
}

# The name and address a commit of the action carries: those of whoever opens the pull request.
use_identity() {
	export GIT_AUTHOR_NAME="$NAME" GIT_COMMITTER_NAME="$NAME" GIT_AUTHOR_EMAIL="$EMAIL" GIT_COMMITTER_EMAIL="$EMAIL"
}

# drop_comments <number> <marker>: the comments of an earlier run that start with this marker. Only its
# own: the marker can stand in a comment of someone else.
drop_comments() {
	gh api --paginate "repos/$REPOSITORY/issues/$1/comments" | jq --raw-output --arg marker "$2" --arg name "$NAME" '.[] | select(.user.login == $name and (.body | startswith($marker))) | .id' |
		while read -r comment; do gh api --method DELETE "repos/$REPOSITORY/issues/comments/$comment"; done
}

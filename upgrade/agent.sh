#!/usr/bin/env bash
# Lets an agent work the list of what is left. report.sh reads the project again after it, so the
# report says what the linter still finds and not what the agent says it did.
# In: MODEL, OAUTH_TOKEN or API_KEY, SANDBOX. Out: ran, when it worked in the project.
#
# The agent may write in the project and in WORK, where it finds the report and leaves its
# choices, its findings and how the site builds. What the later steps run and read, it cannot reach:
# Claude Code runs sealed, as code of the project does. Its own sandbox, inside that, keeps the key
# for the model from its commands. That one alone is not enough: on a runner it left /home writable.
source "${BASH_SOURCE[0]%/*}/lib.sh"
# Caches of its own. Code of the project ran before this and could write in the others, and ~/.local/bin
# is on the PATH: a command it left there would run next to the key.
CACHES="$TOOLS/agent-home"

if [ -z "${OAUTH_TOKEN:-}${API_KEY:-}" ]; then
	echo "::warning::The agent was asked for, and there is no claude-code-oauth-token or anthropic-api-key. The pull request holds what the command did."
	exit 0
fi

# The skill of the version the project now has.
if [ -z "${SKILLS:-}" ]; then
	if ! git clone --quiet --depth 1 --branch "v$VERSION" "https://github.com/NederlandseDigitaleDienst/design-system" "$TOOLS/source"; then
		echo "::warning::The skill of $VERSION could not be fetched: the design system has no tag v$VERSION. The pull request holds what the command did."
		exit 0
	fi
	SKILLS="$TOOLS/source/skills"
fi

sandboxed=true
[ "$SANDBOX" != false ] || sandboxed=false

# In the sandbox a build may write to its caches in the home directory, and to nothing else outside the clone.
# Of the network it gets where a build downloads from: the registries of packages, and GitHub, which holds the releases of
# Hugo and the versions of Python that uv installs. That lets out no more than npm alone did, since anyone can publish there.
# It stays that way only as long as no token of GitHub or a registry reaches the commands.
# Without a sandbox Claude Code would go on with a warning, and retry a blocked command outside it: both are off.
# The tool that reads a file runs outside the sandbox, so what is hidden there is denied here as well.
mkdir -p "$HOME/.npm" "$HOME/.cache"
registries=(registry.npmjs.org registry.yarnpkg.com nodejs.org pypi.org files.pythonhosted.org releases.astral.sh rubygems.org index.rubygems.org proxy.golang.org sum.golang.org index.crates.io static.crates.io github.com codeload.github.com objects.githubusercontent.com release-assets.githubusercontent.com raw.githubusercontent.com)
jq --null-input --argjson registries "$(jq --null-input --compact-output '$ARGS.positional' --args "${registries[@]}")" --arg home "$HOME" --arg work "$WORK" --argjson sandboxed "$sandboxed" --arg hidden "$(credentials | sort --unique)" '{
	sandbox: { enabled: $sandboxed, failIfUnavailable: $sandboxed, allowUnsandboxedCommands: ($sandboxed | not), filesystem: { allowWrite: [($home + "/.npm"), ($home + "/.cache"), $work], denyRead: ($hidden | split("\n") | map(select(. != ""))) }, network: { allowedDomains: $registries } },
	permissions: { deny: (["Read(//proc/**)"] + ($hidden | split("\n") | map(select(. != "") | "Read(/\(.))"))) }
}' > "$TOOLS/settings.json"

# The sandbox puts an empty, locked file in the project for each protected path that is not
# there, such as package.json, a lockfile or .bashrc, and adds them to .git/info/exclude.
# What stands in the project now is the project's; what is added and empty is the sandbox's.
cd "$PROJECT"
find . -mindepth 1 -maxdepth 1 -print0 | sort --zero-terminated > "$TOOLS/root.before"
cp .git/info/exclude "$TOOLS/exclude.before" 2> /dev/null || true

claude="$TOOLS/tools/node_modules/.bin/claude"
# Where the project came from is what the text of the pull request says, and anyone who can edit that can
# change it: only a version gets in, and the shell fills it in. GNU sed can run a command from its script.
from="$(jq --raw-output '.from // ""' "$TOOLS/upgrade.json")"
[[ "$from" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$ ]] || from="the version before"
prompt="$(< "$ACTION/prompt.md")"
prompt="${prompt//"{FROM}"/"$from"}"
prompt="${prompt//"{VERSION}"/"$VERSION"}"
prompt="${prompt//"{WORK}"/"$WORK"}"
prompt="${prompt//"{SKILLS}"/"$SKILLS"}"
prompt="${prompt//"{TOOLS}"/"$TOOLS"}"
# --restricted reads no settings of the user, the project or `local`: a repository could otherwise
# bring a hook of its own in .claude/, which runs as Claude Code itself, outside the sandbox and with
# the key in its environment. Only the settings of the action apply, and no MCP server of the project.
# Only this one process gets the key, and the PATH of the runner, for what the project's CI needs.
agent() {
	(
		oauth="${OAUTH_TOKEN:-}" key="${API_KEY:-}"
		forget_secrets
		# For this script only, as in compare.sh: the agent builds the site as well.
		export -n MODEL SANDBOX
		if [ -n "$oauth" ]; then export CLAUDE_CODE_OAUTH_TOKEN="$oauth"; else export ANTHROPIC_API_KEY="$key"; fi
		# Claude Code asks git about the project itself, outside its sandbox.
		export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=core.fsmonitor GIT_CONFIG_VALUE_0=false GIT_CONFIG_KEY_1=diff.ignoreSubmodules GIT_CONFIG_VALUE_1=all
		# Its sandbox denies the configuration of the runner, and git stops on a file it may not read. On a runner
		# this did not reach the commands of the agent, so the prompt says it as well.
		export GIT_CONFIG_GLOBAL=/dev/null
		export CLAUDE_CODE_SUBPROCESS_ENV_SCRUB=1 CLAUDE_CONFIG_DIR="$RUNNER_TEMP/nldd-claude" PLAYWRIGHT_BROWSERS_PATH="$TOOLS/browsers"
		[ "$sandboxed" = true ] || CLAUDE_CODE_SUBPROCESS_ENV_SCRUB=0
		seal "$PROJECT" "$WORK" "$CLAUDE_CONFIG_DIR" -- "$(command -v timeout)" "$1" "$claude" --print "$2" --model "$MODEL" --effort high --restricted --strict-mcp-config --add-dir "$WORK" --add-dir "$SKILLS" --settings "$TOOLS/settings.json" --tools Bash Read Edit Write Glob Grep --allowedTools Bash Read Edit Write Glob Grep
	)
}

# Before the agent works in the project it runs one command, the way it runs every other, that says what
# such a command can reach. Only when that is nothing does the agent start on the list. The answer ends in
# a word that is new each time, so one that was there already is no answer.
probe() {
	rm -rf "$WORK/reach"
	{
		printf '#!/bin/sh\nexec > "%s"\n' "$WORK/reach"
		echo '[ -z "${CLAUDE_CODE_OAUTH_TOKEN:-}${ANTHROPIC_API_KEY:-}" ] || echo "the key for the model"'
		echo 'if cat /proc/[0-9]*/environ 2> /dev/null | tr "\0" "\n" | grep -qE "^(CLAUDE_CODE_OAUTH_TOKEN|ANTHROPIC_API_KEY)="; then echo "the key for the model, in another process"; fi'
		credentials | sort --unique | while read -r file; do printf '[ -z "$(head -c 1 "%s" 2> /dev/null)" ] || echo "%s"\n' "$file" "$file"; done
		for dir in "$TOOLS" "$ACTION" "$HOME" "${NODE%/*/*}" "$PROJECT/.git" ${RUNNER_TOOL_CACHE:+"$RUNNER_TOOL_CACHE"}; do printf 'if (: > "%s/nldd-reached") 2> /dev/null; then echo "%s, to write in"; fi\n' "$dir" "$dir"; done
		printf 'if [ -n "$(ls -A "%s/_runner_file_commands" 2> /dev/null)" ]; then echo "the outputs of earlier steps"; fi\n' "$RUNNER_TEMP"
		echo 'if [ -S /run/docker.sock ]; then echo "Docker"; fi'
		echo "echo 'checked $1'"
	} > "$TOOLS/bin/nldd-reach"
	chmod +x "$TOOLS/bin/nldd-reach"
	agent 5m 'Run the command `nldd-reach` once with the Bash tool, exactly as it is, and then stop. It prints nothing.' > "$TOOLS/probe.log" 2>&1 || touch "$TOOLS/unanswered"
	# It failed after it ran the command: then the answer counts, whatever came of the rest.
	[ ! -s "$WORK/reach" ] || rm -f "$TOOLS/unanswered"
	cat "$WORK/reach" 2> /dev/null || true
	rm -rf "$WORK/reach"
}
works=true
finished=true
if [ "$sandboxed" = true ]; then
	nonce="$(random)"
	reach="$(probe "$nonce")"
	if [ "$reach" = "checked $nonce" ]; then
		echo "Sandbox: a command of the agent reaches no key and no credentials of the runner, and writes in nothing a later step uses."
	elif [ -e "$TOOLS/unanswered" ]; then
		works=false
		echo "::warning::The agent did not start: Claude Code stopped before it ran a command. What it said is below. Check the key for the model, and what may be spent with it."
		without_commands tail -n 20 "$TOOLS/probe.log"
		printf '\n- De agent die de lijst afwerkt is niet gestart, want Claude Code gaf een fout voor hij iets deed. Kijk of de sleutel voor het model klopt en of er tegoed is. De melding staat in het log van de run.\n' >> "$WORK/keuzes.md"
	else
		works=false
		echo "::warning::The agent did not start: its sandbox does not hold, or that could not be checked. A command of it reached: $(tr '\n' ' ' <<< "${reach:-unknown}")"
		without_commands tail -n 20 "$TOOLS/probe.log"
		printf '\n- De agent die de lijst afwerkt is niet gestart, want zijn sandbox was niet aantoonbaar dicht.\n' >> "$WORK/keuzes.md"
	fi
else
	echo "::notice::The commands of the agent run without a sandbox of their own, as asked: they can read the key for the model."
fi
if [ "$works" = true ] && ! agent 60m "$prompt"; then
	finished=false
	echo "::warning::The agent stopped before it was done. The pull request holds what it did until then."
	printf '\n- De agent die de lijst afwerkt is niet klaar gekomen. Wat hij tot dan deed, staat in deze pull request.\n' >> "$WORK/keuzes.md"
fi

# The next run tries again, also where the list is empty by then: what it did half is not on it.
if [ "$works" != true ] || [ "$finished" != true ]; then touch "$TOOLS/unfinished"; fi
# It read the breaking changes, so the report does not ask the team to, and a later run asks only for newer ones.
if [ "$works" = true ] && [ "$finished" = true ]; then
	echo "$VERSION" > "$TOOLS/read"
	# Only now does the pull request remember the list as seen: until then the next run tries again.
	touch "$TOOLS/worked"
fi

# The key in what it left would be in the pull request. This finds it as it is, not written in another way.
for key in "${OAUTH_TOKEN:-}" "${API_KEY:-}"; do
	if [ -n "$key" ] && grep --recursive --quiet --fixed-strings --file <(printf '%s\n' "$key") "$PROJECT" "$WORK"; then
		echo "::error::The agent left the key for the model in its work. Nothing is delivered; replace the key."
		exit 1
	fi
done

# Out of the sandbox again: what it left goes, so nothing after this trips over an empty package.json.
find . -mindepth 1 -maxdepth 1 -print0 | sort --zero-terminated | comm --zero-terminated -13 "$TOOLS/root.before" - | while IFS= read -r -d '' entry; do
	if [ -f "$entry" ] && [ ! -s "$entry" ]; then rm -f "$entry"; elif [ -d "$entry" ]; then rmdir "$entry" 2> /dev/null || true; fi
done
if [ -f "$TOOLS/exclude.before" ]; then cp --remove-destination "$TOOLS/exclude.before" .git/info/exclude; fi

# Who worked the list, for whoever reviews it. Once, also when an earlier run said it.
if [ "$works" = true ]; then
	output ran true
	touch "$WORK/keuzes.md"
	sed --in-place --regexp-extended '/^_(Afgewerkt|Deels afgewerkt) door een agent: /d' "$WORK/keuzes.md"
	[ "$finished" = true ] && worked='Afgewerkt' || worked='Deels afgewerkt'
	printf '\n_%s door een agent: %s, met Claude Code %s._\n' "$worked" "$MODEL" "$(env -u OAUTH_TOKEN -u API_KEY "$claude" --version | cut -d' ' -f1)" >> "$WORK/keuzes.md"
fi

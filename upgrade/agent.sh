#!/usr/bin/env bash
# Lets an agent work the list of what is left. report.sh reads the project again after it, so the
# report says what the linter still finds and not what the agent says it did.
# In: MODEL, OAUTH_TOKEN or API_KEY, SANDBOX.
#
# The agent may write in the project and in WORK, where it finds the report and leaves its
# choices, its findings and how the site builds. TOOLS, with what the later steps run and read, it
# cannot reach: it is not one of its directories, and its commands run in a sandbox that writes only
# in the project, WORK and the caches.
source "${BASH_SOURCE[0]%/*}/lib.sh"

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

# A command of the session itself says whether it can see the key: it runs as the agent's commands do.
printf '#!/bin/sh\nif [ -n "${CLAUDE_CODE_OAUTH_TOKEN:-}${ANTHROPIC_API_KEY:-}" ]; then echo yes; else echo no; fi > "%s"\n' "$TOOLS/sees-key" > "$TOOLS/sees-key.sh"
chmod +x "$TOOLS/sees-key.sh"
# In the sandbox a build may write to its caches in the home directory, and to nothing else outside the clone.
mkdir -p "$HOME/.npm" "$HOME/.cache"
jq --null-input --arg hook "$TOOLS/sees-key.sh" --arg home "$HOME" --arg work "$WORK" --argjson sandboxed "$sandboxed" --arg hidden "$(credentials | sort --unique)" '{
	hooks: { SessionStart: [{ hooks: [{ type: "command", command: $hook }] }] },
	sandbox: { enabled: $sandboxed, filesystem: { allowWrite: [($home + "/.npm"), ($home + "/.cache"), $work], denyRead: ($hidden | split("\n") | map(select(. != ""))) } }
}' > "$TOOLS/settings.json"

# The sandbox puts an empty, locked file in the project for each protected path that is not
# there, such as package.json, a lockfile or .bashrc, and adds them to .git/info/exclude.
# What stands in the project now is the project's; what is added and empty is the sandbox's.
cd "$PROJECT"
ls -A | sort > "$TOOLS/root.before"
cp .git/info/exclude "$TOOLS/exclude.before" 2> /dev/null || true

claude="$TOOLS/claude/node_modules/.bin/claude"
prompt="$(sed -e "s#{VERSION}#$VERSION#g" -e "s#{WORK}#$WORK#g" -e "s#{SKILLS}#$SKILLS#g" "$ACTION/prompt.md")"
# --restricted reads no settings of the user, the project or `local`: a repository could otherwise
# bring a hook of its own in .claude/, which runs as Claude Code itself, outside the sandbox and with
# the key in its environment. Only the settings of the action apply, and no MCP server of the project.
# Only this one process gets the key, and the PATH of the runner, for what the project's CI needs.
work_the_list() {
	if [ -n "${OAUTH_TOKEN:-}" ]; then export CLAUDE_CODE_OAUTH_TOKEN="$OAUTH_TOKEN"; else export ANTHROPIC_API_KEY="$API_KEY"; fi
	unset OAUTH_TOKEN API_KEY GITHUB_ENV GITHUB_PATH GITHUB_OUTPUT
	export CLAUDE_CODE_SUBPROCESS_ENV_SCRUB=1 PATH="$TOOLS/bin:$RUNNER_PATH"
	[ "$sandboxed" = true ] || CLAUDE_CODE_SUBPROCESS_ENV_SCRUB=0
	timeout 60m "$claude" --print "$prompt" --model "$MODEL" --restricted --strict-mcp-config --add-dir "$WORK" --add-dir "$SKILLS" --settings "$TOOLS/settings.json" --tools Bash Read Edit Write Glob Grep --allowedTools Bash Read Edit Write Glob Grep
}
if ! (work_the_list); then
	echo "::warning::The agent stopped before it was done. The pull request holds what it did until then."
	printf '\n- De agent die de lijst afwerkt is niet klaar gekomen. Wat hij tot dan deed, staat in deze pull request.\n' >> "$WORK/keuzes.md"
fi

# Out of the sandbox again: what it left goes, so nothing after this trips over an empty package.json.
ls -A | sort | comm -13 "$TOOLS/root.before" - | while read -r entry; do
	if [ -f "$entry" ] && [ ! -s "$entry" ]; then rm -f "$entry"; elif [ -d "$entry" ]; then rmdir "$entry" 2> /dev/null || true; fi
done
if [ -f "$TOOLS/exclude.before" ]; then cp --remove-destination "$TOOLS/exclude.before" .git/info/exclude; fi

case "$sandboxed $(cat "$TOOLS/sees-key" 2> /dev/null || true)" in
	false*) echo "::notice::The commands of the agent ran without a sandbox, as asked: they could read the key for the model, and write anywhere on the runner." ;;
	'true no') echo "Sandbox: the commands of the agent could not read the key for the model." ;;
	'true yes')
		echo "::error::A command of the agent could read the key for the model. No pull request is made; replace the key."
		exit 1
		;;
	*) echo "::warning::Whether a command of the agent could read the key for the model was not checked: the check did not run." ;;
esac

# Who worked the list, for whoever reviews it.
printf '\n_Afgewerkt door een agent: %s, met Claude Code %s._\n' "$MODEL" "$(env -u OAUTH_TOKEN -u API_KEY "$claude" --version | cut -d' ' -f1)" >> "$WORK/keuzes.md"

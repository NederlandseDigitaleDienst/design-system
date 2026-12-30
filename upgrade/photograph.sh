#!/usr/bin/env bash
# Starts an app that shows nothing without a backend twice, as it was and as it is, and photographs both.
# prepare.sh puts it on the PATH as `nldd-photograph`, with PLAYWRIGHT and SITE_FILE filled in, so the
# agent looks at the app the way compare.sh does for the pull request. SITE_FILE holds the command and the pages.
#
# nldd-photograph <before> <after> <directory for the pictures> [pages, in place of those in the file...]
#
# It runs code of the project and so runs confined: it takes nothing from lib.sh. Both start in one command,
# because in the sandbox of the agent one command does not reach what another started.
set -uo pipefail
# For this script only: the app has nothing to do with them.
export -n PLAYWRIGHT SITE_FILE NLDD_SITE NLDD_SERVE_TIMEOUT

SERVE="$(jq --raw-output '.serve // empty' "${SITE_FILE:-/dev/null}" 2> /dev/null)"
if [ -z "$SERVE" ]; then
	echo "Nothing says how the app starts: write {\"serve\": \"<command>\", \"pages\": [\"/\"]} in site.json. A static site needs no command: build it and give both to nldd compare."
	exit 1
fi
before="$(realpath "$1")" after="$(realpath "$2")" out="$(realpath --canonicalize-missing "$3")"
logs="$(mktemp -d)"
groups=()
# Whether nothing listens on this port of the machine.
is_free() { ! (: < "/dev/tcp/127.0.0.1/$1") 2> /dev/null; }
# The second is a hundred higher, which leaves both room for a database and a backend. Another place each time, below
# the ports a system gives out itself: two jobs on one machine share its network, and one would photograph the app of the other.
for _ in {1..20}; do
	first="${NLDD_SERVE_PORT:-$((10000 + RANDOM % 100 * 200))}"
	second=$((first + 100))
	if is_free "$first" && is_free "$second"; then break; fi
	first=''
done
if [ -z "$first" ]; then
	echo "Something already runs on the ports for the app${NLDD_SERVE_PORT:+: $NLDD_SERVE_PORT and $((NLDD_SERVE_PORT + 100))}."
	exit 1
fi
stop() {
	for group in "${groups[@]}"; do kill -TERM -- "-$group" 2> /dev/null; done
	for _ in {1..50}; do
		[ -n "$(jobs -pr)" ] || break
		sleep 0.2
	done
	for group in "${groups[@]}"; do kill -KILL -- "-$group" 2> /dev/null; done
	rm -rf "$logs"
}
trap stop EXIT
trap 'exit 1' INT TERM

# A process group each, so what the command starts stops along with it. A job of a script leads no group, so setsid
# makes one in place, without a process in between: the number in $! is that of the group.
start() {
	(cd "$1" && PORT="$2" exec setsid bash -c "$SERVE") > "$logs/$2" 2>&1 < /dev/null &
	groups+=("$!")
}
# The command itself, or what it left running in its group. Just after the start there is no group yet.
runs() { kill -0 "$1" 2> /dev/null || kill -0 -- "-$1" 2> /dev/null; }
start "$before" "$first"
start "$after" "$second"

# The agent gives this command ten minutes. It has to hear why an app does not start before those are over, and one
# that starts late still needs time for the pictures. compare.sh has longer.
deadline=$((SECONDS + ${NLDD_SERVE_TIMEOUT:-420}))
for index in 0 1; do
	port=$((first + index * 100))
	# An answer counts only while something of the app runs: otherwise it is that of another program on the port.
	until runs "${groups[index]}" && curl --silent --noproxy '*' --max-time 5 --output /dev/null "http://127.0.0.1:$port/"; do
		reason=''
		runs "${groups[index]}" || reason='stopped before it answered'
		[ "$SECONDS" -lt "$deadline" ] || reason='did not answer in time'
		if [ -n "$reason" ]; then
			version=before
			[ "$index" = 0 ] || version=after
			echo "The app as it was $version the upgrade $reason on port $port. The end of what it said:"
			tail -n 40 "$logs/$port"
			exit 1
		fi
		sleep 1
	done
done

mkdir -p "$out"
pages=("${@:4}")
[ "${#pages[@]}" -gt 0 ] || mapfile -t pages < <(jq --raw-output '.pages[]? | select(. != "")' "$SITE_FILE")
[ "${#pages[@]}" -gt 0 ] || pages=(/)
nldd compare "http://127.0.0.1:$first" "http://127.0.0.1:$second" "${pages[@]}" --out "$out" --report "$out/compare.md" --playwright "$PLAYWRIGHT"

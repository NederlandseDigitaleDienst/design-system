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

SERVE="$(jq --raw-output '.serve // empty' "${SITE_FILE:-/dev/null}" 2> /dev/null)"
if [ -z "$SERVE" ]; then
	echo "Nothing says how the app starts: write {\"serve\": \"<command>\", \"pages\": [\"/\"]} in site.json."
	exit 1
fi
before="$(realpath "$1")" after="$(realpath "$2")" out="$(realpath --canonicalize-missing "$3")"
logs="$(mktemp -d)"
groups=()
# The second is a hundred higher, which leaves both room for a database and a backend.
first="${NLDD_SERVE_PORT:-4100}"
for port in "$first" "$((first + 100))"; do
	! curl --silent --noproxy '*' --max-time 5 --output /dev/null "http://127.0.0.1:$port/" || { echo "Something already runs on port $port."; exit 1; }
done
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

# A process group each, so what the command starts stops along with it.
start() {
	(cd "$1" && PORT="$2" exec setsid bash -c "$SERVE") > "$logs/$2" 2>&1 < /dev/null &
	groups+=("$!")
}
start "$before" "$first"
start "$after" "$((first + 100))"

deadline=$((SECONDS + ${NLDD_SERVE_TIMEOUT:-600}))
for index in 0 1; do
	port=$((first + index * 100))
	until curl --silent --noproxy '*' --max-time 5 --output /dev/null "http://127.0.0.1:$port/"; do
		reason=''
		kill -0 "${groups[index]}" 2> /dev/null || reason='stopped before it answered'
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
nldd compare "http://127.0.0.1:$first" "http://127.0.0.1:$((first + 100))" "${pages[@]}" --out "$out" --report "$out/compare.md" --playwright "$PLAYWRIGHT"

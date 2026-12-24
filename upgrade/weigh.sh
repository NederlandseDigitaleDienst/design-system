#!/usr/bin/env bash
# What the agents found the design system cannot do, and what it means for this pull request: a
# finding that blocks holds it back, as a draft, until the issue for it is closed as done in a release
# the project goes to. findings.mjs says how.
# In: FINDINGS (fleet or link), GH_TOKEN. Out: blocked.
source "${BASH_SOURCE[0]%/*}/lib.sh"

"$NODE" "$ACTION/findings.mjs" weigh "$TOOLS" "$FINDINGS" "$RELEASED"
output blocked "$(jq 'any(.pending[]; .blocking and (.carried | not))' "$TOOLS/findings.json")"

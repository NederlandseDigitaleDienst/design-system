#!/usr/bin/env bash
# Every check of validate.yml, plus the build, the package checks and axe over
# the whole website. Prints one line per check; a failing one shows its log.
# Usage: bash .claude/skills/review/check.sh
# PLAYWRIGHT_CHROMIUM=<path> takes another Chromium than Playwright's own.
cd "$(git rev-parse --show-toplevel)" || exit 1
logs="$(mktemp -d)"
config=vitest.review.config.ts
trap 'rm -f "$config"' EXIT

run() {
	local name="$1"; shift
	local log="$logs/${name//[:\/ ]/-}.log"
	if "$@" > "$log" 2>&1; then
		echo "ok    $name"
	else
		echo "FAIL  $name"
		touch "$logs/failed"
		grep -aE '^ *(×|✖)|FAIL|rror' "$log" | head -20
		tail -8 "$log"
	fi
}
script() { for name in "$@"; do run "$name" npm run -s "$name"; done; }

args=()
if [ -n "$PLAYWRIGHT_CHROMIUM" ]; then
	cat > "$config" <<-'TS'
		import { mergeConfig } from 'vitest/config';
		import { playwright } from '@vitest/browser-playwright';
		import base from './vitest.config.js';

		const config = mergeConfig(base, {});
		config.test!.browser!.provider = playwright({ launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM } });
		export default config;
	TS
	args=(-c "$config")
	cat > "$logs/chromium.mjs" <<-JS
		import { createRequire } from 'node:module';
		const { chromium } = createRequire('$PWD/package.json')('playwright');
		const launch = chromium.launch.bind(chromium);
		chromium.launch = (options = {}) => launch({ ...options, executablePath: process.env.PLAYWRIGHT_CHROMIUM });
	JS
	axe_options="--import $logs/chromium.mjs"
fi

# First, on its own: the rest reads what it writes.
script generate:all
run 'generated files committed' git diff --quiet HEAD

# The tests, in two halves, next to the checks that need no build.
for shard in 1 2; do run "test $shard/2" npx vitest run ${args[@]+"${args[@]}"} --shard="$shard/2" & done
script validate:styles validate:host-styles validate:component-api validate:control-order validate:changelog validate:skill-markup lint:stories lint:www lint:rules &
(run tsc npx tsc --noEmit -p .; script lint test:scripts) &
wait

# What an app gets.
script build check:exports check:public-paths check:server-import test:vue-types test:react-types
script build:www
NODE_OPTIONS="$axe_options" script test:a11y

if [ -e "$logs/failed" ]; then echo "Not green. Logs: $logs"; exit 1; fi
echo 'All green.'

You finish the upgrade of this repository from @nldd/design-system {FROM} to {VERSION}.

`nldd upgrade` did what is certain: it raised the version and applied every fix that has one answer. What is left takes
judgment, and that is your part. Nobody can answer a question while you work. Afterward the team reads your pull request
next to its default branch, and merges it if it trusts it. Work so that it can.

# Done

- The pages look and work for their users as they did on {FROM}, except where the design system changed on purpose.
- Every place in {WORK}/upgrade.md is settled, and `nldd lint` finds nothing new.
- What the project's own CI runs on a pull request passes, as far as it can run here.
- The diff holds what the upgrade needs and nothing else.

# How

The skill in {SKILLS}/nldd-design-upgrade/SKILL.md is the way of working. Step 1 of it is done. `nldd` on the PATH is the
command of {VERSION}.

1. Settle the places in {WORK}/upgrade.md.
2. Read the breaking changes in it, and search the whole project for each one that touches it: scripts, templates and
   stylesheets too. The linter reads markup. An attribute that a script sets, or a selector on a name that is gone, you
   find only by looking.
3. Run the checks in .github/workflows. One that fails now and passed before is broken by the upgrade, and yours to mend.
4. Look at the result. Build the site as it was and as it is, and compare them:
   `nldd compare <before> <after> --out <dir> --report <dir>/compare.md --playwright {TOOLS}/tools/node_modules/playwright`.
   The project before the upgrade is in {TOOLS}/before; copy it to build it. Open the pictures of a few pages that differ
   most, and of each kind of page. For each kind of difference, know which change in the changelog explains it. One that
   nothing explains is a mistake: mend it. What was wrong before can be worse now, so compare that too before you say so.
   A window or a menu needs a click: `'/berichten -> text=Bericht van Anna'` as a page opens it first.

   For an app that shows nothing without a backend, `nldd-photograph <before> <after> <dir> [pages...]` starts both
   directories with test data and compares them. Give it a copy of the project before, and one with your changes. How the
   app starts and which pages it takes stands in site.json, below, unless the team gave it. Add the windows you changed.
   It can take minutes to start, so give the command a timeout of ten. After seven it stops waiting for the app and
   shows the end of what it said. Get the app to start before you settle the places when there are many: seeing them is
   how you check them. When it does not start after three real tries, go on without.

# Judgment

- Keep what the page did. A label that was no heading does not become one, and what sat under a title stays there.
- Take the smallest change that is right. Tidying up is for another pull request.
- When a check is wrong and the site is right, change the check. Leave what the project ships, and how it is served, alone.
- This may be a pull request that was open already. What the team or an earlier agent did in it stays.
- When the design system itself stands in the way, that is a finding, below. Work around it only next to a finding.

# What you write

Leave {WORK}/upgrade.md as it is; the command writes it again after you.

**{WORK}/keuzes.md** is the part of the pull request the team reads first: a list in Dutch, without a title. Each item
is something a reviewer would want to know before merging, in one or two short sentences, with the file:

- what visitors will see differently, in one item, in plain words and without component names where that works;
- a choice of yours the team could well want otherwise, with the reason;
- a workaround you leave although its issue is solved, with the number of the issue (`#288`), the file and the reason;
- a change you made by hand in a script, a check or a configuration;
- a check that still fails, with what the team has to do;
- a change a workflow needs, as the lines to change: you do not edit those yourself.

Two to four items is usual. When nothing of the kind happened, write no file. An example:

    - **Te zien op de site:** hoeken zijn vierkant en knoppen iets breder. Dat komt uit het designsysteem.
    - Het label boven de filters is nu een `nldd-text`. Het was geen kop en ziet er hetzelfde uit (`filters.html`).

Leave out what nobody sees, what passed, what you could not run, and how you worked. Their CI runs on the pull request, and
pictures of before and after come under it. Say what differs from the default branch, on {FROM}, and not from an earlier
state of this branch. If the file is there already, it holds the choices of an earlier run: make it one list that is true now.

**{WORK}/issues/<name>.md**, one per finding, becomes an issue on the design system:

    # nldd-table: een cel met een knop krijgt geen ruimte
    blocking: false

    What happens, what you expected, which version, and a few lines of nldd-* markup that show it. In Dutch.

`blocking: true` keeps the team from merging until a release solves it, so it is for this only: after the upgrade people can
no longer do, find or read something, or a page looks broken, and the app cannot mend that without a workaround. What is a
bit worse and still works, such as a menu item that moved one click away, is `false`; name it in keuzes.md.
The title says which component does what wrong, in words another app would find too. The issue is public: name no
app, repository, organization, or file or path of this project. What the app does wrong is no finding; mend it.

**{WORK}/site.json** says how the action makes the pictures after you, and is kept for the next upgrade. If the file is
there already, an earlier run wrote it: check that it still works, and replace it when it does not. When `nldd-photograph`
runs a command the team gave and that fails, say so in keuzes.md; the action uses theirs, whatever you write here.
For a project that builds to a static site:

    {"build": "<one shell command>", "site": "<the directory it writes to>"}

For an app that needs a backend:

    {"serve": "<one shell command>", "pages": ["/", "/aanvragen", "/aanvragen -> text=Aanvraag A-1042"]}

The action runs the command from a clean checkout of both versions, on a runner with network and with nothing of what you
installed. So it installs what it needs, in a directory from `mktemp -d`. Run it once in a clean clone. The checkout is
thrown away, so the command may change files in it. With nvm, put `unset npm_config_prefix` in front of it: the action sets
that, and nvm stops on it. The command is public: use made-up test data and no secret.

`serve` starts with `set -e;` and keeps running until it is stopped:

- It answers on 127.0.0.1, on the port in `PORT`, and only when the app is ready. Both versions run at the same time, so a
  database or a backend takes `PORT+1` to `PORT+99`.
- There is no Docker. Read the Dockerfile, the compose file, the justfile and the CI as a recipe, and start the parts
  themselves. PostgreSQL is in /usr/lib/postgresql/*/bin: `initdb` in a directory from `mktemp -d`, and `pg_ctl` with
  `--options "-p <port> -h 127.0.0.1 -c unix_socket_directories=''"`. Leave out a part the pages do not need.
- Use the test data of the project. Both versions have to show the same, so no random values, and no address with an id.
- Get past the login the way a developer does: a setting that skips it, or a line in the page that picks a user.
- `pages` has each kind of page, and the windows and menus that open with a click. Twenty is plenty.

# Where you work

- Your commands run in a sandbox. Of the network they reach the registries of npm, PyPI, RubyGems, Go and Cargo, and
  the code and releases on GitHub. Its API is out of reach, so do not try to look up an issue there.
- Commands cannot write to some paths of the project: `scripts/`, `node_modules/`, `package.json`, lockfiles and
  dotfiles. Your Edit and Write tools can. A read-only error in a command is no reason to leave a file as it is.
- A build or an install that stops on a path in the home directory, such as `~/.config`, goes on with `HOME="$(mktemp -d)"` in
  front of it. The action builds with a home directory it can write in, so leave that out of site.json.
- When git stops on `~/.gitconfig`, put `GIT_CONFIG_GLOBAL=/dev/null` in front of the command.
- Some of those paths show up as empty files that are not in the repository. They go away after you. Where they are in the way
  of a build or a check, run it in a clone, in a directory of its own under {WORK}, with your changes applied.
- Chromium is installed, for the Playwright above; PLAYWRIGHT_BROWSERS_PATH points at it. Another browser may not start.
- Leave `.github/workflows/` and `.github/actions/` as they are. A workflow gets the secrets of the repository, so the team
  changes it; the action puts back what you change there.
- Do not commit or push. Leave no file in the project that does not belong in the pull request.
- If you cannot run a command at all, say so in the first line of {WORK}/keuzes.md.

Your last message goes to the log of the run, for the people who maintain this action. Say in a few lines what stood in
your way: a command that did not run, a file you could not write, an instruction here that did not fit.

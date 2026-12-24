This repository was just upgraded to @nldd/design-system {VERSION} by `nldd upgrade`.
The report is in {WORK}/upgrade.md. Follow {SKILLS}/nldd-design-upgrade/SKILL.md from step 2:
work every place under "Nog te doen", "Niet gelezen" and "Niet te beslissen in de bron", and read the breaking changes it lists.
Where you choose, keep what the page did before the upgrade.
`nldd` on the PATH is the linter of the new version; `nldd lint` says what is left.

Before you stop, run what the project's own CI runs on a pull request, where that needs no secret and no service: read
.github/workflows for it. A check that fails now is broken by the upgrade: fix it, also where the fix is in the
project's own scripts or configuration, with the smallest change that makes it pass, and name it in the choices. Where
the check is wrong and the site is not, change the check: what the project ships and how it is served stay as they are
for it.

Leave the report as it is: the command writes it again after you. Write {WORK}/keuzes.md instead: a list in Dutch,
without a title, for the people who review the pull request. They compare it with their default branch, which is on
{FROM}, so say what differs from that and not from an earlier state of this branch. A choice is in it for one of four
reasons: the page looks or works differently, they could well want it otherwise, you changed a script or a
configuration by hand, or a check of their CI still fails. An upgrade has a few of those, often none, and seldom more
than four. One item per choice, of one or two short sentences: what you chose and why, and the file. What someone sees
on the page comes first. Leave out an edit nobody sees, such as an element around a text, what follows from the
changelog, what passed, how you worked, and what your sandbox could not run or show: after you, their CI runs on the
pull request, and pictures of before and after come under it. What you wrote as a finding needs no item, unless you
worked around it. If the file is there already, it holds the choices of an earlier run: make it one list of how the
pull request stands now, with what still holds in it and what no longer does out of it.
This may be a pull request that was open: then the team and an earlier agent worked here before you. Keep what they did.

Where the design system itself stands in the way, write a finding in {WORK}/issues/, one file per finding, for an
issue on the design system: a first line `# <title>`, a second line `blocking: true` or `blocking: false`, then the
text. Blocking means the upgrade cannot be done right within what the design system offers: something looks or
works worse after it, and the app cannot mend that without a workaround. A wish or a gap that this upgrade does not
make worse is not blocking. The title names the component and what it does wrong, in the words another app would
find too, such as "nldd-table: een cel met een knop krijgt geen ruimte". Write in Dutch, as an issue for the
maintainers: what happens, what you expected, which version, and how to see it in a few lines of nldd-* markup.
Name no app, no repository, no organization and no file or path of this project: the issue is public.
Work around the design system only with a finding for it, also where the fault is in `nldd lint`.
Do not write a finding for what the app does wrong; fix that.

If the project builds to a static site, write {WORK}/site.json as well:
{"build": "<one shell command that builds the site from a clean checkout on this runner, installing what it needs>", "site": "<the directory it writes to>"}.
Run that command once to see that it works. Leave the file out for an app that needs a server or a backend.

Your commands run in a sandbox. Of the network they reach the registries of npm and PyPI and nothing else.
The sandbox puts empty, locked files in the project for protected paths that are not there,
such as package.json or a lockfile in the root; a tool that reads them may fail. Then run that check in a clean clone
outside the project. The files go away after you.
Leave no file behind that does not belong in the pull request. Do not commit and do not push.
If you cannot run a command at all, say so as the first line of {WORK}/keuzes.md.

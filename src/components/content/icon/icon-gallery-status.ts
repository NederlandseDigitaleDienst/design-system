// Icons added or redrawn in the most recent icon batch. The IconGallery story
// renders a "New" or "Updated" tag on these tiles, so consumers browsing the
// gallery spot what changed without reading the changelog.
//
// Both sets are derived from git history rather than kept by hand, and they are
// recomputed (not extended) with every batch, from a date you pick: the day of
// the oldest batch that should still read as new. Everything still uncommitted
// counts as new too, being by definition the batch you are adding right now.
//
// Three to four weeks back is the measure, not a number of batches. How much
// arrives in those weeks varies, and a busy fortnight that fills the gallery
// with "new" is the honest answer: that much of it is new. Shortening the
// window because a batch was large takes the label away from icons that are
// days old, which is what the label is for. A date rather than a rolling window
// so the sets only move when someone recomputes them.
//
//   git log --since=2026-11-11T00:00 --reverse --find-renames --name-status --format= \
//     -- src/components/content/icon/icons
//
// A commit that rewrites every file without changing a drawing would make the
// whole gallery read as updated, so skip it while it falls inside the window:
// `--invert-grep --grep='^<title of the merge>'`. Two did so far: the move from
// the 24 and 32 grids to 96 (#352) and the rounding to one decimal (#358). A
// squash merge hides the title of the commit inside it, so grep for the title
// of the merge. While such a commit is still uncommitted, leave it out of the
// "uncommitted counts as new" rule above.
//
// A filtered merge can still add an icon of its own: #358 brought
// arrow-up-circle along with the rounding. Check each filtered merge with
// `git show --name-status` and count what it added (A) as new.
//
// Read those events oldest first and chain renames forward to today's filename.
// An icon born inside the window is new, under whatever name it ended up with;
// an icon that was only changed or renamed inside the window is updated; a name
// that no longer exists drops out of both sets. New wins when both apply.
//
// Do not use `git log --follow` for this: on files this small its rename
// detection links unrelated icons (it reads pause-filled as a descendant of
// caret-down), which quietly moves new icons into the updated set.

export const NEW_ICONS = new Set([
	'app-window',
	'arrow-turn-up-left',
	'arrow-turn-up-right',
	'bird',
	'bird-light',
	'business-suitcase-light',
	'component',
	'cookie',
	'file-csv',
	'foundation-light',
	'languages',
	'laptop',
	'laptop-mobile',
	'lightbulb-circle',
	'lightbulb-circle-filled',
	'microphone-filled',
	'mobile',
	'phone-horn',
	'seal',
	'seal-filled',
	'wi-fi',
]);

export const UPDATED_ICONS = new Set([
	'business-suitcase',
	'calendar-event',
	'color-chart',
	'desk-with-screen',
	'lightbulb',
	'radar',
	'screwdriver-wrench',
	'seal-check-mark',
	'seal-star',
	'slider-horizontal-3',
	'wrench',
]);

<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Kopie van de root CHANGELOG.md (onderhouden door semantic-release).
  Hergenereren: npm run generate:skill-docs
-->

# Changelog

All notable changes to the NLDD Designsysteem are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Versions are bumped automatically by semantic-release on merge to main —
the type of conventional-commit determines the release. Conventional types
`chore`, `docs`, `ci`, `style`, `test`, `build` are intentionally omitted
here; consult the commit history if you need that level of detail.

## [0.38.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.38.0...v0.38.1) (2027-01-01)

### Fixed

- **`nldd upgrade` updates the lockfile of a project on pnpm, bun or Yarn 2 and up where that package manager is not installed.** A runner of GitHub has only npm and Yarn 1, so `pnpm-lock.yaml` stayed behind and every check of the pull request that installs the project failed. The command now gets the package manager from npm, at the version in `packageManager` or `devEngines` or else one that fits the lockfile, and leaves nothing behind on the machine. A range there that allows pnpm 11 or newer, such as `>=10`, gets the newest pnpm, which no longer reads settings in `package.json` and `.npmrc`: name the exact version of pnpm 10 you use in `packageManager` to keep them.
- **The agent of the upgrade action works on a lockfile that stayed behind.** In a pull request that was already open it did not start for one.
- **The upgrade action shows no difference that only comes from another commit.** A page with the output of `git describe`, or the date git has for a page, differed in every upgrade. Both versions now build on the commit from before the upgrade, the second one with the files of the upgrade. The commit and the dates the site reads from git are then the same on both sides.
- **The upgrade action knows the issue of a finding that an earlier round of the fleet filed.** It could not read the issues of the design system, so such an issue got the same comment in every round, also once it was closed, and a finding that holds a pull request back never counted as solved.

## [0.38.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.37.0...v0.38.0) (2026-12-31)

### Highlights

- **New: `nldd-search`, search in an overlay.** A window on a wide screen, and on a phone a bottom sheet that is built to open together with the on-screen keyboard. The app does the searching and puts the results in as list rows. See Added.
- **`nldd-list type="listbox"` no longer has a search field of its own.** It holds the results in an `nldd-search`. See Breaking.
- **6 accessibility improvements.** The label of `nldd-split-button` and the tabs of `nldd-tab-bar` stay in reach with larger text, `focus()` works on an `nldd-card`, `nldd-sheet` never slides in with reduced motion, an `nldd-avatar` is round in forced colors, and an `nldd-badge` dot can differ in more than color. See Added, Changed and Fixed.
- **9 issues closed:** [#627](https://github.com/NederlandseDigitaleDienst/design-system/issues/627), [#628](https://github.com/NederlandseDigitaleDienst/design-system/issues/628), [#629](https://github.com/NederlandseDigitaleDienst/design-system/issues/629), [#630](https://github.com/NederlandseDigitaleDienst/design-system/issues/630), [#631](https://github.com/NederlandseDigitaleDienst/design-system/issues/631), [#632](https://github.com/NederlandseDigitaleDienst/design-system/issues/632), [#633](https://github.com/NederlandseDigitaleDienst/design-system/issues/633), [#637](https://github.com/NederlandseDigitaleDienst/design-system/issues/637) and [#638](https://github.com/NederlandseDigitaleDienst/design-system/issues/638).

### Breaking

- **`nldd-list type="listbox"` has no search field and no keyboard of its own.** Put it in an `nldd-search`, which has the field, the arrow keys and Enter. The attribute `height`, the slot `search-bar-end` and the `input` event of the list are gone: the overlay scrolls, filters go in its `filters` slot, and `input` comes from `nldd-search`. The translation keys `components.list.search-placeholder-label` and `components.list.clear-search-action` are gone too. `nldd lint` reports each list outside an `nldd-search` as `list-listbox-needs-search`.

### Added

- **`nldd-avatar` has a `badge` slot**, for the state of a person, such as online ([#633](https://github.com/NederlandseDigitaleDienst/design-system/issues/633)). The badge stands at the bottom right, never outside the width and height of the shape, and is part of the name: a screen reader and the tooltip say "Noor Bakker, Online". On a `decorative` avatar only the badge is heard. In `nldd-avatar-group` the list behind the "+N" button says it too.
- **`nldd-badge outline` shows a dot as an open ring**, for the counterpart of a filled one. Offline beside online then differs in more than color.
- **`nldd-search`** searches in an overlay. Put the button or `nldd-search-field` that opens it in the `trigger` slot. A field there opens it on a click or as soon as someone types, and what was typed goes along. Put the results in one or more `<nldd-list type="listbox">`: the arrow keys go through all of them, and Enter follows the active one. That is the first one once someone types, and none while the field is empty. Opened with a tap, no result is active: Enter puts the on-screen keyboard away, and a tap opens a result. `filters` holds controls under the field, `suggestions` what shows before someone types, and `empty` what shows when nothing matches. Recent searches or pages go in `suggestions` as a plain `nldd-list`, which Tab reaches; the app keeps them itself. `placement="top"` puts the window over the bar the field is in.
- **`nldd-search-field` can show suggestions while someone types.** Put an `nldd-menu` with the items that fit in the `suggestions` slot. The field opens it, handles the arrow keys, Enter and Escape, and tells a screen reader about them. Enter searches for the typed text until an arrow key picks a suggestion. A choice fires `select` on the item and leaves the value alone, so it can add a filter.
- **`no-light-dismiss` on `nldd-sheet`** keeps the sheet open on a click beside it, as on `nldd-window` ([#629](https://github.com/NederlandseDigitaleDienst/design-system/issues/629)). Use it for a form with filled-in fields. Escape and the dismiss button still close it.

### Changed

- **An `nldd-badge` dot is filled in forced colors**, where it was always open. An open ring is now what `outline` shows.
- **`mdMin` and `mdMax` in `queryBreakpoints` are now `40.01rem` and `62.99rem`**, shorter to write than `40.0625rem` and `62.9375rem`. At the default font size they switch at the same whole pixels, 641 and 1007, and a width between two whole pixels falls between two breakpoints less often.
- **`nldd-segmented-control`, `nldd-stepper`, `nldd-swatch-picker` and `nldd-file-field` fire `input` right before `change`**, with the same detail, as a native control does. Code that listens to one of them keeps working. An app that handles both the same way now does its work twice for one choice, so keep one of them.
- **`nldd-button size="inherit"` with a surface keeps the weight of a button**, instead of taking that of the text around it. In regular text it looked thinner than every other button. With a transparent `appearance` it still reads as the text it stands in, weight included.
- **The highlight of an `nldd-message` you point at is softer.** It is one step in the color scale from the surface the message stands on.
- **`nldd-combo-box` opens its options in a sheet on a small screen.** A tap on the field opens it, with the name of the field, a search field and the options, so the on-screen keyboard no longer covers them. With `allow-custom` the typed text is the first choice. Markup, value and events stay the same. A browser test that types in the field on a narrow viewport now types in the sheet, where the focus is.
- **`nldd-token-field` opens its options in a sheet on a small screen**, as `nldd-combo-box` does. The chosen options are in it with a check mark: a tap adds an option or takes it away at once, and the sheet stays open until "Klaar". With `allow-custom` the typed text is the first choice, and a comma adds it too. Text that was not added goes when the sheet closes. A field without a menu stays as it was. `input` says what is typed in the sheet, and comes with an empty value after a choice that ended a search.
- **`nldd-combo-box` and `nldd-token-field` highlight no option after opening with a tap, by finger or pen.** The highlight looked like a choice already made. In `nldd-combo-box` the current choice has a check mark, and a tap picks an option. In the sheet, Enter only puts the on-screen keyboard away. With a mouse, or from the first arrow key, an option is highlighted and Enter picks it, as before.
- **`nldd-sheet` and `nldd-modal-dialog` hold the focus until they have come in, on a touch device.** An `autofocus` field in a sheet that slides in pushed the page out of view on iOS.
- **A code that the browser or the phone fills in shows in the autofill color in `nldd-one-time-code-field`**, as in the other fields, until it changes.
- **The arrow to the latest message in `nldd-message-list` has no tooltip.** It keeps its name for a screen reader.

### Fixed

- **`nldd-search-field`, `nldd-combo-box` and `nldd-token-field` leave the keys of an unfinished composition alone.** With an input method, as for Chinese, the Enter that accepts a word no longer searches or picks an option.
- **`nldd-token-field no-filter` keeps its input when a search brings no options.** The input went away with the last option, so nobody could search for something else. An option that stands for another value after a search shows again too.
- **`nldd-combo-box` and `nldd-token-field` open again after their `nldd-menu` was replaced, or taken out for a moment, while it was open.** An app that leaves the menu out while it has no options does that.
- **`nldd-validation-list` checks again after a choice, not only while someone types** ([#637](https://github.com/NederlandseDigitaleDienst/design-system/issues/637)). A `required` item under an `nldd-combo-box` kept the form from being submitted after an option was chosen. The same item under an `nldd-token-field`, an `nldd-file-field` or an `nldd-segmented-control type="checkbox"` now sees their values too.
- **`nldd-token-field` puts the button for its options under the validation icon when it has more than one row.** It stood loose in the row, with an empty strip beside it. On one row it stays beside the icon.
- **`nldd-avatar` is round in forced colors.** The border it gets there came on top of its height, which made it an oval.
- **The label of `nldd-split-button` wraps when the button does not fit**, as on `nldd-button` ([#638](https://github.com/NederlandseDigitaleDienst/design-system/issues/638)). It stayed on one line, so on a narrow screen with larger text the page scrolled sideways.
- **An open `nldd-sheet`, `nldd-window` or `nldd-modal-dialog` stays modal when an app moves it in the DOM.** It stayed in view, but the page behind it could be used again.
- **`nldd-sheet` does not slide in with reduced motion, also with `placement="left"` or `"bottom"`.** On a wide screen those two still did.
- **`nldd-sheet` with `height="fit-content"` is as high as the `nldd-page` or `nldd-container` in it** ([#628](https://github.com/NederlandseDigitaleDienst/design-system/issues/628)). It was 0px high.
- **`nldd-tab-bar` measures again when the text gets larger**, so tabs that no longer fit go to "Meer tabs" instead of being cut off ([#630](https://github.com/NederlandseDigitaleDienst/design-system/issues/630)).
- **A long title in `nldd-top-title-bar` starts after the back button**, instead of sliding over it ([#627](https://github.com/NederlandseDigitaleDienst/design-system/issues/627)).
- **`focus()` on an `nldd-card` with `button` or `href` works** ([#631](https://github.com/NederlandseDigitaleDienst/design-system/issues/631)).
- **An `nldd-list-item-segment` keeps the width of what is in it**, so a tag next to a long text stays inside the row ([#632](https://github.com/NederlandseDigitaleDienst/design-system/issues/632)). A long text goes in the segment with `width="full"`, which still shrinks.
- **A heading in `nldd-title` that an app focuses to announce a new page shows no ring.** With `tabindex="-1"` it could get the ring of the browser, which no style of the app could remove.
- **A highlighted row in `nldd-list type="listbox"` stays in the highlight color on hover and press**, one step further each time. It turned gray.
- **A whole code from the phone replaces what was already in `nldd-one-time-code-field`**, instead of filling the boxes from the caret on.
- **The title in `nldd-toolbar` no longer ends in an ellipsis while there is room.** When an item came in beside it, such as a back button on a wider screen, the title could stay a fraction of a pixel too narrow.

## [0.37.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.36.4...v0.37.0) (2026-12-30)

### Highlights

- **A better `nldd-just-in-time-education`.** The tip stays until the app closes it, unless you add a dismiss button or `light-dismiss`. Its text is upright and leans toward the middle of the screen, with a new arrow. It also no longer scrolls the page when it opens, and stays in view in a dialog. See Breaking, Added, Changed and Fixed.
- **The open list of `nldd-dropdown` is in the colors of the theme.** It looks like `nldd-menu`, and it is still a native `<select>`. Touch keeps the picker of the device. See Changed.
- **The colors of the themes fit better.** What you select in `lichtblauw`, `roze` and `mintgroen` is in the theme color in light mode too, and the gray of most themes has a tint chosen for that theme. See Changed.

### Breaking

- **`dismissable` on `nldd-just-in-time-education` is now `dismissible`, and a click or key press elsewhere no longer closes the tip.** `dismissible` is the name `nldd-banner` has for its dismiss button. The button, Escape in the tip and using the control still close it. Add `light-dismiss` where a click elsewhere should close it too. Code that opens the tip again after `ignored` can go. `nldd lint` reports each place as `just-in-time-education-dismissable-renamed`. `--fix` leaves it to you, because only you know whether a click elsewhere should close the tip. A tip without the attribute works as before.

### Added

- **`light-dismiss` on `nldd-just-in-time-education`** closes the tip on one click or tap elsewhere, or on Escape. Use it for a tip that covers content. It works with and without `dismissible`.
- **A click or tap on the title in `nldd-top-title-bar` scrolls the page back to the top.** It works in a bar with `collapse-anchor`, once the title shows there. The keyboard has Home for this. The page scrolls at once for someone who asks for less motion.

### Changed

- **The open list of `nldd-dropdown` looks like `nldd-menu`, in the colors of the theme.** The browser drew it in the colors of the system, such as the blue of macOS. This goes for a mouse or trackpad, in a browser that lets a page style the list. Touch keeps the picker of the device. It is still a native `<select>`, so your markup stays the same. A narrow `nldd-pagination` has the same list.
- **`nldd-toggle-button`, `nldd-segmented-control`, `nldd-tab-bar`, `nldd-checkbox`, `nldd-radio-button` and `nldd-date-picker` fade between colors on hover,** as `nldd-button` does. They change at once for someone who asks for less motion.
- **The text of `nldd-just-in-time-education` leans toward the middle of the screen** when it is above or below its control. For a control in a corner the text was in that corner too, where few people look. A longer `arrow-length` moves it further. On a narrow screen it barely leans.
- **The text of `nldd-just-in-time-education` is upright.** It was italic, so a page with a tip loaded the italic font for two lines. Its lines are also about as long as each other, so no word stands alone on the last one.
- **The arrow of `nldd-just-in-time-education` has the head of the arrow icon.** It was a solid triangle.
- **The characters in the keycaps of `nldd-keyboard-shortcut` are larger.** The keycap itself stays the same size.
- **The keycaps in `nldd-button` are larger.** They are as large again as `size="inherit"` makes them in text of that size.
- **The gray of most themes has a different tint.** In `groen`, `donkergroen`, `mintgroen`, `roze`, `violet` and `paars` it has less of the theme color, which showed most in dark mode. In the themes from `robijnrood` to `mosgroen` it now has a light tint, where it had none. The blue themes stay the same, and so does every contrast.
- **In the themes `lichtblauw`, `roze` and `mintgroen` what you select is in the theme color in light mode.** It was gray. This goes for a checkbox, radio button, switch and slider, for the border and tint of `nldd-toggle-button`, `nldd-segmented-control`, `nldd-date-picker`, `nldd-time-picker` and `nldd-swatch-picker`, and for the highlighted row of a menu or list and the focus ring. In `mintgroen` that row and the focus ring already were. The current tab and the current page in `nldd-pagination` stay gray.

### Fixed

- **The page stays where it is when an `nldd-just-in-time-education` with a dismiss button opens.** In Chromium and Firefox it scrolled to the top, so the control and the callout were out of view. A workaround that scrolls back can go.
- **`placement="auto"` on `nldd-just-in-time-education` picks a side that is in view in a modal dialog or a fixed bar.** It weighed the room on the page behind it, so the callout could end up below the edge of the screen.
- **An open `nldd-just-in-time-education` stays open when it moves in the DOM.** The tip disappeared while `active` was still set, for example when a framework put it in another place.
- **`nldd-combo-box` opens on the option you chose.** It opened on the first one, so in a long list you had to look for your choice again, and Enter picked the first option. Once you type, it still starts on the best match.
- **A pointer at rest no longer takes over the highlight in `nldd-menu`, `nldd-combo-box` and `nldd-token-field`.** When the list opened, scrolled or was filtered under a pointer that lay still, the highlight could jump to the option under it, and Enter picked that one. The pointer now counts once it moves.
- **`nldd lint` reports a section right in an `nldd-shell` in a component file too (`section-goes-in-page`).** In JSX or a Vue component it said nothing, because an `nldd-page` could be in another file. Around an `nldd-shell` it cannot. It also reports a section one element deeper, such as in an `nldd-navigation-split-view` without an `nldd-page`. ([#623](https://github.com/NederlandseDigitaleDienst/design-system/issues/623))

## [0.36.4](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.36.3...v0.36.4) (2026-12-30)

### Fixed

- **`nldd compare` marks nothing behind a window.** The page behind an open window or menu got frames that ran across it. What lies behind a modal dialog or a popover in both versions is now left out, and a frame stops where the window starts. A window an app builds itself, without `<dialog>` or `popover`, is not recognized.
- **`nldd compare` no longer loses a frame to a change elsewhere on the page.** An element that changed got no frame when a more deeply nested element further down the page, outside it, changed as well. A block of changed pixels now gets only a border, so you see the colors under it.
- **The upgrade action knows how the issues behind your workarounds stand.** It asked GitHub without a token, which answers 60 questions an hour for each address, and a runner shares its address. When there was no answer, the lines about solved workarounds were missing. The action now asks with its token, and `nldd upgrade` takes the answers with `--issues <file>`. An issue without an answer is named, so you can look yourself.
- **The upgrade action builds a site that reads `SITE`.** The variable the action keeps its directory in reached the build, and Astro takes that name for the address of the site: `Invalid URL`, and no pictures. The variables of the action stay out of the project now.
- **`nldd compare` waits until every image is drawn.** A photo that had loaded could still be a gap in the picture, because the browser decodes it later.
- **`nldd compare` looks twice at a page with a few differences.** Chromium does not always draw a page the same: in a real app the W of an avatar came out part of a pixel further, and that avatar was marked. What is not there on a second look is left out now.
- **The report of `nldd upgrade` does not say a workaround can go when the agent explains why it stays.** It names that one with a reference to the choices.

## [0.36.3](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.36.2...v0.36.3) (2026-12-30)

### Added

- **The agent of the upgrade action finds out how an app starts.** Without `serve`, it reads the Dockerfile, the compose file and the CI of the project as a recipe, starts the app with its test data and without Docker, and leaves the command for the pictures under the pull request. The next pull request uses it again. For this its commands also reach GitHub and the registries of RubyGems, Go and Cargo.

## [0.36.2](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.36.1...v0.36.2) (2026-12-30)

### Added

- **The upgrade action photographs an app with a backend.** Give `serve` the command that starts the app with test data, and `pages` what to photograph, one on each line. The action starts the version of before and of after next to each other and puts the differences under the pull request, as it does for a static site with `build` and `site`. The agent looks at its own work with the same command. See /handleidingen/upgraden/ on the site.
- **`nldd compare` photographs what opens with a click.** A window or a menu goes behind its page, as Playwright selectors: `nldd compare <before> <after> '/berichten -> text=Bericht van Anna' --out <directory>`.

### Fixed

- **The upgrade action builds a site whose tools write in the home directory.** Astro stopped on `~/.config/astro`, so an Astro site got no pictures. A build can now add files anywhere in the home directory, and they are gone after it. `npm install --global` and `bundle install` work there too.
- **The upgrade action makes pictures that failed before.** When the site did not build, a later run made none as long as nothing else changed. It now tries again until the pictures are of the last commit of the pull request.

## [0.36.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.36.0...v0.36.1) (2026-12-30)

### Added

- **`nldd lint` reports a path that is not in the package (`package-path-not-found`).** For example `node_modules/@nldd/design-system/dist/css/form-section.css`, which went in 0.30.0, or an import of `@nldd/design-system/styles/variables`. A page that reads such a file often misses its styles without an error. Look the old name up in the changelog. The rule also reads files without components, such as a Dockerfile or a shell script. It is a warning. `nldd upgrade` reports it too, where it was the error `import-not-found`. It does not see a path that your code puts together from parts, a CDN address without a version, a file you copied to a folder of your own, or a path in documentation such as Markdown.

### Changed

- **`dist/css/global.css` is one file, without an `@import`.** The fonts, the tokens and the styles of the components are in it. For a site without a build: put `dist/css` and `dist/fonts` next to each other and link `global.css`. A script that joins our stylesheets can go, and so can one that rewrites the path to the fonts: that is `../fonts/` in this file now. A theme is still a stylesheet of its own, such as `themes/geel.css`. An app that imports `@nldd/design-system/styles` gets the same CSS as before. Do not import a part of it next to it, such as `styles/link`: a bundler no longer sees that it is the same, and you get it twice.

### Fixed

- **The names that went from `dist/css` in 0.35.0 are back.** A site that reads `dist/css/variables.css`, `colors.generated.css`, `rijksoverheid-fonts.css` or another old name by path lost its styles or fonts on that upgrade. They work again, with the styles of this version. The names in `dist/css` and `dist/fonts` now stay when we move files on our side. The imports that got another name in 0.35.0, such as `@nldd/design-system/styles/variables`, do not come back.

## [0.36.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.35.5...v0.36.0) (2026-12-30)

### Highlights

- **What you select has a border and a light tint instead of a solid fill.** A selected button no longer competes with the primary button, and an emoji, a flag or an image keeps its colors. See Changed.
- **3 accessibility improvements.** A link to a place in the page and what you reach with Tab stay clear of the bars, the list of `nldd-avatar-group` has its names in Vue too, and every item of an `nldd-collection` can be reached. See Breaking and Fixed.
- **10 issues closed:** [#596](https://github.com/NederlandseDigitaleDienst/design-system/issues/596), [#597](https://github.com/NederlandseDigitaleDienst/design-system/issues/597), [#599](https://github.com/NederlandseDigitaleDienst/design-system/issues/599), [#601](https://github.com/NederlandseDigitaleDienst/design-system/issues/601), [#602](https://github.com/NederlandseDigitaleDienst/design-system/issues/602), [#603](https://github.com/NederlandseDigitaleDienst/design-system/issues/603), [#604](https://github.com/NederlandseDigitaleDienst/design-system/issues/604), [#606](https://github.com/NederlandseDigitaleDienst/design-system/issues/606), [#607](https://github.com/NederlandseDigitaleDienst/design-system/issues/607) and [#614](https://github.com/NederlandseDigitaleDienst/design-system/issues/614).
- **11 new icons for transport:** `person-walking` (alias `walking`), `bicycle` (aliases `bike` and `cycling`), `tram`, `train` (alias `public-transport`), `metro` (aliases `subway` and `underground`), `bus`, `car`, `taxi`, `ship` (aliases `ferry` and `boat`), `ticket` (aliases `public-transport-ticket` and `transit-ticket`) and `bus-stop` (alias `public-transport-stop`).

### Breaking

- **The colors of a filled selection are now `--semantics-controls-is-selected-filled-*`**, for a checkbox, radio button, switch and slider, beside the new `--semantics-controls-is-selected-outlined-*` for what has a border and a tint. The colors stay the same; the three `contrast-color` tokens become `--semantics-controls-is-selected-filled-mark-color`, the color of the check mark. `nldd lint` reports each as `token-not-found`, and `--fix` renames it: `--semantics-controls-is-selected-contrast-color`, `--semantics-controls-is-selected-indicator-color`, `--semantics-controls-is-selected-indicator-highlight-border-color`, `--semantics-controls-is-selected-is-active-contrast-color`, `--semantics-controls-is-selected-is-active-indicator-color`, `--semantics-controls-is-selected-is-hovered-contrast-color`, `--semantics-controls-is-selected-is-hovered-indicator-color`, `--semantics-controls-is-selected-mark-color`.
- **The colors of the current tab are now `--semantics-controls-is-current-*`**, because the current page in `nldd-pagination` uses them too. The colors stay the same. `nldd lint` reports each as `token-not-found`, and `--fix` renames it: `--semantics-tabs-is-current-background-color`, `--semantics-tabs-is-current-content-color`, `--semantics-tabs-is-current-highlight-border-color`, `--semantics-tabs-is-current-is-active-background-color`, `--semantics-tabs-is-current-is-active-content-color`, `--semantics-tabs-is-current-is-active-highlight-border-color`, `--semantics-tabs-is-current-is-hovered-background-color`, `--semantics-tabs-is-current-is-hovered-content-color`, `--semantics-tabs-is-current-is-hovered-highlight-border-color`.
- **The colors of a selected button are gone per appearance**: every selected button now has the same border and tint. `--fix` puts `--semantics-controls-is-selected-outlined-*` in their place, with `--semantics-content-color` for the text, so your own button gets the new look and not the old fill; check it after the upgrade. `nldd lint` reports each as `token-not-found`, and `--fix` renames it: `--semantics-buttons-accent-transparent-is-selected-background-color`, `--semantics-buttons-accent-transparent-is-selected-content-color`, `--semantics-buttons-accent-transparent-is-selected-highlight-border-color`, `--semantics-buttons-accent-transparent-is-selected-is-active-background-color`, `--semantics-buttons-accent-transparent-is-selected-is-active-content-color`, `--semantics-buttons-accent-transparent-is-selected-is-active-highlight-border-color`, `--semantics-buttons-accent-transparent-is-selected-is-hovered-background-color`, `--semantics-buttons-accent-transparent-is-selected-is-hovered-content-color`, `--semantics-buttons-accent-transparent-is-selected-is-hovered-highlight-border-color`, `--semantics-buttons-neutral-base-is-selected-background-color`, `--semantics-buttons-neutral-base-is-selected-content-color`, `--semantics-buttons-neutral-base-is-selected-content-secondary-color`, `--semantics-buttons-neutral-base-is-selected-highlight-border-color`, `--semantics-buttons-neutral-base-is-selected-is-active-background-color`, `--semantics-buttons-neutral-base-is-selected-is-active-content-color`, `--semantics-buttons-neutral-base-is-selected-is-active-content-secondary-color`, `--semantics-buttons-neutral-base-is-selected-is-active-highlight-border-color`, `--semantics-buttons-neutral-base-is-selected-is-hovered-background-color`, `--semantics-buttons-neutral-base-is-selected-is-hovered-content-color`, `--semantics-buttons-neutral-base-is-selected-is-hovered-content-secondary-color`, `--semantics-buttons-neutral-base-is-selected-is-hovered-highlight-border-color`, `--semantics-buttons-neutral-tinted-is-selected-background-color`, `--semantics-buttons-neutral-tinted-is-selected-content-color`, `--semantics-buttons-neutral-tinted-is-selected-content-secondary-color`, `--semantics-buttons-neutral-tinted-is-selected-highlight-border-color`, `--semantics-buttons-neutral-tinted-is-selected-is-active-background-color`, `--semantics-buttons-neutral-tinted-is-selected-is-active-content-color`, `--semantics-buttons-neutral-tinted-is-selected-is-active-content-secondary-color`, `--semantics-buttons-neutral-tinted-is-selected-is-active-highlight-border-color`, `--semantics-buttons-neutral-tinted-is-selected-is-hovered-background-color`, `--semantics-buttons-neutral-tinted-is-selected-is-hovered-content-color`, `--semantics-buttons-neutral-tinted-is-selected-is-hovered-content-secondary-color`, `--semantics-buttons-neutral-tinted-is-selected-is-hovered-highlight-border-color`, `--semantics-buttons-neutral-transparent-is-selected-background-color`, `--semantics-buttons-neutral-transparent-is-selected-content-color`, `--semantics-buttons-neutral-transparent-is-selected-highlight-border-color`, `--semantics-buttons-neutral-transparent-is-selected-is-active-background-color`, `--semantics-buttons-neutral-transparent-is-selected-is-active-content-color`, `--semantics-buttons-neutral-transparent-is-selected-is-active-highlight-border-color`, `--semantics-buttons-neutral-transparent-is-selected-is-hovered-background-color`, `--semantics-buttons-neutral-transparent-is-selected-is-hovered-content-color`, `--semantics-buttons-neutral-transparent-is-selected-is-hovered-highlight-border-color`.
- **`--components-date-picker-day-is-today-is-selected-border-color` is gone**, without a successor. If today is chosen, it looks like any other chosen day. `nldd lint` reports it as `token-not-found`.
- **`max-items` on `nldd-collection` only works with `show-load-more`.** Without the button, everything past the first 24 items was hidden with no way to reach it. Now every item shows. If you used `max-items` to show only a few, render fewer items instead: the rule `collection-max-items-no-effect` points out the places.

### Added

- **`size="inherit"` on `nldd-button`**, for a button in a sentence or a name that opens something. It takes the font and line height of the text around it, so the lines stay where they are. With `neutral-transparent`, `accent-transparent` or `critical-transparent` it reads as text and shows a surface on hover, on press and while `expanded`; the other appearances always show theirs.
- **The name above an `nldd-message` can be a link or a button.** `author-href` makes it a link, such as to a profile. `author-button` makes it a button that fires `author-click`, with the button as `anchor` in its detail, to open a popover or a sheet. It looks like the name it was, with a surface on hover. `author-interestfor` names an `nldd-popover` with who the author is: it opens when the pointer rests on the name, on keyboard focus and on a long press. Three rules go with them: `message-author-button-no-effect`, `message-author-interestfor-no-effect` and `message-author-interestfor-not-found`.
- **Four tokens for a control in the size of its text**: `--semantics-controls-inherit-corner-radius` and `--semantics-buttons-inherit-inline-padding`, `-gap` and `-icon-size`. `nldd-button` with `size="inherit"` reads them, and a mention reads the icon size, and with a link the corner radius and the padding too. The @ of a mention goes from 0.95em to 1em, as large as an icon in a link. A transparent button keeps a smaller padding of its own, so it does not cover the word before it.
- **`open` and `close` on `nldd-navigation-split-view`**, for when the inspector or the primary sidebar shows as a sheet. `detail.pane` says which one. `close` fires for every way out: Escape, a press on the backdrop, the dismiss button, a method, and a view that gets wide enough to show the inspector as a column again. So your app can keep track of an open inspector, such as for a pressed button.

### Changed

- **`nldd-button` shows its `shortcut` as keycaps.** As plain text after the label it read as part of it. The keys take the color of the label, and with `color="content"` on `nldd-keyboard-shortcut` their border does too, so they stand out on any background.
- **`nldd-tooltip` shows its `shortcut` in parentheses after the text**, as in "Opslaan (Ctrl+S)". A tooltip with only a shortcut has none.
- **The keys of `nldd-keyboard-shortcut` stand a little closer together.** The space between them is 2px, it was 4px. A letter now also stands in the middle of its key at every size; in a small one it was up to 1px too high.
- **A selected `nldd-toggle-button` and `nldd-segmented-control-item` have a 2px border and a light tint in the color of a selection**, with the normal text color on it. This includes the reactions in `nldd-message`. The border is inside the button, so nothing changes size; its width is `--semantics-controls-is-selected-outlined-border-width`, also for a chosen day, time and swatch. In a theme with a gray selection the tint is gray too. Your markup stays the same. A checkbox, radio button and switch stay filled, and so does what marks the current place, such as a tab or a page in `nldd-pagination`.
- **The chosen day in `nldd-date-picker` and the chosen time in `nldd-time-picker` look the same way.** In a period, the first and last day have the border and the days between them the tint.
- **Today in `nldd-date-picker` has a thin neutral border and the normal text color.** The border is 1px instead of 2px, so it does not look like a chosen day. In a period it is a tint of the period. If today is chosen, it has the border and tint of a chosen day.
- **The chosen swatch in `nldd-swatch-picker` has a border and a check mark in its bottom right corner.** The check mark used to stand in the middle, over the color or the image. The swatch keeps its size.
- **The current page in `nldd-pagination` has the color of the current tab.** You see this in the themes `rood` and `robijnrood`, and in `oranje` in light mode: the page was gray and is now in the theme color.
- **The current row of a list has its own tokens**, `--semantics-list-items-is-current-*`, beside `--semantics-list-items-is-selected-*`. The colors stay the same.

### Fixed

- **The list behind "+2" of `nldd-avatar-group` shows the names and initials when a framework sets `name` as a property**, as Vue does. The rows had no name and a general icon. `nldd-avatar` now reflects `name`, `initials`, `icon`, `src` and `srcset` to its attributes, so you no longer need `:name.attr`. A name that changes after the list was open shows the next time it opens.
- **A name with `**` in it is shown as written in that list**, instead of partly in bold.
- **The track and the dot of `nldd-step-cell` stay visible in a current row, also with focus.** The ring around them took the color of the row since 0.23.0, so in a row with focus the track above the dot disappeared, and in a current row the track to the next step. The ring has the background of the list again.
- **A long text in `nldd-combo-box` fades out in front of the button on iOS too.** Safari on iOS gives an input room of its own on the right, so the text stopped short of the fade and was cut off.
- **The button to the latest message in `nldd-message-list` leaves focus where it is.** For someone who was typing, a press on it closed the keyboard of a phone.
- **A press on the button in `nldd-text-field` and `nldd-multi-line-text-field` leaves focus where it is.** In Safari it moved focus to the field, which opened the keyboard on a phone.
- **`nldd-list` with `appearance="box-tinted"` or `box-base` passes its background on.** The ring around an avatar or a badge in such a list has the color of the list instead of that of the page around it.
- **An icon no longer disappears in a row that is too full.** `nldd-icon-cell` shrank to 0px when the other cells did not fit. It now keeps its width, as `nldd-cell` does. The row then runs wider than its box, which is the sign to hide a cell with `hide-below` or to combine two.
- **`nldd-box` fills the height of its grid cell**, as `nldd-card` does, so two boxes side by side are the same height. The margin of an element right inside a box now falls inside its surface; with an `nldd-container` in the box nothing changes there.
- **`nldd-top-title-bar` no longer flickers while you scroll past its title.** Without a back button the bar has no height until it turns compact. Where the document scrolls, as on a phone, the page got 50px longer at that moment, and in a browser without scroll anchoring the bar then kept switching. It now lies over the content, as it already did in a page that scrolls in its pane, and the page keeps its length.
- **A link to a place in the page, or what you reach with Tab, no longer ends up behind the bars where the document scrolls**, as on a phone. At those moments `nldd-page` sets `scroll-padding` on the document for its sticky header and footer and the bars around it. If your app has a `scroll-margin-top` for such a link, you can remove it; for a `scrollIntoView()` of your own you still need it. A `scroll-padding` of your own on `html` wins.
- **A closed `nldd-popover` no longer makes the area around it scroll in Safari**, like the menu before it. This also goes for the pickers of `nldd-date-field` and `nldd-time-field`.
- **`nldd-rich-text-editor` shows a link with a line break in its address part**, as in `[text](` with the address on the next line. The editor stayed empty and took no text, or kept showing the previous value. It now reads as any other link, on one line, and shows its marks and the line break while the caret is in it.
- **`lazy-load` on `nldd-collection` works again.** The next items load as soon as the load-more button comes into view. Since April the attribute did nothing, and you had to press the button. It also goes on after the collection moves in the page, with what it had loaded.
- **`nldd-collection` follows a new `max-items`.** A change after the collection was on the page did nothing. What the load-more button already added stays in view, also with a smaller number. A `max-items` of 0 or less counts as the default of 24. It also no longer shows an item that your app hides itself.
- **A horizontal-scroll `nldd-collection` keeps its previous and next buttons after it moves in the page**, as when a framework reorders its sections. The fade at the edge and the tab stop were gone too.
- **The text to choose a file in `nldd-file-field` has enough contrast in every theme.** It had the fill color of a checked checkbox, which came to 4.2:1 in light mode in the themes `bruin`, `groen`, `hemelblauw` and `mosgroen`. It now has the text color of a transparent accent button, at least 5.7:1 everywhere. In `rood` and `robijnrood` the text is red instead of gray.
- **A click on the text of an `nldd-checkbox-field` or `nldd-switch-field` counts when the pointer moves a little.** In Chromium and Firefox, a few pixels between press and release selected the text, and the field did not change. The text of these two fields can no longer be selected, as with the text of a button.

## [0.35.5](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.35.4...v0.35.5) (2026-12-30)

### Fixed

- **`nldd compare` and `nldd lint --url` open a page with a live connection.** An app that keeps a request open for live updates from the start was not opened at all, and one that asked for it later was listed under "Niet helemaal geladen". Such a page is now read as it stands, after at most 15 seconds. The report of `nldd compare` names the open request apart, because it can also be a slow answer, and `nldd lint --url` still counts the page as not completely read.
- **The report of `nldd upgrade` and the text of `nldd compare` write the names of your project as code.** A backtick or a tag in a file name, an address or an attribute value could break the layout. The messages of `nldd lint` about an unknown icon or slot now put its name in backticks instead of quotes.
- **The upgrade action keeps the settings of a repository whose name starts with `sk-`.** Before it builds your site it leaves out variables that hold a key, and it took the path of such a repository for one, so a build could miss a setting. The report in the pull request now also mentions no one and closes no issue, and a link that opens an issue filled in works when the text has a bracket in it.

## [0.35.4](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.35.3...v0.35.4) (2026-12-29)

## [0.35.3](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.35.2...v0.35.3) (2026-12-29)

### Highlights

- **`nldd upgrade` brings a project to a new version.** `npx @nldd/design-system@latest upgrade` raises the version wherever the project names it, rewrites the lockfile, applies every fix that is certain, and writes down what is left, with its place. See Added.
- **`nldd lint` reads a page as it runs.** `nldd lint --url http://localhost:5173` opens the app in a browser and checks what stands there, with the same rules and the same output as on the source. It finds what an expression or a variable fills in, which the source does not show. See Added.
- **`nldd compare` shows what an upgrade changes on screen.** It photographs two versions of a site and outlines every component that changed. See Added.

### Added

- **`nldd upgrade`.** It upgrades to the version of the command itself, so you run the one you want: `npx @nldd/design-system@<version> upgrade`. It raises the version wherever the project names it: the name of the package as a key in JSON, which covers a dependency in every `package.json` as well as an override or a resolution, and keeps the range you chose; a version in an address or a command (`@nldd/design-system@0.27.1`); the address of the tarball; and a record of the package in a JSON file of your own. A version next to a hash is raised only when that hash is the one the registry has for the old version, and then it gets the one for the new. An address with a hash next to it, in a tag, an object, a call or an import map, stays, since that is the hash of one file. So does a range that is no single version: one that allows the new version, such as `workspace:*`, is done, and the report asks you to raise one that does not, such as `0.12.x`. So does a file that is not UTF-8, and a file a build wrote. The report names what stayed. It rewrites the lockfile with npm, pnpm, yarn or bun, also where the version stands in the catalog of a workspace. With `--install full` it installs what the lockfile lists too, without the scripts of a dependency, and with `--install none` it leaves the lockfile to you. Then it applies `nldd lint --fix` to the whole project. That includes Markdown, for the markup a page renders: an example in a code block is documentation, and stays. What is left goes in a report, as Markdown for a pull request (`--report <file>`) or as data (`--format json`). It lists what the upgrade brings, each with its place: what no longer exists, every error, and every finding of a rule that came after the version the project had. A warning of a rule the project had already is counted apart, under its own heading. It also lists the places it could not decide, where the content of an element comes from a variable or a component of the app, the files it could not read, every import of a path that this version of the package no longer has, and the breaking changes between the two versions that can touch the project: one that names a component it uses, and one that names no component and that no rule finds, such as a stylesheet that moved. What no rule finds has a box, and the report does not call the pull request ready until someone went through it. With `--url` it also reads the running app and adds what stands there, per component of the app. Run it again and it leaves what is done.
- **`nldd lint` reads markup in strings, in Python and in a script.** A site generator, a server-side app or a script without a framework that puts `nldd-*` markup together in strings was not checked: the linter said `file-not-read`, or nothing. It now reads every string literal with a component in it, in a `.py` file and in a `.js` file without `html` templates or JSX, and `--fix` writes there too. A hole (`{name}` in an f-string or for `.format()`, `${name}`, `%s`) is a bound value, and of an element the literal does not close only the attributes are checked. A quote behind a backslash is read as the quote it is, and `--fix` leaves such a literal alone. A docstring, a comment and a pattern that looks for markup, as a test has, are left out. A finding in a string is a warning at most, also from a rule that is an error elsewhere: these files were not read before, so they cannot turn your build red now. A level you set for a rule in `.nldd-lint.json` applies in strings too.
- **`nldd lint --types` reads an expression in JSX by its type.** `<nldd-text>{row.label}</nldd-text>` was undecided: the expression could be an element. With the TypeScript of your own project, the linter knows it is a string, so it reports the finding and `--fix` puts the text in its `<p>`. A type that does not resolve stays undecided. `nldd upgrade` always reads the types when the project has TypeScript installed. In one React app that took the fixes it applies by itself from 299 to 603.
- **Two rules for a color that no longer arrives.** Since 0.23.0 text and icons take their color from `--context-content-color`, and a link from `--context-link-color`. `style-color-needs-context` reports an element of your own that sets `color` in its `style` around an `nldd-icon`, an `nldd-text` or another component that reads the context, without setting that variable. `link-color-no-effect` reports `--semantics-links-color` or one of its two states set on an element, where it colors no link. Both are warnings and report only what is certain: a `style` written out as a string or as an object in JSX, and for the link token also a rule in a stylesheet whose selector names a component.
- **The lint data says since when a rule exists.** Each rule in `lint/data.generated.json` has `after`: the last release without it.
- **An action delivers an upgrade as a pull request.** One step in a job of your own: `uses: NederlandseDigitaleDienst/design-system/upgrade@v<version>`. It runs `nldd upgrade` with the dependencies installed, so the types are read, and opens a pull request with the list of what is left as its text; a newer release updates it, and a project that got there without it has it closed. With `agent: true` an agent works that list with the `nldd-design-upgrade` skill first. It gets no token of the repository, its commands run in a sandbox that keeps the key for the model out, what it changes in a workflow is undone, the files it adds are named in the pull request, the model is fixed (`claude-opus-5-6` by default) and named, and after it the command reads the project again, so the text says what the linter still finds. A project that builds to a static site gets pictures from `nldd compare` as a comment. A pull request that is still open when a newer release comes is continued, not replaced: the default branch is merged in, what the team or an agent did there stays, and the agent runs again only for a place that is new to it, so a team can also turn it on later. The agent also runs again for a breaking change that no rule finds and that came after the version it last went through. A pull request the team closes without merging is not asked again until the next minor. Dependabot and Renovate get an exception for `@nldd/design-system` in the configuration the project has, in the same pull request: they would raise the version without the fixes. Every other dependency stays theirs. The report starts with what the reader has to do: ready to merge, or how many places wait for a choice. A public repository can also sign up for the [fleet](https://github.com/NederlandseDigitaleDienst/design-system-fleet), which runs the action for it through the GitHub App NLDD Designsysteem. See /handleidingen/upgraden/ on the site.
- **`nldd lint --url <url> [paths...]`.** A running page is HTML that the browser built. The linter opens the page, writes down the document it finds, and reads that as it reads a file from `dist`. So a finding has the rule, the message and the format you know, and points at the element as the browser has it. In a dev build of React or Vue it also names the component of your app that rendered the element. Text that `{name}` puts in an `nldd-text`, a value that comes from a variable, and markup put together in another language are all in it. `--crawl` follows the links to pages of the same site, `--storage-state` takes a saved session for an app behind a login. What a component writes on the page itself is left out: the `--_*` variables it keeps in a `style` attribute, and an attribute or slot outside its API, so `unknown-attribute` and `unknown-slot` do not run here. No hints, no `--fix`, no baseline and no `--pure` either: a hint is advice for the source, a rendered page is not a file, and it holds the plain elements and styles that components write. A page that is not there, or that misses a script or a stylesheet, was not checked: the command names it and exits with 1. It needs Playwright with Chromium in your project.
- **`nldd upgrade --since <file>` reads the project again after the list was worked.** `<file>` is the JSON of the first run. Nothing in the project changes: the report keeps the version and the fixes of that run, lists what is left now, and says per rule how many places there were and how many there are. `--notes <file>` adds the choices of whoever worked the list. A report longer than GitHub takes as one text is cut at a section, into `<file>.2.md` and so on.
- **`nldd upgrade` says which workarounds may go.** A comment that cites an issue of the design system, as `NLDD #447`, `design-system#288` or its address, marks a workaround. The upgrade finds them in every file of the project, asks GitHub about each issue, and lists under "Workarounds" those whose issue was closed as done before the version it goes to.
- **The upgrade action reports what the design system cannot do, and waits for it.** Where an upgrade cannot be done right within what the design system offers, the agent writes a finding for an issue, without the app. One that blocks makes the pull request a draft until a release solves the issue; the first run after that makes it ready. A finding that is back in a version from after its issue was closed blocks again. Each finding is a link in the pull request that opens the issue filled in.
- **`nldd compare --report <file>`** writes what was found as Markdown, with the images that show most: a comment for under a pull request.
- **`nldd compare <before> <after> --out <directory>`.** A version is a directory with a built site, or the address of a running one, so two dev servers compare as two builds do. It opens every page of both at 1280 and at 390 pixels wide, and writes one image per page that differs: before and after side by side, with an outline around each `nldd-*` element that changed size, is no longer drawn, or kept its size and looks different. An app that scrolls inside the page, as in an `nldd-shell`, is photographed in full. A page that did not load, or not completely, is never called the same: the report names it, as it does a page that only one version has. An element that only moved down the page does not count, and neither do lines of text that each shifted a pixel or two. It needs Playwright with Chromium too.
- **`nldd lint` finds a listener on a renamed event in a function of your own.** A hook such as `useEvent(ref, 'tabchange', show)` took the old name as an argument, where the linter did not look, so the listener went quiet without a finding. It now reports the name in a function whose own name is about events (`event` or `listen` in it), and leaves out one whose name says it sends, logs or builds, such as `emitEvent` or `trackEvent`. There is no fix: the name of a function does not say which way the event goes, and renaming one end of a bus of your own would break the other. Where your project defines that function and it does nothing with the name but pass it to `addEventListener`, `--fix` renames it there too.

### Changed

- **`nldd lint --fix` puts text in its element where a hole in it can only be text.** `<nldd-text>{{ label }}</nldd-text>` in Vue and `<nldd-text>{'Dakisolatie'}</nldd-text>` in JSX got the finding and no fix, because the fix stopped at any hole. It now writes the `<p>` around it. It leaves text alone in an element whose own `style` makes it inline, where a `<p>` would start a new line. And where only a line of text may stand, in a `<button>`, a `<p>`, a heading or the text of another component, it writes a `<span>`. Where the app cuts the text off at the end of a line (a `truncate` attribute, a class such as `hug-truncate`, or a style with `text-overflow` or `white-space: nowrap`, on the element or the two around it) it writes a `<span>`: an ellipsis does not reach the text of a `<p>`.
- **`slot-needs-element` names the cell to use.** A text cell that holds only a control, a tag or another component is an `nldd-cell`, and the message now says so.
- **Three skills propose the upgrade action.** `nldd-design-build` for a new app, `nldd-design-migrate` at the end of a migration and `nldd-design-upgrade` after an upgrade by hand suggest the action `upgrade`, so the next release comes as a pull request. They do not add it unasked: the team chooses whether an agent works the list, and with which token.
- **The `nldd-design-upgrade` skill starts from `nldd upgrade`.** The command does what is certain, and the skill is about the rest: how to work the list it leaves, what to read, and how to choose.
- **The `nldd-design-upgrade` skill covers what the linter cannot read in the source.** It says where a version can be pinned besides `package.json`, that markup in Markdown and in strings of another language needs a search on the old names, that the built site and the running page are worth linting too, that the typed elements of the package turn a value that is gone into a type error, and what an upgrade brings to a project that runs `nldd lint` in its own CI. It ends with a list of when an upgrade is done.

### Fixed

- **`nldd lint` reads JSX behind `?.` and behind a cast.** What `rows?.map((row) => <nldd-text>…</nldd-text>)` renders was not read at all, so nothing in it was checked, while the same line without the `?` was. `(rows as Row[]).map(…)` and `rows!.map(…)` had the same gap. A project that writes its lists this way gets the findings that were always there. An error found this way comes as a warning until the next breaking release, so it does not turn your CI red; a level you set for the rule yourself counts here too.
- **`nldd lint` knows the design system's own scripts wherever a build puts them.** A chunk with the styles of the components was skipped only in a directory named `dist` or `build`. Linted from inside the build, or in a directory with another name, each variable a component sets on itself was reported as `local-variable-no-override`: 1508 warnings on one site. A script that reads a component's own variable is now taken for that component. An `exclude` for the bundle in `.nldd-lint.json` is no longer needed.
- **`<nldd-*>` in running text is no unknown element.** A name with a character a tag cannot have names a family of tags, and `unknown-element` reported it.

## [0.35.2](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.35.1...v0.35.2) (2026-12-28)

### Highlights

- **A long number in readable groups.** `format` on `nldd-text-field` shows an IBAN as `NL91 ABNA 0417 1643 00` and submits it without the spaces. See Added.
- **Icons for an app on the home screen.** Every theme now has them for a web app manifest, with one of its own for the round icons of Android. See Added.

### Added

- **`format` on `nldd-text-field`.** `format="#### ##"` shows a postcode as `1234 AB`, with a `#` for each character, as on `nldd-one-time-code-field`. For an IBAN, write out the 34 characters the longest one has: a shorter one fills the first groups. The field takes every notation and groups the text when the focus leaves it, so nothing moves while someone types. The value, the events and the form get it without spaces and separators, and `pattern`, `minlength` and `maxlength` check that value. `nldd lint` reports a `format` without a `#` (`text-field-format-invalid`), and the browser console in development one with a letter or a digit (`text-field-format-separator-invalid`).
- **`app-icon-192.png`, `app-icon-512.png` and `app-icon-maskable-512.png`**, next to the favicon and the touch icon: `@nldd/design-system/app-icon-192.png` for the default, `@nldd/design-system/favicon/geel/app-icon-192.png` for a theme. They are the sizes Android and Chrome ask for in a web app manifest. Android may cut 10% off every side of a `maskable` icon, so the ribbon and the coat of arms are smaller in that one. The [themes page](https://design.digitaledienst.overheid.nl/handleidingen/themas/) has a manifest to copy.

### Fixed

- **Choosing an option in `nldd-token-field` with the mouse no longer crashes Safari.** Since 0.35.1 the page reloaded on a choice, and then stopped with "A problem repeatedly occurred", for people with software that reads the page, such as a screen reader. Choosing with the keyboard worked.
- **The button in a small `nldd-text-field` stands in the middle.** With `size="sm"` it was 1.5px too low.

## [0.35.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.35.0...v0.35.1) (2026-12-28)

### Highlights

- **8 accessibility improvements:** a screen reader hears the active option in `nldd-combo-box`, `nldd-token-field` and a listbox, the `accessible-label` of an `nldd-badge` with a number, and the right role for the rows of a list that moved. A `<label>` switches and names an `nldd-checkbox` and an `nldd-switch`. Tab goes round in an open `nldd-popover` instead of closing it, and focus goes where it should when an overlay opens, also with a calendar or time picker of your own. See Changed and Fixed.
- **21 issues closed:** [#525](https://github.com/NederlandseDigitaleDienst/design-system/issues/525), [#549](https://github.com/NederlandseDigitaleDienst/design-system/issues/549), [#550](https://github.com/NederlandseDigitaleDienst/design-system/issues/550), [#555](https://github.com/NederlandseDigitaleDienst/design-system/issues/555), [#556](https://github.com/NederlandseDigitaleDienst/design-system/issues/556), [#558](https://github.com/NederlandseDigitaleDienst/design-system/issues/558), [#560](https://github.com/NederlandseDigitaleDienst/design-system/issues/560), [#567](https://github.com/NederlandseDigitaleDienst/design-system/issues/567), [#568](https://github.com/NederlandseDigitaleDienst/design-system/issues/568), [#571](https://github.com/NederlandseDigitaleDienst/design-system/issues/571), [#572](https://github.com/NederlandseDigitaleDienst/design-system/issues/572), [#573](https://github.com/NederlandseDigitaleDienst/design-system/issues/573), [#575](https://github.com/NederlandseDigitaleDienst/design-system/issues/575), [#577](https://github.com/NederlandseDigitaleDienst/design-system/issues/577), [#578](https://github.com/NederlandseDigitaleDienst/design-system/issues/578), [#580](https://github.com/NederlandseDigitaleDienst/design-system/issues/580), [#582](https://github.com/NederlandseDigitaleDienst/design-system/issues/582), [#584](https://github.com/NederlandseDigitaleDienst/design-system/issues/584), [#585](https://github.com/NederlandseDigitaleDienst/design-system/issues/585), [#586](https://github.com/NederlandseDigitaleDienst/design-system/issues/586) and [#587](https://github.com/NederlandseDigitaleDienst/design-system/issues/587).
- **1 new icon.**

### Added

- **A pattern for explaining a question in a form, "Uitleg bij een vraag"**: an `nldd-term` in the help text for one term, and a link there that opens an `nldd-sheet` for more. The sheet has an address of its own, so the back button of the browser closes it. The pattern also shows how to ask someone to agree to terms and conditions.
- **`**bold**` in the `label` of `nldd-radio-button-field`, `nldd-checkbox-field` and `nldd-switch-field`**, as in `nldd-form-field`, for the word that tells the options apart, such as the name of a channel. A screen reader hears the label without the asterisks.
- **A token `--semantics-input-fields-inline-fade-size`**, the width over which a value that does not fit fades out at the end of an input field. It is 12px, and a theme can set it.
- **`send-key` on `nldd-message-composer` and `nldd-message` says which key sends**: `enter`, the default, or `mod-enter`. With `mod-enter` only Cmd/Ctrl+Enter sends and Enter starts a new line, for an app where people write longer messages with paragraphs and lists. It works with the plain field and with an `nldd-rich-text-editor`, and the send button shows the key. Set the same on both, so an edit is sent the way a message is.
- **`width` on `nldd-file-field`**, as on `nldd-text-field`: a CSS length such as `360px`, for a field that matters less than what is around it. It works in both variants, and the field shrinks along where there is less room. Without it the field still fills its container.
- **`decorative` and `accessible-label` on `nldd-step-cell`** decide what a screen reader hears in front of the row. `decorative` leaves the status out and keeps the dot and the track, for a timeline of events that are not steps, or a row that shows its status as text. `accessible-label` replaces it, such as "Afgewezen" for a step that did not end as `past` says.
- **`back-in-pane` on `nldd-top-title-bar`** keeps the back button in view in a pane of `nldd-navigation-split-view`, for a button that goes to an earlier page in the same pane, such as from a person to the address book. The split view takes a back button to lead to the pane before it, and hides it while that pane is in view.
- **A `badge` slot on `nldd-tab-bar-item`** for an `nldd-badge` with a count or a dot, such as the number of open tasks. The tab puts it on the corner of the icon or after the text, whichever it shows, and it is part of the name of the tab: a screen reader hears "Start 10 taken". In the overflow menu the count stands at the end of the item. The count no longer has to go in `text`.
- **`name` and `value` on `nldd-button`, `nldd-icon-button` and `nldd-split-button`, and `name` on `nldd-menu-item`**, for a form with more than one submit button, such as "Verstuur aanvraag" and "Bewaar als concept". The form sends the name and value of the button that was pressed, as with a native `<button>`. In a `submit` handler, read them with `new FormData(form, event.submitter)`. Enter in a field sends the name of the first submit button, also when that is a native one.
- **`accessible-label` on `nldd-tab-bar-item` and `nldd-menu-item`**, for a name that says more than the visible text.
- **A new icon: `person-rolling-in-wheelchair`** (alias `wheelchair`), for wheelchair access or a service for people with a disability. For digital accessibility there is `accessibility`.

### Changed

- **The icon `brain` is redrawn.**
- **The icon and the text under it are 2px closer together in `nldd-segmented-control`, `nldd-tab-bar` and `nldd-toggle-button` with `size="lg"`**, as in `nldd-icon-button`. All four now read a new token, `--semantics-buttons-lg-is-stacked-gap`, which is 0 and which a theme can set.
- **The pattern "Contentpagina" is now "Artikelpagina"**, because it is about a page to read, and almost every page has content. On the website `/patronen/content-page/` sends you on to `/patronen/article-page/`, and in the skill `patterns/content-page.md` is `patterns/article-page.md`.
- **The 26 patterns are about 40% shorter.** They now lead with the choice to make and why it helps the user. What a component does by itself is on the page of that component, and code your app has to write is together under "Gedrag dat je zelf schrijft".
- **`nldd-combo-box` and `nldd-token-field` put the best match first while you type**, and Enter picks it: the option itself, then the ones that start with the text, then the rest. "guinee" and Enter chose "Equatoriaal-Guinee" when that came before "Guinee". Groups and dividers keep their place, and with `no-filter` the order is still yours. The same goes for `filter()` on an `nldd-menu`.
- **An option typed in full in `nldd-combo-box` is chosen when you leave the field**, also without `allow-custom`. The field used to clear the text, unless you pressed Enter.
- **An `nldd-menu-item` in a listbox, such as in `nldd-combo-box`, has `role="option"` on the element itself**, and no `<button>` inside. A test that looks for that button finds the element with `getByRole('option', { name })`.
- **The text in a wide `nldd-message-composer` stays beside the controls until it scrolls.** With 320px or more for the text there, about 45 characters, a second line no longer moves the text above the paperclip and the other controls, as it already did with only the send button. In a narrower field it still does, and an `nldd-rich-text-editor` with a formatting toolbar keeps its controls in a row under the text.
- **A value that does not fit fades out over the same 12px in every input field.** It was 24px in `nldd-dropdown` and `nldd-combo-box`, and 8px in the other fields and while typing in an `nldd-combo-box`. In an empty `nldd-combo-box` the text now runs on to the button, without 6px of empty space before it.
- **`**bold**` in an attribute has the bold weight of the theme**, 600, as in `nldd-text`. The browser chose it before: 700, in a form field, a choice field, a menu item, an `nldd-text-cell` and an `nldd-title-cell`, whatever the theme said. The same goes for a marked `query`. In the title of an `nldd-title-cell`, which is bold itself, it is 800 instead of 900.
- **An item of `nldd-menu-bar` that becomes current from the overflow menu swaps with the last item in the bar**, as in `nldd-tab-bar`. One that is in the bar already changes nothing about what is shown; it used to bring back the items in their first order.
- **Text in `nldd-file-field` that wraps has its lines closer together**, with a line height of 1.125 instead of the 1.5 of the other input fields. A field of two lines is 60px high instead of 70px, with a little more room above and below the text.
- **Tab stays in an open `nldd-popover`**, as in an `nldd-sheet`: past the last control it goes on at the first, and Shift+Tab goes the other way. It used to close the popover, so going back to the first field meant opening it again. Escape and a click outside it still close it, and a popover with nothing to focus still closes on Tab. The same goes for the pickers of `nldd-date-field` and `nldd-time-field`. Handling Tab on the first and last control yourself is no longer needed.
- **The documentation of `nldd-popover` advises an `nldd-sheet` for a form for another reason**: a form often grows, with its validation messages for instance. It said that a click outside closes a popover, but that closes a sheet too.
- **The documentation of `nldd-title` says what the `end` slot is for**: a status badge, a version, or a small button in a narrow place such as a pane. On a wide screen a button there ends up far from the title, so put it below the title, on its own or in an `nldd-toolbar`.
- **The order in `actions` of `nldd-message` is the order of its buttons and its menu**, so your app says which ones stay in view: with `reply copy edit` a bubble shows `reply` and a menu. The message had an order of its own. `react` still always stands as a button. A `plain` message has four places instead of two, so `react reply copy` are three buttons there, with a menu beside them for items of your own. Put the most important action first in your `actions`.
- **Cmd/Ctrl+Shift+Enter checks a task in `nldd-rich-text-editor`**, instead of Cmd/Ctrl+Enter. That key sends a message, and on a task line it checked the task instead. It now always sends in an `nldd-message-composer` and an `nldd-message`. A click on the box still checks it.
- **`nldd-checkbox` and `nldd-switch` are themselves the control, as `nldd-radio-button` already was.** The role, the state, the name and the focus are on the element, and no longer on an `<input>` inside it. A test that looks for that input now finds the element: `getByRole('checkbox', { name })` keeps working. Enter in one of them, or in an `nldd-checkbox-field` or `nldd-switch-field`, submits the form, as from a native checkbox. Two things change for a `click` listener: `preventDefault()` no longer stops the switch, and a click on the label of a field arrives twice, as with a native `<label>`. Listen to `change`, which fires once.
- `getHighlightedId()` on `nldd-menu` is gone. It was not documented and nothing used it. `getHighlighted()?.id` gives the same.

### Fixed

- **A screen reader hears the active option in `nldd-combo-box`, `nldd-token-field` and an `nldd-list` with `type="listbox"`.** The field pointed at it with an id that does not resolve from its shadow root, so going through the options with the arrow keys was silent.
- **Searching in `nldd-combo-box` and `nldd-token-field` ignores accents**: "belgie" finds "België" and "curacao" finds "Curaçao". A `query` on a menu item or a cell marks such a match too.
- **A space around what you type no longer empties the list in `nldd-combo-box` and `nldd-token-field`**: "Nederland " finds "Nederland". The same goes for `filter()` on an `nldd-menu`, which gives your own `filterFn` the query without those spaces.
- **Typing the text of a disabled option in full no longer chooses it in `nldd-combo-box` and `nldd-token-field` with `allow-custom`.** The field took the value of that option. What you typed now counts as a value of your own.
- **The space bar checks an `nldd-radio-button` on letting go**, as a native one does, and leaves Ctrl, Alt and Cmd with the space bar to the browser.
- **`nldd-combo-box` and `nldd-token-field` keep text that comes in without an `input` event**, as speech input such as Dragon can do. The field showed the text while its value stayed empty. It now counts as typed on Enter and on leaving the field.
- **`accessible-label` on `nldd-badge` also counts when the badge shows a number or text**, as its documentation said. A screen reader heard only "10" for a badge with `number="10"` and `accessible-label="10 taken"`.
- **The buttons in the `actions` slot of `nldd-modal-dialog`, `nldd-inline-dialog` and `nldd-banner` stay in view with more content before them.** With three elements in front of them they all disappeared, so a dialog could only be closed with Escape. The three buttons an `nldd-button-group` shows at most are now counted without the content. If you put the buttons first in the dialog to get around this, you can move them back.
- **An `nldd-dropdown` in an `nldd-form-field-row` is as wide as its longest option**, instead of only its arrow. The same goes for any place that gives it no width to fill, such as a flex row, where it can be wider than it was. With `width` it still takes that width, and in a form it still fills the field. No field in the row gets wider than the row.
- **A field with `autofocus` gets focus in an `nldd-sheet`, `nldd-window`, `nldd-modal-dialog` or `nldd-popover` that opens before the field has loaded**, as with the autoloader and a fragment from htmx or Turbo. The overlay holds focus until then. When the user has moved focus or closed the overlay by that time, focus stays where it is.
- **A `submit` item in the overflow menu of an `nldd-toolbar`, or in the menu of an `nldd-message`, submits its form.** The menu shows a copy of the item, and the copy did not find the form. Choosing it now chooses the item you wrote.
- **An `nldd-menu-bar` that shares its row with another shows every item that fits as soon as it loads**, as in the `global` and `utility` slots of `nldd-top-navigation-bar`. It moved an item too many to its menu, until the window was resized.
- **A calendar or time picker of your own in the `picker` slot of `nldd-date-field` or `nldd-time-field` gets focus when it opens**, as the built-in one does. Focus went to the popover around it, so the arrow keys chose no day or time.
- **An `nldd-popover` takes focus when it opens with such a field in it.** It picked the calendar that was still closed, so focus stayed on the button and Tab went on behind the popover. A popover, `nldd-sheet`, `nldd-window` and `nldd-modal-dialog` now pass over an element with `autofocus` that is not on screen.
- **The empty text of an open `nldd-menu` goes away as soon as there is an item to show**, and comes back when the last one leaves. The menu looked only when it opened and when it filtered, so "Geen opties beschikbaar" stayed under options that a server sent after the keystroke, in `nldd-combo-box` for instance. A group without items to show is hidden, and comes back when an item arrives in it.
- **One click on an `nldd-checkbox-field` or `nldd-switch-field` sends one `change`, and one keystroke in an `nldd-combo-box` or `nldd-token-field` one `input`.** A listener got a second one from the control inside the field, so a handler that saves or searches ran twice. The `input` of both fields now comes with the new `checked`; it came before the field had it.
- **An `nldd-tab-bar` in an `nldd-modal-dialog` shows only the tabs that fit.** It measured while the dialog was still growing to its full size, and could keep one tab too many in the bar.
- **An item in the overflow menu of an `nldd-toolbar` comes back into the bar as soon as a change in it makes it fit**, such as a button that loses its `start-icon`. Only a shorter `text` did that; after a change of another attribute it stayed in the menu until the toolbar got another width.
- **The overflow menu of `nldd-menu-bar`, `nldd-tab-bar` and `nldd-document-tab-bar` closes when the bar gets another width**, as that of `nldd-toolbar` does. It closed when the window was resized, but not when only the bar was, such as by dragging the edge of a pane, and then listed items that fit in the bar again.
- **An `nldd-form-field` or `nldd-message-composer` no longer hangs Safari when it is there before the field in it has its class.** It kept looking for the field without letting the browser finish it. This happened with markup that a tool outside the page puts in, such as a browser test.
- **A `<label>` now switches and names an `nldd-checkbox` and an `nldd-switch`**, with `for` or around it. A click on it did nothing, and a screen reader did not hear its text. If your app switched the control itself from a click on the label, remove that, or it switches twice. `nldd lint` accepts such a label as the name of a switch.
- **`focus()` on an `nldd-link` focuses the link**, also when the `<a>` in it is your own. It did nothing, so an app could not bring focus back to a link.
- **`focus()` on an `nldd-radio-button` or `nldd-radio-button-field` works right after it is put in the page**, as on the other controls. Before its first render it did nothing.
- **An `nldd-term` leaves no gap before the punctuation after it.** A space showed there, as in "laag ?".
- **The track of `nldd-step-cell` runs on between rows that do not end on a whole pixel.** Chromium drew a light seam there, also at a `level="none"` row.
- **An empty translation for the status of `nldd-step-cell` leaves out the comma after it too**, so a screen reader hears only the row.
- **An `nldd-list` that gets rows while it is out of the document no longer throws `Maximum call stack size exceeded`.** This happened with rows parsed in a `<template>`, such as the next page of a long list. The new rows also follow a later change of `type` or `appearance`. Upgrading the rows yourself before you add them is no longer needed.
- **The rows of an `nldd-list` with `type="tree"`, `listbox` or `radiogroup` keep their role when the list moves in the document.** They became a `listitem`, so a screen reader announced the wrong thing.
- **A closed `nldd-menu` no longer makes the area around it scroll in Safari.** In an element that scrolls, such as a wide table, Safari kept counting the height of the menu after it closed, which left an empty space to scroll through.
- **An `nldd-file-field` keeps the same room above and below its text when the text wraps.** At some widths the field kept a line free for a text it never shows, such as the one of a field for several files.

## [0.35.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.34.0...v0.35.0) (2026-12-26)

### Highlights

- **Themes and colors have clearer names, all in one place.** Every stylesheet is under `@nldd/design-system/styles`, with a name that says what is in it: `theme-base` for the tokens, `themes/geel` for a theme, `colors/accent` and `colors/neutral` for the color scales. Gray has one name in an app, `neutral`, and it follows the theme. `@nldd/design-system/styles` and `/styles/open-font` stay the same, so an app that imports only those has nothing to change there. What does change, with the details under Breaking:
  - A theme you import: `themes/geel.css` becomes `styles/themes/geel`.
  - The tokens on their own: `styles/variables` becomes `styles/theme-base`.
  - `--primitives-color-coolgray-*` in your CSS becomes `--primitives-color-neutral-*`. `nldd lint --fix` does this for you.
  - A path into `dist/css`, in a template or a Dockerfile: several files moved.
- **A new icon: `brain`.** `icon="brain"` now shows this icon instead of `head-profile-with-brain`, which it was an alias of. For the head with a brain in it, use `head-profile-with-brain`, `mind` or `cognition`.

### Breaking

- **`coolgray` is gone: use `neutral`.** Coolgray was the gray of the default theme only, so CSS that read it kept that gray under every other theme. `--primitives-color-neutral-*` has the same values in the default theme and follows the theme in the others. `nldd lint` reports each of these as `token-not-found` and `--fix` renames it: `--primitives-color-coolgray-0`, `--primitives-color-coolgray-25`, `--primitives-color-coolgray-50`, `--primitives-color-coolgray-75`, `--primitives-color-coolgray-100`, `--primitives-color-coolgray-150`, `--primitives-color-coolgray-200`, `--primitives-color-coolgray-250`, `--primitives-color-coolgray-300`, `--primitives-color-coolgray-350`, `--primitives-color-coolgray-400`, `--primitives-color-coolgray-450`, `--primitives-color-coolgray-500`, `--primitives-color-coolgray-550`, `--primitives-color-coolgray-600`, `--primitives-color-coolgray-650`, `--primitives-color-coolgray-700`, `--primitives-color-coolgray-750`, `--primitives-color-coolgray-800`, `--primitives-color-coolgray-850`, `--primitives-color-coolgray-900`, `--primitives-color-coolgray-925`, `--primitives-color-coolgray-950`, `--primitives-color-coolgray-975`, `--primitives-color-coolgray-1000`. A name in a script, such as `getPropertyValue('--primitives-color-coolgray-400')`, is not found: search for `coolgray` there.
- **`--primitives-color-reference-coolgray` is gone**, without a successor. For a gray, use a step of `--primitives-color-neutral-*`.
- **`@nldd/design-system/styles/variables` is now `@nldd/design-system/styles/theme-base`**: every token, with lintblauw as the default theme. The variables in it keep their names. A build stops on the old path, and `nldd lint` of the latest version reports it as `package-path-not-found`.
- **`@nldd/design-system/styles/tokens` is gone.** It was the tokens with RijksSans and JetBrains Mono. Import `@nldd/design-system/styles`, or `styles/theme-base`, `styles/fonts/rijksoverheid` and `styles/fonts/jetbrains-mono`. A build stops on the old path, and `nldd lint` of the latest version reports it as `package-path-not-found`.
- **`@nldd/design-system/styles/system-font` is gone**, earlier than the 1 March 2027 it was announced for. `@nldd/design-system/styles/open-font` is the same stylesheet. A build stops on the old path, and `nldd lint` of the latest version reports it as `package-path-not-found`.
- **The themes are now under `/styles`, as every other stylesheet**: `@nldd/design-system/themes/geel.css` is `@nldd/design-system/styles/themes/geel`, without `.css`, and `@nldd/design-system/themes` is `@nldd/design-system/styles/themes/all`. A build stops on the old path, and `nldd lint` of the latest version reports it as `package-path-not-found`.
- **The files in `dist/css` moved**, for a template or a Dockerfile that reads them by path. `variables.css` is `theme-base.css`, `tokens.css` is gone, `themes.css` is `themes/all.css`, `colors.generated.css` is `colors/accent.generated.css`, `document-reset.css` and `fouc.css` are `document/reset.css` and `document/fouc.css`, and `rijksoverheid-fonts.css`, `inter-font.css` and `jetbrains-mono-font.css` are `fonts/rijksoverheid.css`, `fonts/inter.css` and `fonts/jetbrains-mono.css`. `global.css`, `global-open-font.css` and `themes/geel.css` stay where they are. The old names came back in a later release, next to the new ones: on the latest version you have nothing to change. On a version without them, `nldd lint` of that version or later reports the path as `package-path-not-found`.

### Added

- **The color scales have exports of their own**, for a build that generates its own tokens from them, such as a static site. `@nldd/design-system/styles/colors/accent` has the accent scale of every theme, and `@nldd/design-system/styles/colors/neutral` the gray of every theme, as `--primitives-color-geel-neutral-*`. An app needs neither: `@nldd/design-system/styles/theme-base` includes the accent scales, and `--primitives-color-neutral-*` is the gray of the theme that is active.
- **Each font has an export of its own**: `@nldd/design-system/styles/fonts/rijksoverheid`, `/inter` and `/jetbrains-mono`. A site that picks stylesheets one by one can load `@nldd/design-system/styles/theme-base` with the fonts it may use. RijksSans is only for publications of the Rijksoverheid; Inter is for everything else.
- **`@nldd/design-system/styles/form`** is the stylesheet of `nldd-form`, the space between its fields, for a site that picks stylesheets one by one. `@nldd/design-system/styles` already includes it.
- **`@nldd/design-system/styles/reset`** is the starting point of the page itself, for a site that picks stylesheets one by one: no margin around an `nldd-shell`, the body font for text of your own in it, and no enlarged text in Safari on a phone in landscape. It is not a normalizer: headings, lists and controls stay as the browser has them. It is in `@layer reset`, so CSS of your own that is in no layer wins. `@nldd/design-system/styles` already includes it.
- **Every stylesheet has a type**, so TypeScript knows `import '@nldd/design-system/styles'` when it checks side-effect imports (`noUncheckedSideEffectImports`). A `declare module '@nldd/design-system/styles'` of your own can go.

## [0.34.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.33.0...v0.34.0) (2026-12-24)

### Highlights

- **Components for a conversation, and two patterns that put them together.** `nldd-messenger` is a conversation with the field under it: an `nldd-message-list` that scrolls and an `nldd-message-composer` that stays in view. `nldd-message` is one message, as a bubble or plain, with a fixed set of actions and reactions, `nldd-message-quote` the message it replies to, `nldd-message-list-marker` a moment, "Nieuw" or something that happened between the messages, and `nldd-attachment` a file or an image that goes with it. *Chat* is a conversation that fills the page, with versions for a team and an assistant. *Bericht sturen* puts a field under the messages on a page about something else.
- **An accessibility fix:** a screen reader hears the value of `nldd-progress-bar` and `nldd-progress-circle` as it shows, and the label once. See Fixed.
- **8 new icons:** `microphone-filled` (alias `microphone-on`), `arrow-turn-up-left` (alias `reply`), `arrow-turn-up-right` (alias `forward-message`), `app-window`, `phone-horn` (alias `phone`), `mobile`, and `bird` and `bird-light`.

### Breaking

- **`nldd-text-editor` is now `nldd-rich-text-editor`**, beside `nldd-rich-text`, which shows what it writes, as `nldd-code-editor` stands beside `nldd-code-viewer`. Beside `nldd-multi-line-text-field` the old name did not say what sets it apart: it writes formatted text. `nldd lint` reports the tag as `rich-text-editor-tag-renamed`, and `--fix` renames it with its import and its class. `text-editor-for` and `text-editor-command` are now `rich-text-editor-for` and `rich-text-editor-command` (`rich-text-editor-attributes-renamed`, also with `--fix`, which names the lines in scripts and stylesheets that still use them). The translation keys under `components.text-editor` moved with it, and so did the theme tokens, each to the same name under `--components-rich-text-editor-`: `--components-text-editor-drag-ghost-background-color`, `--components-text-editor-drop-cursor-color`, `--components-text-editor-link-badge-background-color`, `--components-text-editor-link-badge-content-color`, `--components-text-editor-link-badge-highlight-border-color`, `--components-text-editor-link-badge-is-active-background-color`, `--components-text-editor-link-badge-is-active-highlight-border-color`, `--components-text-editor-link-badge-is-hovered-background-color`, `--components-text-editor-link-badge-is-hovered-highlight-border-color`. A theme that sets them has to rename them: `nldd lint` reports only where the old names are read, names the new one there, and `--fix` renames it. The rules about the editor have new ids, and the old ones still work in a baseline or a suppression.
- **The TypeScript names of the editor changed with it**: `NLDDTextEditor` is `NLDDRichTextEditor`, and `TextEditorState` and the other types that start with `TextEditor` start with `RichTextEditor`. `ProgressBarSize` of `nldd-progress-bar` is `ProgressBarThickness`, after the attribute, and `CodeViewerCopyState` of `nldd-code-viewer` is gone. `nldd lint --fix` renames the class with the tag, but not the types: search your scripts for `TextEditorState` and the other `TextEditor` types, `ProgressBarSize` and `CodeViewerCopyState`.
- **`size` on `nldd-progress-bar` is now `thickness`**, the thickness of the bar. The values stay `sm`, `md` and `lg`. `nldd lint` reports `size` as `progress-bar-size-renamed`, and `--fix` renames it.
- **`accessible-label` is gone from `nldd-progress-bar` and `nldd-progress-circle`.** It did not name the bar, as it does on every other component: it replaced the value a screen reader hears, while the value in view stayed the same. A screen reader now hears the value as it shows, so `value-text` sets both, with the names and values of the segments before it where there are any, and `text` with `hide-text` gives a name without a label in view. `nldd lint` reports `accessible-label` on either as `progress-accessible-label-no-effect`.
- **The four tokens for a hovered and a pressed accent card are now surface tokens**, so every surface you can click takes the same colors: `--components-card-is-hovered-background-color`, `--components-card-is-hovered-border-color`, `--components-card-is-active-background-color` and `--components-card-is-active-border-color` are now `--semantics-surfaces-accent-tinted-is-hovered-background-color`, `-is-hovered-highlight-border-color`, `-is-active-background-color` and `-is-active-highlight-border-color`. The colors stay the same, except in dark mode in the themes `rood`, `robijnrood` and `oranje` (see Changed). A theme that sets them has to rename them: `nldd lint` reports only where the old names are read, names the new one there, and `--fix` renames it.
- **A sticky footer of `nldd-page` stands outside what scrolls, as its sticky header does**, so it stays still when Safari lets the page bounce past its end. This holds while the page scrolls in its pane; while the document scrolls the footer still bounces along. In its pane a swipe on the footer no longer scrolls the page, as on the toolbar of an app; a mouse wheel over it still does. A page with only `sticky-footer` no longer scrolls on the `nldd-page` element itself: read `scrollTarget` for the element that does. While the page scrolls in its pane, `--context-inset-bottom` no longer counts the footer, which covers none of the content.
- **An `nldd-toolbar` at size `sm` puts 4px between its controls instead of 8px**, so the smaller controls read as one row. At `md` and `lg` it stays 8px.
- **`horizontal-alignment` on `nldd-text` moves the text in the width it gets, not only within its own 40em.** In a wide area `center` left the text at the left, as the block that holds it stood there. In an area narrower than 40em nothing changes. In a row beside something else, `center` and `right` take the room the row has left.
- **Text in an input field has a line height of 1.5, as the text around it**, instead of 1.125. `--semantics-input-fields-md-text-font`, `-sm-` and `-xs-` now point to the `snug` fonts. A field on one line keeps its height and its text keeps its place; a field with more lines, such as `nldd-multi-line-text-field`, gets more room between its lines and grows with it: three rows are 13.5px higher at size `md`, and so is an `nldd-file-field` that is narrow enough to need two lines. An element of your own that uses these tokens gets the new line height too.

### Added

- **The icon aliases `system-color-mode` and `responsive`.** `system-color-mode` is `display`, beside `dark-mode` and `light-mode`, for the choice of a color mode that follows the system. `responsive` is `laptop-mobile`.
- **Text pasted into `nldd-rich-text-editor` keeps its formatting.** From a page, a mail or a document, its code, bold, italic, links, lists, quotes, headings and tables come in as Markdown, also a list from Word or Outlook, the formatting Google Docs writes in its styles and the boxes of a task list. Bold in a heading or a header cell, which shows bold of itself, goes. Before, the editor took only the plain text. A heading, quote, table or list pasted among text gets lines of its own, so the text around it stays out of it, a table pasted on an empty item stays in that item, and one cell of a spreadsheet comes in as its text. A link that would run comes in as its text, and an image that is only in the clipboard as its alt text, or in `nldd-message-composer` with `attachable` as a file it attaches. Code from a code editor comes in as it is, also with bold or italic in its colors, and so do text whose formatting says nothing more, all text in code and text pasted with Cmd/Ctrl+Shift+V. A code block keeps its lines, also from a site that writes each line as an element of its own, and leaves out a label or copy button next to the code. Line breaks in text that keeps them, as a message in a chat, stay lines. On a page that requires Trusted Types, allow the policy `nldd-design-system` in `trusted-types`; without it, pasted text comes in as plain text.
- **`focusAtEnd()` on `nldd-rich-text-editor`, `nldd-code-editor` and `nldd-multi-line-text-field`** focuses the field with the caret after the last character, for a field that opens with text to change, such as a message being edited. On `nldd-multi-line-text-field` it takes the options of `focus()`, such as `preventScroll`.
- **`nldd-messenger` is a conversation with the field under it**, in one frame: an `nldd-message-list` that scrolls and an `nldd-message-composer` in `footer` that stays in view. The list in it scrolls, also one that comes in through a slot of an element of your own. Only the messages scroll, so the page around them stays where it is as the conversation opens and messages come in, and the field stands still while Safari bounces the messages. Straight in an `nldd-page` it fills the page, without a frame, and while it is in view an `nldd-shell` around it keeps the document from bouncing, so Safari does not move the field along with the page; anywhere else, such as a section of a contact page, it is a block with a border, 640px high and never more than 80% of the screen. `height` takes another length, or `full`, and `appearance` is `simple`, `box-base` or `box-tinted`, as on `nldd-list`. On a tinted surface the bubbles of others take the base surface, so they stay visible. With `footer` empty it is a conversation you can only read. The app says what state the conversation is in, and the messenger shows it. While `reconnecting`, a line above the field says so, and sending keeps the text in the field: its `send` reaches no listener, not even `hx-trigger="send"` on the composer. After 10 seconds the line says it cannot connect, or what the app puts in `reconnecting-failed-text`, such as a phone number. Once the connection is back, the line says so for 3 seconds in the color of success. A `closed` conversation goes on elsewhere or has ended, with or without a field: the field makes way for `closed-text` (by default that you can no longer reply), with a button in the slot `closed` to take it up here again, and keeps its text for when it opens. Focus in the field goes to that button, or to the messages without one, and back to the field when `closed` goes, also when the app takes the button away with it. "Probeer opnieuw" under a message that did not arrive is gone in both states and comes back as they end, while editing and deleting it go on. A screen reader hears either line once, and again when the user sends or tries again while it holds. Six translation keys under `components.messenger`. On a low screen, such as a phone in landscape or a page zoomed in far, the messages and the field scroll as one. It is the same markup in every place.
- **`nldd-message-composer` is the field you write a message in, as in a chat.** Enter sends and Shift+Enter starts a new line; on a touch screen Enter is a new line and the button sends, as in the messaging apps there. It has a textarea of its own that grows with the text. Put an `nldd-rich-text-editor` in it for formatting and mentions, and it takes the textarea's place, with its controls in an `nldd-toolbar` in `slot="formatting-toolbar"`: the composer hands them to the editor and shows them above the text at size `sm` while there is text, or once the focus is in the text or the toolbar; a control such as the paperclip opens nothing. Empty and without focus, it is one row, as without an editor; `no-collapse` keeps it open, for a composer that does not stand at the bottom. With only the send button the text stays beside it until it would scroll there; with other controls, the text gets the full width once the toolbar shows, and the controls go in a row under it; without a toolbar, once the text does not fit on one line beside them. `nldd lint` warns about a toolbar left in the editor (`rich-text-editor-toolbar-goes-in-composer`), and about a size of its own on a control in `start`, `end` or `attachment-action`, which the composer sets to `sm` (`message-composer-button-size-no-effect`). Past ten rows, or 40% of the messenger, the text scrolls inside the editor. Controls go before the text in `start` and before the send button in `end`, and what belongs to the message (the message you reply to, suggestions) goes in `top`. With `attachable` you can add files, with a paperclip, by dropping them on the field (in an `nldd-messenger` anywhere on the conversation, unless it is `closed`) and by pasting them, such as a screenshot: all three fire `attach` with the files. Formatted text pasted in the plain field, from a page, a mail or a document, comes in as Markdown, which reads as plain text: a list stays a list, a link keeps its address, and no character gets a backslash. An image that comes with formatted text is attached too, named after the key `pasted-image-file-name` with the extension of its type (`afbeelding.png`, then `afbeelding-2.png`), with that name in its place in the text and its alt text in `alts` of the event. A control of your own in `attachment-action` takes the place of the paperclip and calls `showAttachmentPicker()`. The files go in `attachments` as `nldd-attachment`, in one row that scrolls sideways when they do not fit. The send button shows once there is text or a file. Sending fires `send` and empties the field; cancel the event to keep the text. With `waiting`, while an answer from an assistant is still coming in, the send button becomes a stop button that fires `stop` while the field is empty; what you write meanwhile you can still send. For half a second after it comes, a click of a mouse or a finger on it does nothing, so the second click of a double click on send does not stop the answer. `maxlength` sets the most characters a message may have: you can type and paste past it, the count shows under the field from 80% of the limit and turns red past it, and the press then sends nothing and says the limit. `invalid` with `error-text` is for a check of the app itself: a red border and the reason under the field, and nothing is sent until the app takes it away. `help-text`, or a slot of the same name for a line with a link, is a line under the field that stays, at the size of the reason and the count, such as that answers can be wrong. Fourteen translation keys under `components.message-composer`.
- **`nldd-message` is one message in a conversation.** A message has an `author`, a `datetime` (shown as the time, in the language of the page) and its text in the slot. A bubble has the time in it, at the bottom: on the last line where it fits, as in a chat app, and on a line of its own where it does not. `edited` puts "Bewerkt" before the time, in the bubble or in the header of a `plain` message, with the time in the corner when that header steps aside, and a screen reader hears it with the author. `deleted` says "Dit bericht is verwijderd" in place of the text, keeps the author and the time, and shows no actions, reactions, quote, attachments, footer or "Bewerkt"; take the text out as well, as it stays in the DOM. As a `bubble` (the default) it stands on a surface of its own, on the end side when `outgoing`, in a tint of the theme color or, in light mode in rood, robijnrood and oranje, a light gray (`--components-message-outgoing-background-color`, which a theme sets); as `plain` it stands without a surface under the name and the time, as in Slack and for the answer of an assistant. Set `variant` on the list for all its messages; one with a `variant` of its own wins. The message sizes its avatar, 32px on every screen. `ai` labels a message an AI wrote, `author-role` shows the role of its author beside the name, `busy` an answer that is still coming in, with three dots under the text until it is done, and `busy-text` what the assistant does meanwhile, beside the dots, which a screen reader in an `nldd-message-list` hears at most once every few seconds. A text of more than twenty lines folds, with "Toon meer" under it; `no-collapse` shows it whole. A `busy` message without text is someone who is typing: it opens as it comes, and with `hidden` it stays three seconds before it closes, so a pause does not make it come and go. The list skips a hidden message when it groups. `unsent` marks a message of the user that did not arrive: it stays in place with "Niet verstuurd" under it, or the reason in `error-text`, and buttons that fire `action` with `retry`, `edit` and `delete`, while its other actions and its reactions are hidden. `editing` turns a message into a field with its text, in its own place as in Slack and Mattermost, so what you were writing in the composer stays there: Enter or "Bewaar" fires `edit-save` with the text, Escape or "Annuleer" fires `edit-cancel`, and both take `editing` away. If your composer writes with an `nldd-rich-text-editor`, put the same editor in the slot `editor`: the message fills it with the text and edits in it, so a message is edited as it was written. A web address comes back between angle brackets, with `http://` before one that starts with `www.`. A bubble leaves 48px free on the other side, or a fifth of the width with two buttons beside it, and is never wider than 640px. What you can do with a message goes in `actions`, from a fixed set: `react`, `reply`, `copy`, `rate`, `retry`, `read-aloud`, `share`, `forward`, `edit` and `delete`. The message gives each its icon, its text and its place, so every app shows them alike and a translation takes them along. Beside a bubble, or over the top corner of a `plain` message on a fade of its surface so its text keeps its width, stands `react` as a button, as people react most, and a button with a menu for the rest, or the one other action itself when it can be a button (`reply`, `copy` or `retry`), as a menu of one is no choice, with `delete` in red at the bottom; your own actions are `nldd-menu-item`s in `menu`, above it. `show-actions` puts them in a row of four under the message instead, always in view, as under the answer of an assistant. Each fires `action` with its name, except `copy`: that copies the text itself, formatted text both as Markdown and with its formatting for an app like Word. Give the text as your app keeps it in `markdown`, and copying and editing start from that, instead of from what the message makes of its text. A message without text to read, such as an empty `nldd-rich-text` before an answer comes in, has nothing to copy, and the button comes as the text does. `read-aloud` reads the text with the voice of the browser, in the language of the message and one message at a time, and the menu item then stops it; cancel `action` to use a voice of your own. `react` opens six emoji beside its button, and `rate` keeps a thumb up or down in `rating`. The actions show on hover and focus, and on a touch screen after a tap on the message. A `plain` message lights up with them. The reactions go in `reactions`, a list of `{ emoji, count, mine, names }`: the message shows them in a row that overlaps the bottom edge of a bubble, with `react` each emoji a toggle button with its count (under a bubble from two, as most of those conversations are between two people) that joins in or takes the reaction back, with who gave it in a popover on interest, and a button at the end that opens the six emoji, except under your own bubble, where `react` beside it does. Without `react` each is a button that opens who gave it, and says that reacting is off. Choosing an emoji updates them. `reaction-popover` swaps in a popover of the app for both buttons to react. The sources of an answer go in `footer`. A `plain` message without an avatar shows the initials of its author, so every text starts in the same column. The text is an `nldd-rich-text`, so the line breaks, links and lists in it show, and a bubble is as wide as that text. A message loads its menu and its reactions only once it has them, so a conversation with only copy stays as small as one without actions. Forty-nine translation keys under `components.message`.
- **`nldd-message-list` is the conversation.** The list goes in an `nldd-messenger`, where it always scrolls, in the height the messenger gives it; elsewhere `scrollable` makes it scroll. On its own it grows with its messages and the page scrolls, for messages on a page about something else: it still groups, announces and goes to a quoted message, without the button to the latest or `load-more` near the top. It opens at the latest message, or at the marker for the new ones when they do not all fit, and stays at the latest as messages come in or an answer grows, stops at the start of a message of someone else that no longer fits, leaves you where you are when you scroll back, also when an image above you loads, shows a button to the latest once that is out of view, which says how many messages of others came in out of view and goes to the first of them, goes to a message you send yourself, and fires `load-more` near the top or while the messages all fit in it. With `loading-older` it shows an indicator above the first message while older messages come in, and it keeps your place when they are there. It sets `continued` on a message that follows one of the same author within five minutes, so the run reads as one. In a personal conversation between two people, `hide-authors` shows no name or avatar beside the bubbles, though a screen reader still hears the name. Where the name says enough, such as with one person or one team, `no-avatars` shows no avatar beside any message, and a plain message starts its text at the edge. A plain message that follows one of the same author shows its time over its top corner on hover, beside its actions. A screen reader hears a new message of someone else once, when it is complete, with who wrote it as the header says it, an AI and a role included, and nothing of what a conversation holds when it opens or of older messages that load. The list is one stop for Tab, at the newest message or the one the user was at last; the arrows, Home and End go from message to message, and Escape goes back to the message from what is in it. Its messages and markers are its own children: `nldd lint` warns about one inside another element (`message-list-no-other-children`), such as the host element of an Angular component, which the list does not group, announce or reach with the arrow keys. Four translation keys under `components.message-list`.
- **`nldd-message-quote` is the message a reply is to**: its `author` and its `text`, as plain text, on a small surface of its own with an edge on the start side as a blockquote has, cut off after two lines. In the slot `quote` of `nldd-message` it stands above the reply, and the message sets its `background` as it does for an attachment. In a bubble it fills the bubble; in a `plain` message it is as wide as what it says, up to the width of the text. With an `href` of `#` and the `id` of the message it quotes, such as `href="#message-42"`, it is a link, with a darker surface on hover: in an `nldd-message-list` a click scrolls to that message, puts the focus on it and rings it for a moment, and while it is not there yet the list fires `load-more` with its id in `detail.id` until it is. `goToMessage()` on the list does the same from your own code. While you write the reply, the same quote stands in `top` of `nldd-message-composer`, so what you see while writing is what the reply shows, and there `dismissible` gives it a cross that fires `dismiss` to stop the reply. A screen reader hears "Antwoord op" before the name and the whole text. Four translation keys under `components.message-quote`.
- **`nldd-message-list-marker` marks a point between the messages of an `nldd-message-list`**, after which the list starts a new run. `variant="moment"` is a moment it writes itself from `datetime`, in the language of the page: a date alone gives the day ("Vandaag", "Gisteren" or the date) on a line, a date and time the day and the time ("Vandaag 14:32") as centered text without a line, for where a conversation picks up after a pause. `variant="new"` is a line in the accent color with "Nieuw" above the first unread message. Both are a heading with `heading-level`. `variant="system"` is centered text without a line for what happened, such as "Noor Bakker is toegevoegd", with its time when it has one. `text` replaces what it writes. Five translation keys under `components.message-list-marker`.
- **`nldd-attachment` is a file or an image that goes with a message.** With `src` it is a square tile with a preview and the file name in a tooltip, with `supporting-text` after it, which a screen reader hears before the `alt` of the image; without it, or when the browser cannot show the image, a wider tile with the icon of the format, the name and `supporting-text`, such as its size. `background` is `tinted` on a base surface and `base` on a tinted one, each with the border that goes with it, and in a message the message sets it. `dismissible` adds a cross that stays in view, `loading` shows the upload with a circle that fills from `progress` (0 to 100) or turns while that is not known, and `invalid` says why it failed, with a button to try again when `retryable`. `describable` puts an ALT button on an image once it has uploaded, which opens a sheet with the image, its file name and a field for its `alt`, and fires `describe` on save. An image with `alt` that is not describable gets an ALT button too, which shows the text in a popover. `nldd lint` gives a hint for an image in a message without `alt` (`attachment-needs-alt`). In the `attachments` slot of `nldd-message-composer` it is a file you add, and the message can then go without text. In the slot of the same name of `nldd-message` it is a file that was sent: `href` opens it, with a darker surface on hover, and `size="lg"` shows one photo whole. In the chat pattern you can try it with a file of your own. Nineteen translation keys under `components.attachment`.
- **`--semantics-surfaces-{base,tinted,accent-tinted}-is-hovered-*` and `-is-active-*`** are the background and the edge of a surface you can click, while a pointer is over it and while it is pressed. They have the colors of a clickable `nldd-card`, which reads them now. Two of them existed already, `--semantics-surfaces-tinted-is-hovered-background-color` and `--semantics-surfaces-accent-tinted-is-hovered-background-color`, and get another color in dark mode (see Changed).
- **Two patterns for messages.** *Chat* puts the conversations in a sidebar and the conversation in an `nldd-messenger` that fills the page. There is a version as a block on a contact page, a version with a team that shows what reacting, replying, editing and deleting a message look like, a section on a lost connection, and a version with an assistant that has the question as a bubble, the answer plain with `ai`, `busy` while it comes in, sources, buttons and suggestions. *Bericht sturen* puts a field under the messages on a page about something else, such as an application, with a version with formatting.
- **`variant="popover"` on `nldd-menu` holds content of your own instead of items**, such as a row of buttons. It is a dialog for a screen reader and works as a menu otherwise: as a submenu beside its item, sliding in with a back button on a phone, and beside its button on its own. Its content keeps the arrow keys; `close()` closes the whole stack after a choice.
- **`width="fit-content"` on `nldd-rich-text` makes it as wide as the text in it**, and no wider than its parent, for a surface that follows its text such as a bubble. With a component in it that measures itself, such as an `nldd-table` or `nldd-list`, it keeps the full width.
- **`text-align` on `nldd-text` aligns the lines within the block**, apart from where the block stands: `horizontal-alignment="center" text-align="left"` puts a longer text in the middle with every line starting at the same edge. Unset it follows `horizontal-alignment`.
- **`max-rows` on `nldd-rich-text-editor` and `nldd-multi-line-text-field` stops them growing at that many rows**: past them the text scrolls inside the field, and fades at the edge where more text waits. In the editor the toolbar stays in view above it. Below `rows` it wins, and the field starts at `max-rows`. Without it both grow with their text, as before.
- **`grow` on `nldd-container` makes it take the room its parent has left**, such as the height of a short `nldd-page`, and `vertical-alignment` then places the children within it. A container only grows with it set; a section still grows by itself as the last one in a page.
- **`width` on `nldd-toggle-button`**, as on `nldd-button` and `nldd-icon-button`: `full` fills the container, such as a column of a grid, and any CSS length sets it. Without it the button is as wide as its content, as before.
- **`text` on `nldd-divider` puts a label in the middle of the rule**, and `color="accent"` gives the rule and the label the accent color: "Afgerond" above what is done, "of" between two ways to sign in. Without `text` it is the plain rule it was. With a `heading-level` the label is a heading that looks the same, so a screen reader can jump to it; without one it is text, as "of" should be.
- **`enter-sends` on `nldd-rich-text-editor` makes Enter fire `send` instead of starting a new line**, for an editor that is a message field. Shift+Enter starts a new line and continues a list or a quote. Enter stays a new line in a code block, chooses in an open typeahead list, and is a new line on a touch screen. Cmd/Ctrl+Enter sends too, also from a code block and with a typeahead open, except on a task line, where it still checks the task. `nldd-message-composer` sets it on the editor in it, and `nldd-message` on the editor it edits with. What it sends is tidied. A link without an address sends its text: `[de aanvraag]()` becomes `de aanvraag`. A link without text sends its address: `<https://voorbeeld.nl>` with a scheme, `[/pad](/pad)` without, also while you are still typing that address. A bullet, a numbered item, a task, a heading or a quote without text goes, line and all, and so do empty lines at the start and the end. An item whose text the editor shows under it, also after an empty line, gets that text, and a task keeps its box. A `-` or `1.` typed on its own, without a space, goes as text, so it shows as it was typed. While you type they stay, and `value` keeps them until the send.
- **`tooltip-placement` on `nldd-icon-button` passes `placement` to its tooltip**, for a button with something below it that the tooltip would cover.
- **A design guideline on AI: say on every answer that an AI wrote it**, not only the first, and give an assistant no human name or face. The AI Act (article 50) asks for it too.
- **`hide-text` on `nldd-progress-bar` and `nldd-progress-circle` keeps the label out of view**, and `text` stays the name a screen reader hears, as on `nldd-activity-indicator` with `show-text` left off. The label stays in view by default, as before.
- **`thickness` on `nldd-progress-circle` sets the thickness of its line.** `sm` draws it as thin as that of `nldd-activity-indicator`, a twelfth of the size, for a circle that takes the place of one, such as on a file that uploads. `md`, the default, is the line it had and grows from 3px at 16 to 8px at 96. `icon-aligned` draws the ring at 5/6 of its size, as the indicator and an `icon-aligned` `nldd-avatar` sit, so it lines up with an icon on the same grid.

### Changed

- **On macOS `nldd-keyboard-shortcut` shows Return, Tab, Escape, Backspace, Delete and the arrows as symbols** (↩ ⇥ ⎋ ⌫ ⌦ ↑ ↓ ← →), as a macOS menu does and as the modifiers already did: `Cmd+Enter` reads ⌘↩. Backspace and Delete are the names of `event.key`, so Backspace is ⌫, the key a Mac calls Delete, and Delete is ⌦. A screen reader hears the name as macOS has it, such as Return or Delete for ⌫. On Windows and Linux the keys stay as written.
- **A long file name in `nldd-file-field` gives way at its start: its last eight characters and the extension stay in view.** It used to keep as many characters of the start as of the end. On one line CSS now does the cut, so a field no longer measures its name there.
- **`microphone-on` shows the filled microphone**, one that listens, beside `microphone-off`. It was an alias of `microphone`, which stays the line drawing.
- **`app` shows the drawing of `app-window`**, of which it is now an alias, so `icon="app"` keeps working.
- **`radar` is redrawn with square line ends**, as the style guide asks: the two arcs end square instead of round. The name and its alias `monitoring` stay the same.
- **`nldd-menu` without submenus keeps its `placement` on a phone**, and flips when it does not fit: a `left` or `right` that has the width on neither side goes below or above. It took the side with the most room there, which only a menu with submenus needs, so the levels that slide in stay in one place.
- **The hint `page-content-goes-in-section` accepts an `nldd-container` directly in an `nldd-page`.** A section sets the reading width, the margins and the surface; a container leaves the space to you, as in a pane of an application, a sheet or a popover. A suppression of it on a container can go, and `nldd lint` names each one.
- **A closed `nldd-popover` no longer listens on the document.** It adds its listeners as it opens and takes them away once it is closed, so a page with many popovers, such as one in each reaction under a message, pays nothing for those that are closed.
- **The toolbar of `nldd-rich-text-editor` has no line under it any more.** The room under it already sets it apart from the text. While it sticks to the top as the page scrolls, the text fades under it instead of running into a line.
- **In dark mode the title bar of `nldd-accordion-item`, a neutral or accent `nldd-admonition` and `<details>` in `nldd-rich-text` gets lighter on hover instead of darker**, as a clickable `nldd-card` does. `--semantics-surfaces-tinted-is-hovered-background-color` goes from `neutral-50` to `neutral-100` there, and the accent one from `accent-50` to `accent-100`. In light mode nothing changes.
- **In the themes `rood`, `robijnrood` and `oranje` a clickable `nldd-card` with `background="accent-tinted"` stays gray in dark mode on hover and press**, as it does at rest and in light mode. It turned the color of the theme, close to that of a critical message.
- **A space typed first in bold, italic, a strike or a highlight in `nldd-rich-text-editor` goes away where a space or the start of a line is before it already.** It went out in front of the marks, which gave two spaces there.

### Fixed

- **`nldd-rich-text-editor` and `nldd-code-editor` fire `input` once per change, with the text in `detail.value`.** The native `input` of the text came out as well, without a value, so a listener that read `event.detail.value` got `undefined` after every key.
- **An emoji in the `text` of `nldd-button`, `nldd-toggle-button` and `nldd-tag` stands in the middle in Chrome on a Retina display.** Chrome reserves more width for a small emoji than it draws, so it stood 2px to the left. It is now as large in Chrome as in Safari too. An emoji you put in a slot stays as the browser draws it.
- **The button of an `nldd-menu` opens it again with Enter or Space after the menu closed without a `toggle`**, as when the menu moved in the page while open. The button kept saying it was open, and only a click with the mouse set that right.
- **An `nldd-menu` that Safari closed without a `toggle`, such as when a modal dialog opens, stops following its button at the next press.** It kept positioning itself and listening for presses on the page, and a next open did that twice. With a submenu open, its button no longer did anything; now it opens the menu again.
- **`nldd-slider` writes its numbers in Dutch on a page in a language the browser cannot format**, such as `fy` or `pap-AW`. It took the language of the browser, so a Frisian page in an English browser showed "1,234.5".
- **Only the close button of a title bar closes a sheet of `nldd-navigation-split-view`, the inspector or the primary sidebar.** Any `dismiss` in the sheet closed it, so removing a token or closing a banner in it closed the whole sheet.
- **A menu or popover that `popovertarget` on `nldd-button`, `nldd-icon-button` or a segment of `nldd-list-item` opens stays tied to that button when the button moves in the page.** The button let go of it on the move and took it back only at its next render, so until then the overlay had no link back to its button.
- **A sheet with `nldd-page` and `sticky-header` keeps the room for its header when it opens a second time.** Closed, the page measured its header as 0 high and kept that as its full height. When the sheet then opened scrolled, as Safari does to reach a focused field, the content started under the header and the title of an anchored `nldd-top-title-bar` stayed behind it.
- **`nldd-toggle-button` is as tall as the button in it**, as `nldd-button` and `nldd-icon-button` are. Its host was `inline-block`, so the line it stood on made it 3px taller than the button, which then sat lower than a button beside it. In a flex row that stretches its children it now stretches along, as `nldd-button` does.
- **`focus()` on an `nldd-multi-line-text-field` that was just put in the page works**, as on the other fields. Before its first render there was nothing to focus yet, and the call was lost.
- **`nldd-multi-line-text-field` shows the text your app keeps when it refuses what is typed**, by setting `value` back in `input`. The typed text stayed in view. With `counter` it also takes `null` or `undefined` as no text, as a framework can have none yet, instead of failing to render, and without text it stays in the form data.
- **`nldd-rich-text-editor` and `nldd-code-editor` take a `value` of `null` or `undefined` as no text**, instead of an error in the console and a text that stays.
- **A code block in a list item you paste into `nldd-rich-text-editor` keeps its indent.** Each line under the item went to the column of its text, so the code lost its own indent, which in Python changes what it does. The lines under an item now move with it, and keep what they had more.
- **Numbered items under each other in `nldd-rich-text-editor` are one list, also those you add, indent or paste with `1)` under `1.`.** They take the number and the sign of the list they come to stand in. Before, the items kept their own sign, and Markdown read a new list there.
- **Bold, italic, a strike or a highlight in a task in `nldd-rich-text-editor` holds through a space you type**, as in a paragraph or a bullet. In a line that starts with `- [ ] ` it stopped at the first space, and only the first word came out bold.
- **Pressing code, bold or a strike twice in `nldd-rich-text-editor` takes the empty pair away again.** The second press put down another pair, and for code those four backticks made a code block. A press right after a piece formatted that way starts a new one after a space, as a pair against it broke it, and that space goes with the pair when you leave it empty. Taking away code with two backticks around it takes both away, not one on each side.
- **An empty pair of bold, italic, code or a strike in `nldd-rich-text-editor` goes away once the caret leaves it, also two inside each other and also code, and so does a link from the link button that got neither text nor address.** Backspace or Delete with the caret in one takes it away, the innermost first, with the space the press put beside it. A pair with only spaces and other empty pairs in it goes too, and a line break in it stays. Undo brings one back with the caret in it, also after a redo, a second press or a Backspace right after it took it away, and a space typed first goes before it as after a press. An editor taken out of the page lets go of its pairs first, as it would not know them when it comes back, and a `readonly` or `disabled` one keeps them. Before, only the last pair went, and only when it was not code.
- **A press on bold, italic, code or a strike in `nldd-rich-text-editor` with the caret right before a run of it starts a new one there**, with a space before that run, as the toolbar shows the button off there. It took the formatting off the run after the caret instead.
- **Enter in `nldd-rich-text-editor` does not break the line while a list of suggestions is in view**, such as for a mention. From the second letter on, while the answer of the app was on its way, Enter did nothing with the list and started a new line. The list also closes as soon as the text goes on past what you search for, such as a space after `@sam`, instead of when the app answers.
- **`nldd-rich-text-editor` says "Niets gevonden" no longer after the list of suggestions was closed**, such as with Escape or as the focus left, when the answer of the app came in later.
- **The suggestions in `nldd-rich-text-editor` come back after your source failed or gave no answer**, at the next letter. Before, there were none until the user left the word.
- **`nldd-rich-text-editor` closes its suggestions when it becomes `readonly` or `disabled`.** A choice from the open list was still written into the text.
- **`nldd-rich-text-editor` and `nldd-code-editor` keep the caret where it was when they are moved in the page**, such as by a framework that redraws a list. It went to the start of the text.
- **`nldd-rich-text-editor` and `nldd-code-editor` show a `value` your app sets while they are out of the page**, once they are back. They showed the text they had, while the form sent the new one.
- **The placeholder of `nldd-rich-text-editor` no longer makes the field taller.** It takes the lines of `rows`, and ends in an ellipsis when it does not fit. A long placeholder in a narrow field made it two lines high.
- **The text you drag in `nldd-rich-text-editor` shows beside the pointer, also in a sheet.** The copy that follows the pointer took its place from a sheet that slides in, and a scroller around the editor cut it off.
- **Escape with text selected in `nldd-rich-text-editor` or `nldd-code-editor` reaches what is around it**, such as a sheet that closes on it. The editor took the first press to drop the selection.
- **`nldd-top-title-bar` with `collapse-anchor` follows its `nldd-page` when that scrolls in another element.** A bar that was there before its page had rendered, or in a page that got `sticky-header` or `sticky-footer` later, listened to an element that no longer scrolled, and did not turn compact.
- **`nldd-multi-line-text-field` with `counter` says "Maximaal aantal tekens bereikt" at its `maxlength`**, not "Nog 0 tekens". It comes with the key `components.multi-line-text-field.limit-reached-text`.
- **The more menu of `nldd-toolbar`, `nldd-menu-bar` and `nldd-document-tab-bar` opens from its button after the bar moved in the page**, such as a teleport or a list that reorders. The bar made a new menu but tied it to its button only at its next render, so until then the button opened nothing.
- **`nldd-icon-button` with `width="full"` is as high as without.** Its button stood on a line of text and got a pixel of room under it, so a row with it grew by that pixel.
- **A screen reader hears the value of `nldd-progress-bar` and `nldd-progress-circle` as it shows, and the label once.** With `value-text="350 GB van 500 GB"` it heard "70% voltooid", and with `value-format="fraction"` it heard a percentage too; a fraction now reads "2 van 3 voltooid". The label and the value in view were read a second time beside the bar. It comes with the keys `components.progress-bar.fraction-text` and `components.progress-circle.fraction-text`.
- **A tooltip shows on focus only after the keyboard.** After a mouse or a finger it opened when focus came back to its button, such as when the popover or menu of that button closed, while the user had just used it. Hovering shows it as before. Home, End, Page Up and Page Down count as the keyboard too, so the tooltip of the segment or tab they go to shows.
- **A popover in the `interest` slot or behind `interestfor` of `nldd-button`, `nldd-icon-button`, `nldd-toggle-button` or `nldd-link` no longer flashes open on a click in Chrome.** Chrome focuses a button as it is pressed, and that focus opened the popover before the click closed it again. It opens on focus after the keyboard, as a tooltip does.
- **Tab past the last item of a submenu of `nldd-menu` closes every menu and goes on after the control that opened them**, and Shift+Tab before the first item goes back to that control, as from the menu itself. On a phone, where the submenu slides over, Shift+Tab reaches its back button first. The focus went to the next item of the menu around it, or on a narrow screen to the page, with the submenu still open.
- **An `nldd-tooltip` whose `timing` turns from `never` to another value while the keyboard is on its trigger shows**, as focus coming there would show it. Before, it had missed the focus and stayed away. `never` forgets everything, an Escape too.
- **`nldd-popover` opens as a bottom sheet at the bottom of the screen after it was closed beside its trigger and the window became narrow.** It used to show where it stood beside its trigger until it moved into place.
- **A centered `nldd-popover` that gets `bottom` or `right` while open goes to that edge.** It used to keep `top: 50%` or `left: 50%` and stay in the middle.
- **`nldd-multi-line-text-field`, `nldd-menu`, `nldd-popover` and `nldd-sidebar-section` drop the fade at their edge once the content fits again.** Scrolled down and then shortened, as when a list in a popover is filtered, the top stayed faded with nothing left to scroll.
- **"Gekopieerd" on the copy button of `nldd-code-viewer` goes when the window resizes**, as it does on a scroll. After a click the button keeps focus, so the notice stayed while the page moved under it.
- **`nldd-code-viewer` and `nldd-rich-text-editor` leave out their copy button in an iframe that may not copy.** Chromium refuses that in an iframe of another site, and the button could only say "Kopiëren mislukt". Set `allow="clipboard-write"` on the iframe to have the button there.
- **`--context-scroll-mode` set on `nldd-shell` now overrides the mode the shell derives.** It was documented, but the shell wrote its own value over it. Set `nested` to let the page scroll instead of the document, in a media query when it differs by width.
- **The control for text highlight of `nldd-rich-text-editor` turns off when you set `no-text-highlight` on an editor that is already there.** It stayed on, while its command did nothing.
- **Turning bold off again in an empty `nldd-rich-text-editor` with `syntax="hidden"` no longer flashes a line across it.** The empty marks `****` also read as a divider, and that showed while the toolbar button was pressed.
- **A `<template>` among the children of `nldd-title`, `nldd-title-cell`, `nldd-text-cell` and `nldd-avatar-group` no longer changes what they show.** Alpine leaves its `<template x-for>` and `x-if` in the page, beside what it renders. A title or cell then hid its `text`, and the group counted the template as an avatar. `nldd lint` in the browser no longer reports such a template there, nor in `nldd-list-item`, `nldd-split-button`, `nldd-checkbox-field` and `nldd-bar-split-view`. The linter on source already passed over it.

## [0.33.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.32.1...v0.33.0) (2026-12-09)

### Highlights

- **Forms are a pattern group of their own.** The form pattern became an overview that helps you pick a shape by how the form is built, with five patterns under it: on one page, with sections, with a step bar (2 to 7 steps), with a step list (more than 7) and with subpages in a sidebar. Four more cover the parts forms share: the start (what someone needs and what you already know), an address (looked up from postcode and house number), the summary before sending and the confirmation after it. Each comes with markup, the reasons behind it and a page in the `nldd-design-build` skill.

### Breaking

- **The `highlight` command of `nldd-text-editor` is now `textHighlight`.** In the editor "highlight" also meant the border of a token, the chosen row of the typeahead and the colors of code; this one marks the text, as text highlight does in a word processor. The old name does nothing. `nldd lint` reports a control with `text-editor-command="highlight"` as `text-editor-command-renamed`, and `--fix` changes it.
- **`toggleHighlight()` on `nldd-text-editor` is now `toggleTextHighlight()`, and `getState().active.highlight` is `active.textHighlight`.** No rule: the linter reads markup, not the calls and reads in your scripts. Search them for `toggleHighlight` and `.highlight`.
- **`show-item-labels` on `nldd-toolbar` and `label` on `nldd-toolbar-item` are gone.** No app used them, and `size="lg"` already puts the label of an `nldd-icon-button` under its icon, as it does for the overflow button. Both attributes do nothing now. `nldd lint` reports them as `toolbar-show-item-labels-no-effect`, and `--fix` removes them.

### Added

- **`nldd-form-field-row` puts short fields side by side that answer one question together**, such as postcode and house number. Each field is an `nldd-form-field` with its own label above its box. The validation lists and help text are children of the row and stand under it, so a narrow field never has to hold a long message: with `for` they are about the control with that id, without it about the row as a whole. Under a heading the row needs no label; with a `label` it is a group named by it. In a form with `label-alignment` the label of the row takes the column, and the fields keep their labels on top. Replace an `nldd-form-field group` around a postcode and a house number with a row, so each box gets a visible label.
- **`nldd-step-cell` says its status to assistive tech.** The dot showed how far along a step is in color and shape only. The cell now reads "Afgerond", "Huidige stap" or "Nog te doen" in front of the row, the same words as `nldd-step-bar`, and hides the number or icon in the dot, which the list already conveys. A `level="none"` row says nothing. Remove a visible "Afgerond" you put beside a step for this reason, or a screen reader hears it twice. Three translation keys under `components.step-cell`.
- **A `chevron-down` in a `disclosure` segment of `nldd-list-item-segment` flips to point up while the row is open**, as on an accordion. Use it for a chevron at the end of a row; a `chevron-right` before the row's content still turns a quarter, as in a tree.
- **`no-text-highlight` on `nldd-text-editor` turns `==text highlight==` off**, for a field whose markdown renderer does not read it. `==` is plain text then, and a control for `textHighlight` is disabled.
- **Seven icon aliases, the names the Figma library already used**: `cloud-download` and `cloud-upload` for the clouds with an arrow, `image-slash`, `database-slash`, `plugin-filled`, `identity-card` and `invisible`.

### Changed

- **The status icons of `nldd-inline-dialog` and `nldd-notification` take the color of the surface they are on**, as `nldd-icon` with `color="success"` does: success, warning and critical read `--context-content-success-color` and its siblings. They had a lighter color of their own, so the green of a success dialog differed from a success icon beside it. On a plain surface they are a step darker now.
- **Six icons are redrawn with square line ends**, as the style guide asks: `lightbulb`, `lightbulb-circle`, `lightbulb-circle-filled`, `slider-horizontal-3`, `desk-with-screen` and `calendar-event`, whose square also has rounded corners now. The names stay the same.
- **`nldd-form-actions` stacks what you put in it, top to bottom.** So a short note can stand under the button group, such as one that says the form keeps what was filled in. Two buttons placed straight in it, without a group, now stack too; put them in an `nldd-button-group`, as `form-actions-needs-button-group` already hints.

### Fixed

- **A current `nldd-step-cell` with `line="auto"` set after it rendered draws the track below it as still ahead.** The styles only knew `auto` as a missing attribute, so writing it back, as you do when a group collapses, left the track below the dot colored as covered.
- **The line of an `nldd-step-cell` no longer carries the fill of a highlighted row one pixel past its edge.** The line runs on through the divider space below the row so the track stays whole, and the ring around it, in the color of the row, ran on with it.
- **An `nldd-list-item-segment` without `href`, `button` or `checkbox` no longer lights up when pressed.** It showed the pressed fill while nothing happened, for example on the part of a row beside its disclosure button. A press there now does what it does on any text, so you can select it. In a listbox every segment still presses with the option.
- **Tab from the text of an `nldd-text-editor` to the open badge of a `[text](url)` link keeps the focus on the badge again.** Since 0.31.0 the focus fell to the page: moving it to the badge counted as leaving the editor, the link's marks hid, and the badge was drawn anew without the focus. Focus on the badge now counts as being in the editor, so the marks stay in view while you are on it.
- **`==` inside a word no longer opens a highlight in `nldd-text-editor`.** It opens and closes as `_` does, so `a==b` stays text. Marking a selection that starts or ends inside a word marks the whole word, as `==` around part of a word would not read.

## [0.32.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.32.0...v0.32.1) (2026-12-06)

### Added

- **`form` and `labels` on every form field**, as on a native input: the form the field belongs to, by nesting or by its `form` attribute, and the `<label>` elements that point at it. They complete the constraint API that came in 0.32.0.
- **`counter` on `nldd-multi-line-text-field`.** With `maxlength`, the field shows how many characters are left, at the bottom right or to the left of the button. You may type past the limit: the count then says how many are too many, and the field is invalid with `tooLong` until the text is short enough. A screen reader hears the limit with the field, and the count when typing pauses, from 80% of the limit. Without `counter`, `maxlength` still stops typing at the limit, as on a native textarea. Six translation keys under `components.multi-line-text-field`.
- **`value` on `nldd-radio-button-group`.** It reads the value of the checked field, or `''`, and setting it checks the field with that value, as `value` does on the radios of a native form. It fires no `change`. A value set before the fields are there waits for them.
- **`nldd-token-field` tells a screen reader what was added or removed.** The input is empty again after either, so nothing said what happened. It now reads "Nederland toegevoegd" or "België verwijderd", by the token's label. A `values` set by the app is not announced. Two translation keys: `components.token-field.added-text` and `components.token-field.removed-text`.

### Changed

- **`nldd-multi-line-text-field` fades its text at an edge where more is to scroll.** A field that scrolls cut its last line in half against the count or the button. The text now fades out at the bottom while there is more below, and at the top once you have scrolled, as in a menu. The resize grip stays visible.
- **`nldd-menu` listens on the document only while it needs to.** A closed menu no longer keeps a click listener on the document, which matters on a page with many menus.

### Fixed

- **A page link of `nldd-pagination` opens in a new tab with Cmd or Ctrl.** With `href-pattern` every click on a page went through the component, so Cmd-click, Ctrl-click and Shift-click opened the page in the same tab. A click with a modifier is now left to the browser, without `page-change`.
- **The text of an `expandable` `nldd-button` is centered in a stacked `nldd-button-group`.** The room for the chevron was only kept on both sides with `width="full"`, so in a group that stretches its buttons the text and icon stood off to the left. The button now centers its content however it is stretched.
- **The square ends of the `nldd-slider` track no longer show beside the thumb at the minimum or maximum.** Since the track got square corners, its corners stuck out past the round thumb at either end. An end is now cut by a pixel while a thumb is on it, so the track keeps its full length everywhere else.
- **Focus goes back to the menu's button when an overlay opened from a menu item closes.** A sheet or dialog that opened while the chosen item still blinked, from a `select` handler or a fast server, remembered the item. By the time it closed, the menu was closed too, and focus fell to the page, so the next Tab started at the top. It now remembers the button that opened the menu.
- **`nldd-combo-box` picks the right option after the page replaces them while it is open.** With `no-filter` and options from a server search, none of the new options was highlighted, so Enter chose nothing, closed the menu and cleared what you typed. The first new option is now highlighted, as it is when the list opens.
- **`nldd-toolbar` measures again when a text inside an item gets longer.** A count that arrives later on a tab in a `nldd-tab-bar` made the tabs cut off their text, and none went to the tab bar's menu. The toolbar now gives the item the room it needs, or moves tabs to the menu when there is none.

## [0.32.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.31.0...v0.32.0) (2026-12-04)

### Highlights

- **Corners are square.** Surfaces, controls, fields, menus, tooltips, tracks and tiles have square corners now. What is round by its shape stays round: the switch, the radio button, an avatar, a badge, the thumb of a slider and the markers of a step bar. Every `--primitives-corner-radius-*` from `xxs` to `xxxl` is `0px`.

### Breaking

- **Corners are square by default.** No rule: the corner tokens keep their names and get `0px`, so nothing in an app is wrong, it only looks different.
- **A pane of `nldd-bar-split-view` now takes `hide-below` and `hide-above`, the same attributes as a cell, instead of `above`, `below` and `only`.** React drops an attribute that starts with "on" from a plain element, so `<div only="sm">` showed at every width. The values mean what they meant: `above="md"` is `hide-below="md"`, `below="md"` is `hide-above="md"`, and `only="md"` is `hide-below="md" hide-above="md"`. A pane also takes a length now, as a cell does: `hide-below="480px"` compares it with the width of the view. `nldd lint --fix` changes all three and reports them as `bar-split-view-visibility-renamed`. A pane with more than one kept only the one that counted, `only` before `above` and `above` before `below`, and the fix keeps that one and removes the others.
- **`layout` is gone from `nldd-hero`: `main-position` says where the content area stands and whether it overlaps.** The overlap has three positions of its own, `overlap-left` (the default), `overlap-center` and `overlap-right`; the eight positions on the image keep their names. `layout="contained"` with a position becomes that position, and without one `bottom-left`; `layout="overlap"` becomes the overlap position on the same side. `nldd lint` reports `layout` as `hero-layout-renamed`, which takes over the suppressions of `hero-corner-layout-no-effect`.
- **A hero with a `main-position` such as `top-right` and no `layout` now keeps its content area on the image.** No rule: the same markup is valid before and after, and only meant overlap because overlap was the default layout. Look up every `nldd-hero` with a `main-position` and no `layout`, and give it the overlap position on the same side (`top-right` and `right` become `overlap-right`) to keep it as it was.
- **`shape` on `nldd-image` is `rectangle` or `circle`; `square` and `rounded` are gone.** With square corners by default the two looked the same. `rectangle`, the default, takes the new `--semantics-images-corner-radius`, as an image in `nldd-rich-text` does. `nldd lint` reports the old values as `image-shape-renamed`, and `--fix` changes them.
- **`--semantics-tiles-corner-radius` is now `--semantics-tiles-corner-ratio`, a number instead of a percentage.** It is `0` now that corners are square; `0.2` gives the corner of a fifth it had. `nldd-keyboard-shortcut` takes its corner from it too, as that part of its height, so one number sets the tile of `nldd-icon`, the organization `nldd-avatar` and the keycap. `nldd lint` reports the old name as `token-not-found`.

### Added

- **`--semantics-images-corner-radius`**, the corner of `nldd-image` and of an image in `nldd-rich-text`. It points to `--primitives-corner-radius-md`, so it is square by default. Both took the corner of a control before.
- **`--semantics-tracks-corner-radius`, `--semantics-tracks-line-cap` and `--semantics-data-bars-corner-radius`**, so the rounding of tracks and data bars is set in one place. A track is the bar of `nldd-progress-bar` and `nldd-slider`, the compact bar of `nldd-step-bar`, and the arc of `nldd-progress-circle` and `nldd-activity-indicator`; a data bar is a segment of a `distribution` progress bar and a bar in the histogram of `nldd-slider`. Like every corner they are square by default: `0`, `butt` and `0`. The histogram bars take the radius of the distribution segments.
- **`validity`, `validationMessage`, `willValidate`, `checkValidity()` and `reportValidity()` on every form field**, as on a native input. The reference of `nldd-date-field` and `nldd-time-field` already pointed to `validity`, but the element did not have it. Now a filter without a submit can tell an empty date field from one with text that is no date: `field.validity.badInput` on `change`.

### Changed

- **`nldd-number-field` sizes its value itself: room for the longest number from `min` to `max`, and at least 56px.** It used to take the width a browser gives a native number input, which on an iPhone left about 36px for the digits beside two buttons of 34px. A field with `width` keeps the width you set.
- **An expandable `nldd-button` with a width keeps its label on the center line of the button.** The chevron stands at the edge, and the room it takes on the right is now on the left too, so a button with a chevron and one without stack with their labels aligned. With `horizontal-alignment` left or right, or without a width, nothing changes.
- **`corner` on `nldd-hero` works in every position.** With a content area that overlaps, the image takes the corner of the bottom position on its side, and the content area stays square, at its distance from the edge; a centered content area on the image gets its corner on the side of the corner of the image. Both heroes stayed rectangular before.
- **On sm and md the image of an `nldd-hero` runs to the edges of the page.** It stood within the page margin, which leaves little image on a small screen. The content area under it on sm, and a content area that overlaps on md, keeps the page margin from the edge; a content area on the image on md stands in its corner, with the page margin as padding on the side of the edge. Either way the content area lines up with the content of the page.
- **A content area of `nldd-hero` with `main-background="base"` has the highlight border of a card, with or without media.** Without media it had a line in the text color, and over an image the white content area ran into a white section below it without an edge.
- **A quote in `nldd-blockquote` and `nldd-rich-text` stands three quarters of a line from its border, and has no space on the right.** A whole line, about 34px, made the border read as a loose line in the margin; three quarters is about 26px. The distance now follows the quote itself, so a quote with `size="lg"` or a custom size keeps it in proportion, where it used to stay at the distance of a medium quote. On the right the space only made the quote narrower than the text around it: `nldd-blockquote` already limits its line length, and in `nldd-rich-text` the column does.
- **An `nldd-toolbar` with `size="sm"` has 8px between its items, as at md and lg.** At 6px two segmented controls side by side read as one.
- **On a narrow screen `nldd-top-navigation-bar` shows the ribbon without the wordmark.** Beside the ribbon a phone has room for only a few words per line, so an official name with its ministry under it took up to seven lines, more than the hero below it. The wordmark returns from md up, and a screen reader still hears it as the name of the logo.
- **The website title of `nldd-top-navigation-bar` is centered under the ribbon again on a narrow screen.** With the ribbon alone in the middle, a title at the left stood beside the axis of the bar. Without a logo it is centered too, so it is in the same place on every site.
- **A touch on `nldd-list-item` and `nldd-list-item-segment` shows the press only after 150ms**, as iOS does. A tap that opens a row flashed grey before the row turned blue, and a touch that became a scroll flashed grey too. A tap now goes straight to the next state, and only a slow press shows grey. A mouse and a pen still show the press at once.

### Fixed

- **The credit of an `nldd-image` without a caption starts at the left edge.** The empty place of the caption still took the 8px gap before the credit, so a credit alone stood indented from the image.
- **`nldd-menu-bar` keeps the `current` item in the bar**, as `nldd-tab-bar` does: when it would fall behind the overflow button, the items before it go to the menu instead. Under the title of a page the bar is often the only sign of where you are.
- **`nldd-bar-split-view` follows a bar that changes height** while the view keeps its size, in root scroll mode. A bar that was tall while it loaded left the divider and the bars below it at that height, and a sticky header of `nldd-page` stuck there too.
- **`nldd-number-field` reads a value set as a string as a number.** React 19 sets an attribute as the property, so `value="6"` arrived as text and + made it 61 instead of 7.
- **`nldd-one-time-code-field` keeps typing in order between filled boxes.** After a character the focus ring moved on to the next box even when it was filled, and the next character then skipped that box: typing 4 twice after the first 3 of 33333 gave 34343. The ring now stays on the box you just filled until the next one is empty, and the same keys give 34433.

## [0.31.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.30.1...v0.31.0) (2026-12-02)

### Highlights

- **`nldd-text-editor` gets merge fields and highlighting.** `{{key}}` shows a value the app has, as one fixed piece; `==text==` marks text. See Added.
- **2 accessibility fixes:** a screen reader hears the name of a mention in `nldd-text-editor`, and the arrow keys of `nldd-one-time-code-field` reach every box. See Fixed.

### Breaking

- **`--components-text-editor-caret-color` and `--components-code-editor-caret-color` are now one token, `--semantics-input-fields-caret-color`.** A theme that set one of them sets the caret of every text field with the new one. `nldd lint` reports the old names as `token-not-found`, and `--fix` renames them.

### Added

- **Merge fields in `nldd-text-editor`.** A text built on a template can name data the app already has: `Je begint op {{startdatum}}.` Give the editor `variables`, each `{ key, label, value? }`, and it shows the value in the place of the key, with the label on hover; a screen reader hears both. A field is one fixed piece, as a mention is: the caret steps over it, the first Backspace or Delete next to it selects it and the second removes it, and to change it you put another in its place. Without a value it says "Startdatum nog niet ingevuld". The stored text keeps the key, so it stays right when the value changes; fill in the values when you render it, with Mustache for example, and not with a template engine that runs code. A key you do not list stays text. A field goes in like any text: from a typeahead whose `insert` writes `{{key}}`, with `insertAtCursor()`, or typed whole, when its closing braces make it one. Such a typeahead can leave its trigger off the rows with `showTrigger: false`, since the `{` is not what the text will show; other lists keep showing `#kanaal`.
- **Highlighting in `nldd-text-editor`.** `==text==` marks text, in the color `<mark>` has in `nldd-rich-text`: for a place someone still has to fill in or look at. The command is `highlight` (`toggleHighlight()`, `text-editor-command="highlight"`), and `getState()` reports it. It is no CommonMark or GFM, so your renderer needs it too: markdown-it-mark in markdown-it, the `mark` extension of pymdown-extensions in Python-Markdown.
- **Caret tokens for every text field.** `--semantics-input-fields-caret-color` and `--semantics-input-fields-caret-width` (2px). The width is for a caret the design system draws itself; a native field keeps the width of its browser.

### Changed

- **A space before a list item in `nldd-text-editor` nests it.** Typed before the marker of an item that is there already, each space nests it one level deeper, as Cmd/Ctrl+] does: next to a nested item above it first, then under it. A numbered item takes up the count of its new level, or starts again at 1. It moved the item one space, between two levels, which the page renders as the next item of the same list. On a phone, without Tab or Cmd, this is the way to nest.
- **The caret of `nldd-text-editor` has no halo.** The halo was a line in the background color around the caret, which at the end of a word wiped a pixel off the letter before it. A `t` or an `r` looked cut off.
- **The typeahead of `nldd-text-editor` keeps the text of a row whole.** A long supporting text, such as an address, made the list grow to 700px and then cut off the row, the text first. The list is now at most 400px wide, and the supporting text gives way with an ellipsis; the text only when it is too long on its own.
- **Every text field has the caret of `nldd-text-editor`, in the accent color.** `nldd-text-field`, `nldd-multi-line-text-field`, `nldd-number-field`, `nldd-password-field`, `nldd-search-field`, `nldd-combo-box`, `nldd-date-field`, `nldd-time-field`, `nldd-token-field`, `nldd-one-time-code-field` and `nldd-code-editor` read the new token `--semantics-input-fields-caret-color`, so the caret no longer changes color from one field to the next. In `nldd-code-editor` it is a shade darker than it was. The carets the package draws itself, in both editors and `nldd-one-time-code-field`, stay 2px wide, now from the new token `--semantics-input-fields-caret-width`: as wide as the caret Safari draws in a native field. A native field keeps the width of its browser.
- **`nldd-text-editor` hides the marks of the last selection when it loses focus.** Bold, a link or a heading showed its `**`, `[]()` or `#` where the caret had been, also after you clicked elsewhere. Without focus every mark is hidden.
- **The thumb of `nldd-switch` is filled when the switch is off.** It was an outline in the color of the track's edge, and is now a disc in that color, so off reads as a position of the thumb as clearly as on does. The size and the room around it stay the same.

### Fixed

- **A screen reader hears the name of a mention in `nldd-text-editor`.** The name of `@Sam` was only generated content, which assistive technology reads unevenly, and the @ is a hidden icon, so the mention could be skipped. The chip now holds `@Sam` in hidden text.
- **The arrow keys of `nldd-one-time-code-field` reach every box.** Right stopped at the first empty box, so after Backspace had emptied a box before them, the characters after it could only be reached with a click. The arrows now move over empty boxes too, and End goes to the box after the last character.
- **A link to `google.com` in `nldd-text-editor` goes to the site.** `[tekst](google.com)` is a path under the page that renders it, and its badge opened a page on your own site. A destination typed without a scheme now gets one when the caret leaves it, and a link pasted or dropped whole gets one at once, so the stored text holds a link that works: `mailto:` for an email address, and `https://` for whatever ends its first part in a dot and letters, as a host does. `handleiding.pdf` and `handleiding.md` get it too: whether such a name is a file or a site cannot be told, as `.md` is a top-level domain too, so write a relative path to a file with `/`, `./`, `#` or `?` in front, and `http:` or `file:` in full. Any other path, such as `contact`, `docs/handleiding` or `v1.2`, a merge field such as `{{url}}` and a value the app sets stay as they are. The badge reads every destination that way, older values included; let your renderer do the same.
- **A toolbar of `nldd-text-editor` keeps the formats of a checkbox group right.** With bold and italic in one `nldd-segmented-control type="checkbox"`, a press on one could turn the other off, or on, while the text had not changed. The group rebuilt its buttons from its own list of what was on, which only knew about earlier presses and not about the text.

## [0.30.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.30.0...v0.30.1) (2026-12-02)

### Fixed

- **`nldd-identity` takes its text colors from the surface it stands on**, as `nldd-text` and `nldd-title` do. On the accent panel of `nldd-hero` the name was dark gray on blue in the light scheme, and the supporting text was gray on blue in both. An `nldd-text` with a `color` inside the slots to work around that can go. On `base` and `tinted` nothing changes. The docs now advise `color="content"` for the avatar on a colored surface: the neutral fill hardly stands out there in the dark scheme.
- **A column of a table in `nldd-rich-text` is at least 120px wide**, about 15 characters, so its text stays readable: three or four columns of text on a phone came down to less than 100px each. Two columns still fit on a screen of 320px. A table of more columns scrolls sooner, also when its values are short, and a column with only a number is 120px wide too.
- **`color` on `nldd-icon-cell` colors the icon again**, one from `icon` and one in the slot. Since 0.23.0 only the cell took the color, and the icon kept the text color. An `nldd-icon` with its own `color` in the slot keeps that color.
- **`undefined` or `null` on a property no longer writes the attribute `"undefined"` or `"null"`.** React passes `undefined` for a prop that is left out, so `icon={icon}` without an icon became `icon="undefined"`. The attribute is now removed, for every reflected property with a default.
- **A long `details` no longer squeezes the text of an `nldd-menu-item` to nothing.** The text took what was left over, down to one letter per line. It now keeps its longest word, up to half the item, and `details` wraps.
- **`collapse-anchor` on `nldd-top-title-bar` no longer gives a Lit warning in development** (`change-in-update`), in the console of every app with such a bar.
- **The overflow button of an `nldd-tab-bar` with `size="lg"` shows the word "Meer" when the tabs have a word under their icon.** It did so only with `variant="icon-and-text"` on the bar, and not when each tab derived that from its own `icon` and `text`. The word is "Meer" instead of "Meer tabs", to leave room for the tabs; the accessible name and the tooltip stay "Meer tabs". The translation key of the word is `components.tab-bar.overflow-short-action`.
- **`nldd-status-bar` says where it goes in an application**: first in `nldd-bar-split-view`, with `slot="status-bar"`, above the toolbar. The patterns for an application and for the page structure say so too, and `status-bar-goes-above-top-bar` now also reports a status bar below a toolbar of that split view, in development.
- **The tooltip of an `nldd-slider` in an `nldd-form-field` lies over the label**, no longer under it: where it reaches the label, as above a histogram, the two texts ran through each other.
- **The link of an `nldd-toolbar-title` with `href` is as tall as the controls of the bar**, so it can be clicked or tapped over its whole height. It was as tall as its text, 23px, below the 24px of WCAG 2.5.8. The focus ring follows it.

## [0.30.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.29.3...v0.30.0) (2026-11-30)

### Highlights

- **`nldd-form-field` names and describes its input with the autoloader too.** A field that was defined before its input never wired that input up: no name, no error on screen. See Fixed.
- **Help text is part of `nldd-form-field` now: `help-text` for plain text, an `nldd-text` in the `help-text` slot for text with a link.** `nldd-form-field-help-text` is gone; `nldd lint --fix` moves it over. See Breaking.
- **`group` on `nldd-form-field`, for one question with more than one control**, such as a postcode and a house number. The field is then a group named by its label, as a fieldset with a legend, and each control names itself. A field with more than one control and no `group` is now an error in development. See Added and Breaking.
- **`nldd-form-section` is a part of a form under a heading, no longer a fieldset.** Put an `nldd-title` with a `heading-level` in its new `header` slot; `text` and `supporting-text` are gone, and `nldd lint --fix` moves them there. See Breaking.

### Breaking

- **`nldd-form-field-help-text` is gone.** Put plain help text in `help-text` on the field, and help text with a link in an `nldd-text` with `slot="help-text"`, which takes the look of help text, as the attribute does, also before `nldd-text` is defined. `nldd lint --fix` turns `<nldd-form-field-help-text>` into `<nldd-text slot="help-text">` (rule `form-field-help-text-renamed`), and then wraps its text in a `<p>` as `nldd-text` asks. A stylesheet or script that names the old tag is listed, not renamed: `nldd-text` alone would match every text on the page.

- **A `nldd-form-field` with more than one control has to be a `group`.** It named and described only the first control, and the ones after it went without its label and its help text. Make it a `group` when the controls answer one question, as a radio group with an "Anders" text field does, or give each question a field of its own. The new rule `form-field-max-one-input` reports it in the browser in development, as `error`.

- **`nldd-form-section` renders no `<fieldset>` and `<legend>` any more.** It is a block with a `header` slot and the fields under it, in a shadow root. Its title is a heading now, which a screen reader user can jump to, and no longer a group name read with every field; a question with more than one control is an `nldd-form-field` with `group`. `text` and `supporting-text` are gone: put an `nldd-title` in the `header` slot, with the `heading-level` that fits the page, and anything else beside it. The section keeps the distances: 8 under the header, 16 between the fields and 24 to the sections around it. `nldd lint --fix` turns `text` and `supporting-text` into an `<nldd-title slot="header">` with both (rule `form-section-text-no-effect`, which takes over the id `form-section-needs-name`); add its `heading-level` yourself, as `title-needs-level` asks. The title takes the size of its level, not the font of the old legend.
- **`describedByElements` and `describedByTexts` on the input components are one `describedByParts` now**, elements and texts in the order they are read. Both were written by `nldd-form-field` and never by an app; an app that wrote them itself, for a field of its own, writes `describedByParts`.
- **`dist/css/form-section.css` is gone**, and with it the form section rules in `global.css`. The distance between sections is in `form.css` now. Remove an import of `form-section.css`; `nldd lint` of the latest version reports it as `package-path-not-found`.

### Added

- **`group` on `nldd-form-field`.** The field takes the role of a group, named by its label with "optioneel" when it is optional, and describes itself with its validation and help text instead of its first control. Each control names itself with `accessible-label`; the `*-needs-name` lint rules now ask for that inside a group. A radio group or a checkbox group is a group of its own already and needs no `group`: the hint `form-field-group-no-single-group` says so.
- **`help-text` on `nldd-form-field`, for plain help text below the input.** It supports `**bold**`, as `label` does, and a screen reader reads it as part of the description of the input.
- **`form-field-group-needs-label` (`warn`)** for a `group` without a `label`: the label is the name of the group, and without one the field takes no role.
- **`form-title-goes-in-form-section` points at the `header` slot of `nldd-form-section`**, and `title-needs-level` now also asks for the `heading-level` of a title there.
- **`nldd lint --fix` can move attributes to a new child element, and give a renamed tag attributes of its own.** The rule options are `child` and `attributes`.
- **`form-field-validation-no-multiple-controls` is about a group field now**: a validation list without `for` that reads a value reads the first control of the group.
- **Two lint rules for help text:** `form-field-help-text-needs-text` (`warn`) for something else than an `nldd-text` in the `help-text` slot, and the hint `form-field-help-text-style-no-effect` for a `size`, `color` or `weight` on it, which does nothing there.
- **A screen reader hears what the field shows around the label.** The "Optioneel" badge is now part of the accessible name of the input ("Tussenvoegsel, optioneel"), and `supporting-label` is now part of its description. Both were on screen only. The description follows the order on screen: the supporting label, then what is wrong, then the help text. The name comes from the new translation key `components.form-field.optional-accessible-label` (`{label}, optioneel`).
- **Two icon aliases:** `upgrade` for `arrow-up-circle` and `translate` for `languages`.
- **`text-slotted-style-no-effect` (hint)** for a `size`, `color`, `weight`, `line-height`, `hyphens` or `horizontal-alignment` on an `nldd-text` in a slot of a cell or `nldd-identity`, which takes the text style of that place.
- **A page on browser support, at [Browserondersteuning](https://design.digitaledienst.overheid.nl/handleidingen/browserondersteuning/).** It says which web features the components use that are not yet Baseline "widely available", and what you get in a browser without them. A test reads the source against the `web-features` data and fails on a feature that is used but not on the page. One of them a component needs: a field points a screen reader at its description with `ariaDescribedByElements`, which takes Chrome and Edge 135, Firefox 136 or Safari 16.4.

### Changed

- **Help text in `nldd-form-field` has a line height of 1.5** (`snug`) instead of 1.25, as body text that can run to a paragraph should.
- **`nldd-button` and `nldd-toggle-button` give a label more room.** A side that ends in text now has 2px more padding on xs and sm, and 4px more on md and lg; a side with an icon keeps the padding it had, as far from the edge as the icon is from the top and bottom. A button without icons is 8px wider on md. The text keeps that room on both sides itself, and beside an icon the gap is as much smaller, so an icon stands as far from the text as before. The new token is `--semantics-buttons-{size}-text-inline-padding`. `nldd-segmented-control` and `nldd-tab-bar` stay compact and keep their padding.
- **Inline code breaks as the text around it does,** in `nldd-text`, `nldd-rich-text` and `nldd-title`: at its own hyphens, and between two characters only when a piece is wider than the line. It broke between any two characters, so in a table beside a column that could not give way, `aria-attribute-reflection` stood one letter per line; it now breaks after a hyphen. A long URL in code keeps a column wide, as a URL outside code already did, and the table scrolls. In running text nothing changes. Code is no longer hyphenated by syllable where the text around it is, such as in a heading: a hyphen the browser added read as part of the code.
- **`slot-needs-element` accepts an `nldd-text` in the text slots of `nldd-text-cell`, `nldd-title-cell` and `nldd-identity`,** for text with a link, bold or code: the `nldd-text` brings the styles of those inline elements, which a bare `<p>` in the slot did not get.
- **Code that scrolls in `nldd-code-viewer` fades out before the copy button,** from the corner the button sits in, instead of running under it, and scrolled to its end a line stops before the fade. Only while the code overflows: a line that fits keeps its room.
- **The title of a disclosure ends on more than one word when it runs over two lines,** in `nldd-accordion`, a collapsible `nldd-admonition` and a `<details>` in `nldd-rich-text` (`text-wrap: pretty`).
- **A value wider than `nldd-combo-box` fades out over 24px before its buttons,** where the fade was 8px and read as a hard edge. While you type it stays 8px, so what you just typed is not dimmed.
- **The cells of a table in `nldd-rich-text` start at the top, on one line with each other:** a row reads across from its first line, so a cell of one line stands beside the first line of a cell of four instead of in its middle. They align on the baseline, so text and the smaller code beside it share a line. A row of one line, such as the header, still stands in the middle of its minimum height: its padding fills the rest.
- **A file name in `nldd-file-field` that takes more than one line breaks before a dot and after an underscore or a slash,** so `IMG_20261128_123456.jpg` breaks at an underscore or before `.jpg`, not between two digits. A name without those still breaks at the edge.
- **The documentation of `nldd-sidebar-section` says why its sidebar stands on the left (#432):** the sidebar comes first in the source, and on the left what you see follows the order a keyboard and a screen reader take, on every width and on every site that uses NLDD.

### Fixed

- **`nldd-form-field` finds an input that is defined after the field, as with the autoloader (#512).** It looked once, found an element that was not an input yet, and never looked again. The label did not reach the input as its name, and the `nldd-validation-list` got no control, so an error with `invalid` and `unmet` did not show.
- **`nldd-form-field` finds an input that appears later inside a wrapper**, such as a `v-if` in a `div`. It only watched its direct children.
- **An `nldd-validation-list` with `for` describes the control that `for` names (#415).** The field described its first input with every list, so the error of an "Anders" text field beside a radio group was read out on the radio group, and the text field had none. The list now describes its control itself, with the items on screen.
- **An `nldd-validation-list` with `for` outside an `nldd-form-field` is read out by a screen reader.** It showed its items, but only a field linked them to the control.
- **In a `group`, an `nldd-validation-list` without `for` judges as soon as any control of the group is `invalid`, and reads `unmet` on each.** It only looked at the first control, so an error on the house number left the list showing its hints.
- **`nldd-search-field` keeps the `accessible-description` of the app while it shows its keyboard shortcut.** The shortcut replaced it.
- **A long press on `nldd-button` or `nldd-icon-button` with a popover in its `interest` slot opens that popover, not the link preview of iOS.** The rule that stops the preview used `:host(:has())`, which not every browser supports, and a browser that does not drops the whole rule, `interestfor` included. The control now says it has a popover with a class.
- **`nldd-toggle-button` on `size="lg"` stacks an icon in the `icon` slot above its text,** as it already did with the `icon` attribute. A slotted icon stood beside the text.
- **An `nldd-text` in a slot of `nldd-text-cell`, `nldd-title-cell` or `nldd-identity` takes the text style of that place,** as a `<p>` does: its font, its color and the full width. It kept its own size, so an overline or supporting text came out at body size, and its line stopped at 40em. The `hyphens` of the cell now reaches it, also in `nldd-description-cell`.
- **A `readonly` `nldd-text-editor` and `nldd-code-editor` look read-only,** with the tint and border of a read-only `nldd-text-field`. Only their caret went, so they looked like a field you could type in. Embedded, they keep no surface of their own.
- **`nldd-file-field` keeps the text of a refused file from being selected in Safari too**, with `-webkit-user-select` beside `user-select`.
- **The mention popups of `nldd-text-editor` set `popover` as an attribute**, as every browser with popovers has it; the `popover` property only came to iOS in 18.3.

## [0.29.3](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.29.2...v0.29.3) (2026-11-26)

### Highlights

- **Thirteen new icons and six redrawn ones.** New: `business-suitcase-light` (alias `work-light`), `component`, `cookie`, `file-csv` (alias `csv-document`), `foundation-light`, `languages`, `laptop`, `laptop-mobile`, `lightbulb-circle`, `lightbulb-circle-filled`, `seal`, `seal-filled` and `wi-fi` (alias `wifi`). Redrawn: `business-suitcase`, `color-chart`, `screwdriver-wrench`, `seal-check-mark`, `seal-star` and `wrench`. `icon="languages"` now shows its own icon instead of `globe`, which it was an alias of.
- **A step deeper in a sheet is a page in the same sheet, with a back button that says where it goes.** Put a second `nldd-page` beside the first, with `parent` naming the page it is a step of and `hidden` until its turn. Its `nldd-top-title-bar` gets a back button with the title of the parent page, also in a pane of a split view, which hides that button otherwise. Which page is in view stays yours: on `back`, hide the step, show the parent and put focus back on the control that opened the step. What you filled in on the first page stays, because that page is hidden, not removed. A split view reads `empty` off the page in view, and a sheet or window takes its name from it. The pattern [Bewerken in een sheet](https://design.digitaledienst.overheid.nl/patronen/edit-in-a-sheet/) shows it.

### Added

- **The design guidelines say: do not open an overlay from an overlay of the same kind.** Go a step further in the sheet instead of opening a second one; a modal dialog from a sheet is fine.
- **Three lint rules for steps, all `warn`:** `sheet-no-nested` for an `nldd-sheet` inside an `nldd-sheet`, `page-parent-not-found` for a `parent` that names no page, and `popover-no-steps` for steps in an `nldd-popover`, which hides its title bar and so the back button on md and up.

### Fixed

- **A pane of `nldd-navigation-split-view` with only hidden content shows its empty state.** A `hidden` page used to count as content, so the pane stayed blank instead.
- **`nldd-file-field` shows a CSV file with its own icon.** A `.csv` file got the generic file icon; it now gets `file-csv`.
- **`focus()` on `nldd-text-editor` and `nldd-code-editor` works right after the editor is put in the page.** A call before the editor had rendered did nothing, so an editor that htmx swapped in with `autofocus` never got focus. The editor now holds on to the call until it has rendered, as `nldd-text-field` does, unless focus has moved on in the meantime.

## [0.29.2](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.29.1...v0.29.2) (2026-11-26)

## [0.29.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.29.0...v0.29.1) (2026-11-26)

### Highlights

- **`nldd-date-picker` and `nldd-time-picker` take part in a form on their own**, with `name`, so a picker without an `nldd-date-field` or `nldd-time-field` around it submits its value. See Added.
- **1 accessibility fix:** a notification is now announced reliably by NVDA and JAWS. See Fixed.
- **A `javascript:` URL in `href` no longer reaches the link** in five components. See Security.

### Added

- **`name` on `nldd-date-picker` and `nldd-time-picker`.** The picker submits on its own: a date as ISO, a period as an ISO 8601 interval `start/end`, a time as `HH:mm`. A form reset restores the value it started with.
- **`readonly` on `nldd-number-field`.** The value shows and submits but cannot be changed. The field looks like the other readonly fields, on a light surface without a border, and hides its − and + buttons while it keeps its width.
- **The component reference in the skills lists the properties that have no attribute**, such as `formatValue` on `nldd-slider`, which you set in JavaScript.

### Changed

- **A disabled `nldd-number-field` hides its − and + buttons**, as a readonly one does, and keeps its width. The disabled buttons lost their background, so the field looked shorter than it is.
- **The sidebar of `nldd-sidebar-section` fades at the edge where more content waits**, as `nldd-menu` does: at the bottom while you can scroll down, at the top once you have scrolled. The box and its border stay sharp; only the content fades.

### Fixed

- **A notification is announced reliably by NVDA and JAWS.** The area that holds the notifications is now a polite live region from the start, so a notification placed in it is read. A critical notification stays assertive (WCAG 4.1.3).
- **`nldd-number-field` fires one `input` event per change, with its value.** The native `input` of the field inside also reached a listener, without a `detail`, so a handler that read `event.detail.value` got `undefined` after the real value.
- **`required` on `nldd-toggle-button-group` asks for at least one selected button in checkbox mode too.** It was only enforced with `type="radio"`; with checkboxes it was announced, but a form submitted without a selection.
- **Fields and controls stay under a sticky header.** A focused button in a field, the input of a switch or one-time-code field, the thumb of a slider, a focused accordion title and the border of `nldd-code-editor` and `nldd-text-editor` painted over an `nldd-page` header as the page scrolled. Every component that lifts something inside it now keeps that layer to itself.
- **`nldd-segmented-control` with `width="fit-content"` follows the alignment of its parent.** It always sat at the start, so in an `nldd-cell` with `horizontal-alignment="right"` or a centering container it stayed on the left. In `nldd-form-field` it still sits at the start, at its own width.
- **The component reference in the skills names the category Lists & tables**, where it still said Lists & menus.

### Security

- **A `javascript:` or `vbscript:` URL in `href` no longer reaches the link** of `nldd-link`, `nldd-button`, `nldd-card`, `nldd-list-item` and `nldd-avatar`: the component leaves the `href` out. A `data:` or `blob:` URL passes only with `download`, for a link that saves a file.

## [0.29.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.28.1...v0.29.0) (2026-11-24)

### Highlights

- **Long text no longer runs out of a narrow space, in every component.** A title, label or button breaks a word of at least 12 letters by syllable, with a hyphen, and between two letters when even that does not fit. Body text, code and URLs break between two letters. A cell keeps at least 160px, or its longest word. Set `lang` on the page for hyphenation; without it a long word still breaks, just without a hyphen. Each component is listed under Fixed.

### Breaking

- **`spin-buttons` on `nldd-number-field` replaces `hide-spin-buttons`, and the buttons now sit together at the end by default.** The value lines up at the start, as in the other fields of a form, instead of centered between two buttons at the far ends of a wide field. `spin-buttons="split"` keeps the old layout, for a short counter such as a quantity; `spin-buttons="none"` leaves the buttons out, as `hide-spin-buttons` did. `nldd lint --fix` turns `hide-spin-buttons` into `spin-buttons="none"`.
- **`type` on `nldd-avatar` is now `variant`**: `person` or `organization`, which sets the shape and the fallback icon together. `type` named the input type of a form field elsewhere in the system. The `avatar` of a candidate in the typeaheads of `nldd-text-editor` takes `variant` too. `nldd lint --fix` renames the attribute.
- **`expanded` is no longer an attribute of `nldd-dropdown` and `nldd-token`.** Both set it themselves while their picker or menu is open, so writing it only made them look open. Open the menu of a token with its button, as before.
- **`nldd-menu` no longer loads `nldd-icon-cell`, `nldd-spacer-cell` and `nldd-text-cell`.** An app that imports components one by one and uses those cells imports them itself; an app that imports the whole package changes nothing.

### Added

- **`hyphens` on `nldd-text`** breaks a long word by syllable, with a hyphen, as `hyphens` on `nldd-rich-text` already does. It needs a `lang` on the page. The display sizes hyphenate as before, with or without it.
- **`hyphens` on `nldd-text-cell`, `nldd-title-cell` and `nldd-description-cell`** does the same for the text in a cell.

### Changed

- **The title bar of `nldd-accordion-item` and a `details` in `nldd-rich-text` is as high as an lg control**, 56px, where it was 44px, so a question reads as a row you can tap. `nldd-admonition` stays at 44px: a note beside the text is meant to be compact. In both the disclosure icon now sits in the middle of the title, also when the title runs over two lines.
- **A cell of `width="full"` is never narrower than 160px**, in `nldd-text-cell`, `nldd-title-cell` and `nldd-description-cell`, so its text stays readable. Beside a `fit-content` cell with a long value it used to shrink to nothing. A row too narrow for its cells now runs wider than its box: hide a cell at that width with `hide-below`, combine two, or set a `min-width` of your own, which always wins. A `max-width` below 160px lowers the floor with it, and in `nldd-table` the columns set the width as before. A theme sets the floor with `--semantics-cells-min-width`.
- **The back button of a submenu in `nldd-menu` draws its own icon and text**, as a menu item does. The text of a menu item, its details and the back button break as the text of a button: a word of at least 12 letters by syllable, and a word in the details stays whole.
- **A `fit-content` cell is never narrower than its longest word**, so a short value such as "In behandeling" breaks between words, not inside one. A long URL then stays whole: set `min-width="0"` on the cell to let it break. `min-width="max-content"` keeps the text on one line.
- **The title of `nldd-banner`, `nldd-notification`, `nldd-admonition` and `nldd-accordion-item`, the text of `nldd-tooltip`, the instruction in `nldd-file-field`, and the summary of a `details` in `nldd-rich-text`, break a long word by syllable**, as the text of a button does: a word of at least 12 letters, with a hyphen. Before, it broke between two letters and could leave a few on a line of their own.

### Fixed

- **A link to an anchor no longer scrolls its target under the bar of `nldd-page`.** A `nldd-top-title-bar` with `collapse-anchor` takes no height at the top of the page and turns compact once you scroll past the anchor, so the page reserved only the fade above the target, and the bar then grew over it. The page now keeps the compact height of the bar free from the start, for a link to an anchor and for a focused field alike (WCAG 2.4.11).
- **Backspace in an empty box of `nldd-one-time-code-field` moves to the box before it**, also where every box is empty, and with the caret before a filled first box it empties that box. With nothing before the caret Safari sent no input event for it, so the caret stayed put.
- **`nldd-split-button` at `size="xs"` is as tall as its buttons**, and the main action and the chevron line up. The split button was 27px tall, the height of a line of text, with the buttons shifted inside it. A `nldd-button` of `width="full"` no longer grows with the line height around it either. A split button of `width="full"` now fills its container: only the outer box did, and the buttons kept their own width.
- **A long word in `nldd-text` no longer runs out of a narrow box.** A compound, URL or code wider than the line now breaks between two letters at every body size, as text in `nldd-rich-text` does. Before, only the display sizes did that, and a card or column narrower than one word lost the end of it (WCAG 1.4.10).
- **A long word in a `dt` or `dd` of `nldd-rich-text` no longer runs out of the column**, such as a hash or a URL. The columns of a definition list no longer widen to their longest word either.
- **Inline `code` breaks when it is wider than the line**, in `nldd-rich-text` and in `nldd-text`. Before, it only did in a table cell of `nldd-rich-text`, and a tag name in a `dd` or a sentence ran out of a narrow column.
- **A long word in `nldd-description-cell` no longer runs out of the cell.** It breaks between two letters, as in the other cells.
- **A long word in a field no longer runs out of it.** The label and supporting label of `nldd-form-field` and the label of `nldd-checkbox-field`, `nldd-radio-button-field` and `nldd-switch-field` break as the text of a button: a word of at least 12 letters by syllable. The help text and a validation message break as body text: a word wider than the line between two letters.
- **A long step title in `nldd-step-bar` no longer pushes the count out of the folded bar.** The title of the current step breaks, and "Stap 2 van 3" stays beside it on one line. In both forms a title breaks as the text of a button: a word of at least 12 letters by syllable, a shorter word whole, where before the wide bar could hyphenate a short word too.
- **A long word in `nldd-inline-dialog` no longer runs out of it**, on either side when the text is centered. The title breaks as the text of a button, a word of at least 12 letters by syllable; the supporting text breaks as body text.
- **A long text in `nldd-progress-bar` no longer pushes the value out of the bar.** The text breaks as the text of a button, a word of at least 12 letters by syllable, and the value stays on one line. It now sits at the end of the last line of the text, close to the bar, rather than beside the first.
- **A long word in `nldd-identity` no longer runs out of it.** The name breaks as the text of a button, a word of at least 12 letters by syllable; the supporting text breaks as body text.
- **A long word in `nldd-blockquote` no longer runs out of it**, nor in a `blockquote` in `nldd-rich-text`. The quote breaks as large text: a word of at least 12 letters by syllable, and between two letters when even that does not fit. The attribution breaks as body text.
- **A long word in the caption or credit of `nldd-image` no longer runs past the image.** It breaks between two letters within the width of the image. The text shown when an image fails to load breaks as body text, so a short word there stays whole.
- **A long word in the website title of `nldd-top-navigation-bar` no longer runs off a narrow screen.** It breaks as the text of a button: a word of at least 12 letters by syllable, and between two letters when even that does not fit. On md and lg the title stays on one line, as before.
- **A long crumb in `nldd-breadcrumbs` no longer runs out of the trail.** The trail now flows as text: it wraps between items and within a long one, and a long word breaks by syllable, as the text of a button does. The chevron stays right after the last word of its item, rather than in the middle beside a crumb of two lines.
- **A long word in the text of `nldd-skip-link` no longer runs out of its panel.** In a narrow column, such as a skip link past a set of filters, the word breaks by syllable, as the text of a button does.
- **A long word in an item of the legal bar of `nldd-page-footer` no longer runs out of the footer.** It breaks by syllable, as the text of a button does.
- **A long word in the label of `nldd-progress-circle` no longer runs out of a narrow tile.** It breaks by syllable, as the label of `nldd-progress-bar` does.
- **The input of `nldd-token-field` no longer runs out of a narrow field.** It keeps its width of 200px where there is room, and takes the width of the field where there is not.
- **A table in `nldd-rich-text` stays inside its box and scrolls at every width.** From a container of 641px it switched to a full-width table that could not scroll, so a long URL or a few extra columns pushed it past the edge of the text. A table now hugs its content on a wide screen too, as it already did on a narrow one. The text in a cell breaks first, and the table scrolls only once every column is at its longest word.
- **A cell of a table in `nldd-rich-text` no longer keeps 160px on a narrow screen**, so a table of two short columns fits on a phone instead of scrolling. `hyphens` on `nldd-rich-text` now hyphenates the text in a `td` too.
- **A long word in `nldd-button` and `nldd-tag` no longer runs out of it.** A word of at least 12 letters breaks by syllable, with a hyphen, such as "Omgevings-vergunning"; a shorter word and a name of a few words stay whole. Without a `lang` on the page a long word breaks between two letters. `single-line` and `max-width` on a button keep the text on one line with an ellipsis, as before.

## [0.28.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.28.0...v0.28.1) (2026-11-23)

### Added

- **`nldd explain` names the WCAG success criterion a rule guards.** 62 rules carry one, and they come from four groups: a vague link text is a rule of `copy`, a control inside a control one of `structure`. `nldd rules --json` has it as `wcag`.
- **Every lint rule has a page in the documentation**, at `/linter/<rule>/`: its level, where it runs, markup that passes and markup that fails, and the selector it is. The lists of rules on a component, a pattern and the linter page link to it.
- **The accessibility page says who does what for every WCAG 2.2 success criterion at level A and AA**, and lists the lint rules per criterion. New in what is yours to check: a title per page, the focus order of the whole page, and zoom to 200% next to components from elsewhere.

### Fixed

- **The accessibility page said a small control is 32 pixels high.** A small button or field is 34. No control is smaller than 24.

## [0.28.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.27.1...v0.28.0) (2026-11-21)

### Breaking

- **`no-highlight-border` on `nldd-button` and `nldd-icon-button` is gone.** Only a group that draws one border around its buttons used it, such as `nldd-button-bar`, the split button and the pagination, and they now drop that border themselves without an attribute. Remove it from your markup: `nldd lint --fix` does that, and reports it as `button-no-highlight-border-no-effect`.
- **`optional-label` on `nldd-form-field` is gone: the text of the optional badge is the translation key `components.form-field.optional-label`.** It is UI text, like the other texts of the package, so it goes through `translations` or `setTranslations()`: `<nldd-form-field optional translations='{"components.form-field.optional-label": "Niet verplicht"}'>`. English, Frisian and Papiamentu have a text for it. `nldd lint --fix` moves an `optional-label` into `translations` and reports it as `form-field-optional-label-no-effect`.
- **Attributes that a component set on its children are gone.** They were never yours to set, but as attributes they showed as controls, in the manifest and in `reference.md`. The parent now passes them on without an attribute, and the child styles itself with a custom state. CSS of your own that selected on one of them no longer matches:
  - `form-label-alignment` on `nldd-form-field` and `nldd-form-actions`. Set `label-alignment` on the form, or on a field to give that field its own.
  - `size`, `show-item-labels`, `fluid`, `solo-fluid`, `shrinkable` and `shrunk` on `nldd-toolbar-item`, and `size` on `nldd-toolbar-title`.
  - `compact` on `nldd-menu-bar-item`. Set `compact` on the `nldd-menu-bar`.
  - `reorderable` on `nldd-list-item`. Set `reorderable` on the `nldd-list`.
  - `unmet` and `visible` on `nldd-validation-item`. The `unmet` on the control, with the ids the app sets, stays.
  - `variant`, `appearance`, `size`, `group-name` and `input-type` on the items of `nldd-segmented-control`, and `size` on the items of `nldd-swatch-picker`.
- **`nldd-split-view-pane` is gone: what was in it goes straight in the split view.** The pane was a layer between a split view and its content that did nothing a split view cannot do itself. Put the page, or the container with a toolbar, in the slot with the attributes the pane had: `<nldd-page slot="main" landmarks="page">`. The split view gives it the room of its column, makes it a layout container and hides the back button of its title bar where the pane before it is in view. `nldd lint --fix` takes the pane away where it holds one element, and reports the others as `split-view-pane-not-found`.
  - `has-content` and `hide-back` go. An `nldd-navigation-split-view` now counts every pane as content; set `empty` on the element in `main` or `secondary-sidebar` when it says nothing is chosen yet, so a phone shows the list before it.
  - `background` goes on the page itself: `<nldd-page slot="primary-sidebar" background="tinted">`.
  - The import `@nldd/design-system/split-view-pane` and the class `NLDDSplitViewPane` are gone.

### Changed

- **`nldd-step-bar` without a current step shows every step as still to do.** With no `status="current"`, step 1 used to be current. A bar can now show what is coming before a process starts, and the compact view says "3 stappen" instead of "Stap 1 van 3". A bar that leaned on step 1 being current loses its `aria-current`: mark that step with `status="current"`.
- **`nldd-toolbar` fills its row.** In a flex row, beside a close button say, it shrank to its content: the actions stood against the title, and on a narrow row it pushed its neighbour out instead of moving an action to the overflow menu. It now takes the room its parent gives it and shrinks with it. In block flow and in a grid nothing changes.
- **`nldd-menu` opens on the current choice.** A menu that scrolls showed its first items, so a selected item further down was out of sight. It now opens with that item one and a half rows from the edge on the side of its button, with the choices before it still in view. A keyboard user starts on it too. Only the menu scrolls, never the page behind it.
- **The open-link button of `nldd-text-editor` shows where the link goes.** With the syntax hidden, the URL of a `[text](url)` link is nowhere on screen; hovering the button now shows it in a tooltip. Where the URL is in view (a bare URL, the marks of a link the caret is in, `syntax="visible"`) there is none.

### Fixed

- **`nldd-collection` no longer adds a page footer to the page.** The block with Previous and Next was a `<footer>`, which Safari announces as the footer of the whole page, once for every scrolling row (WCAG 1.3.1).
- **`nldd-container` keeps a `role="list"` from your own markup.** Since 0.23.0 a container without `list` removed it on its first render, leaving its children as list items without a list (WCAG 1.3.1). It now only takes back a role that `list` set.
- **`nldd-tab-bar` has one tab stop when a router sets `current` after the first render.** The first tab stayed in the tab order next to the current one.
- **A page in a sheet, modal dialog, window or popover scrolls inside an `nldd-shell`.** It could take the shell's document scrolling, before the overlay around it had loaded, so everything below its first screen was out of reach. A page in an overlay now always scrolls itself. A page without a sticky header whose content scrolls and holds nothing to focus now gets a tab stop of its own, as a page with a sticky header already did, so the keyboard can scroll it too (WCAG 2.1.1).
- **`nldd-toolbar` follows `hidden` into its overflow menu.** An item hidden after the first render stayed in the menu, and one shown again stayed out of it.
- **`nldd-avatar-group` stays under a sticky header.** The stacked avatars painted over an `nldd-page` header as the page scrolled.
- **The highlight border of `nldd-card` stays on top of an image.** An image up to the edge of the card covered it.
- **`nldd-date-picker` no longer scrolls the page when it opens.** Only its calendar moves to the selected date.
- **`nldd-tooltip` keeps its text on one line inside text that keeps its white space.** In a `white-space: pre-wrap` context, such as a code block or an editor, the line breaks of its own template showed as empty lines above the text.
- **The thumbs of an `nldd-slider` range stack again after one was dragged past the other.** Dragged back in the same move, the thumb jumped from one side of the other to the other side and never landed on its value.
- **`nldd-time-picker` no longer flickers in Safari when an arrow key changes the time.** The selection showed the old number again for a few frames while the column moved to the new one.
- **`nldd-tooltip` follows a resize.** It stayed where it was, even when its trigger was gone, in a toolbar that is only there at another width. A tooltip shown by hover now goes, as on a scroll, and so does one whose trigger is hidden.

## [0.27.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.27.0...v0.27.1) (2026-11-20)

### Added

- **`nldd lint --fix` renames a token that got another name.** `var(--context-parent-background-color)` becomes `var(--context-background-color)`, in a stylesheet, a `style` attribute and a style object in a script. It used to name the new token and leave the edit to you. A token your own CSS declares is yours and stays. So does one with a fallback, `var(--old, #fff)`: the fallback is what your page shows now, and the new name would change that, so the finding names the token and you decide.
- **`nldd lint` knows every token a release ever had.** The history started at 0.8.77, so a token removed before that read as "There is no token". It now holds 1244 names back to 0.1.11, and 284 of them have the name they got, among them the surface, button, category, list item and code syntax tokens. `--semantics-surfaces-background-color` now gets "Use `--semantics-surfaces-base-background-color`", and `--fix` applies it. Four successors have a value that was adjusted in the same role, so after `--fix` the color can differ slightly: the three `--semantics-controls-is-highlighted-*-contrast-color` tokens, now `is-selected`, and `--semantics-surfaces-border-color`.
- **A token whose name stops short gets its endings.** `var(--primitives-font-body-sm-regular)` is reported with "The tokens with this name end in `-flat`, `-loose`, `-snug` or `-tight`". Which line height you meant is your choice, so `--fix` leaves it. A name that one token starts with gets that token: `--primitives-font-family-mono` is reported with "The closest is `--primitives-font-family-monospace`".
- **`nldd lint --fix` renames a value that JSX writes in braces.** `<nldd-title size={5}>` becomes `size="display-5"`, like `size="5"` did. This holds for a number or a string that stands alone in the braces; an expression stays a finding.
- **Five lint rules for what the generic findings said too little about,** all warnings. `text-color-inherit-no-effect` reports `color="inherit"` on `nldd-text` with what to do, where `invalid-value` listed the colors. `password-field-show-button-text-no-effect`, `password-field-hide-button-text-no-effect`, `password-field-show-button-accessible-label-no-effect` and `password-field-hide-button-accessible-label-no-effect` name the translation key that replaced the attribute, where `unknown-attribute` only said it does not exist. A baseline or a suppression on `invalid-value` or `unknown-attribute` for these needs the new id.
- **`nldd lint --fix` moves the text of `nldd-password-field` into `translations`.** `show-button-text`, `hide-button-text`, `show-button-accessible-label` and `hide-button-accessible-label` became translation keys, and `--fix` now puts their text under that key: `show-button-text="Laat zien"` becomes `translations='{"components.password-field.show-action": "Laat zien"}'`. A `translations` that is already written out gets the key added. A bound value, a `translations` that is bound or already has the key, and empty text stay a finding. So does text with `&`, a backslash, a newline, a single quote or a template hole (`{{`, `{%`, `${`), which the fix cannot carry over as written. So does JSX, where the right form depends on the React version: React 19 takes `translations={{ … }}`, React 18 a JSON string.
- **`nldd lint` knows the context variables an app may read or set.** `var(--context-inset-top)` read as "There is no token", while `nldd-page` sets it for sticky content. `--context-inset-top`, `--context-inset-bottom` and `--context-scroller-height` from `nldd-page`, `--context-scroll-mode` from `nldd-shell`, `--context-tooltip-pointer-events` from `nldd-tooltip` and `--context-image-height` from `nldd-image` are now known, and the reference and the component pages list them under CSS properties. The other `--context-` variables are wiring between components and can change in any release. Reading or setting one, such as `--context-back-button-display`, gets the new warning `internal-context-no-use` instead of "There is no token".
- **`nldd lint` finds a listener on an event that got another name, and `--fix` renames it.** The events renamed in 0.22.0, such as `tabchange` to `tab-change` on `nldd-tab-bar`, broke an app without a word: the listener was never called again. The new warning `event-renamed` names the new event in `addEventListener("…")`, `@…` and `v-on:…` in Vue, Lit and Alpine, `(…)=` in Angular and `hx-on` in htmx. A scan now also reads `.ts`, `.mts`, `.mjs` and `.cjs` files, only for these listeners. A later rename lands in the list by itself.

### Changed

- **`exclude` in `.nldd-lint.json` matches whole file and directory names.** `"legacy"` and `"src/legacy/"` still leave out `src/legacy/a.html`, wherever it sits, but an entry no longer matches part of a name. `"gen"` also left out `generated/`, and `"a"` left out `sub/map.html`, so the project read as clean while nothing was checked. A file that such an entry skipped is now checked and can bring new findings: write the whole name (`"generated"`) to keep leaving it out. `nldd lint` names each entry that no longer leaves out a file it used to skip. An entry that is not a string is now an error.

### Fixed

- **`nldd lint --fix` no longer damages a file where two fixes meet.** An icon with a renamed color inside `nldd-text` that got its `<p>` came out as `…</p>ext>`. Two fixes that touch each other now apply one after the other. The `<p>` that `--fix` adds keeps the line endings of a CRLF file and never spans a blank line. `--fix` no longer writes through a symbolic link, or into a bundled script that the lint itself skips, and it says so when it stops before a file is done.
- **`nldd lint` no longer stops on a file it cannot read.** A stylesheet link such as `href="100%.css"` and a tag name with a bracket in Markdown, `` `<nldd-x(>` ``, ended the whole run.
- **Fewer false alarms in templates.** A `ref` rule such as `text-editor-for-needs-editor` no longer reports when the target may be in an include or has a bound id. Two branches of an `if` in Jinja, Django, Go or Handlebars that each open a tag no longer read as nested; a branch that closes what it opens is still checked. One that leaves an element open, other than one HTML closes itself such as `<li>`, is skipped, because which branch renders decides where that element ends. Other false alarms that are gone: self-closing tags in an Angular component template, `:appearance.sync` in Vue, `attr= {expr}` and `{t}` in MDX, an attribute with a capital in plain HTML, a `<` inside `{{ }}`, frontmatter with CRLF, `{false}` or an empty template literal as a JSX child, an input with a bound `type` in a dialog, and a quote between the link colors in a CSS rule.
- **App CSS that looks like the design system's is checked again.** A rule with a selector and properties the design system also has, such as `:root { --context-link-color: … }`, was taken for its CSS and skipped. Also found now: a token after a string with `//` in it, and a custom property as a quoted key in a style object. A token in commented-out code in the `<script>` or SCSS of a Vue or Astro file, and a templated key in a `translations` value, are no longer reported.
- **The checks in the browser keep running on a page that keeps changing.** A clock or a progress value restarted the wait on every change, so the checks never ran. They now run at least once a second, also look again at rules that read a component's state, follow changes inside the shadow roots of the app's own components, and check the FOUC guard once the first component appears.
- **A baseline and `exclude` work the same on Windows and on Linux.** Paths are written with `/`, and a baseline written on Windows is read on Linux CI. A baseline that is no valid JSON is named in the error. `--statistics` marks a rule fixable when any of its findings is.

## [0.27.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.26.5...v0.27.0) (2026-11-20)

### Highlights

- **Pages with many components load and resize much faster, above all in Safari.** A component that measured itself while the page was still parsing made the browser lay out the page once per instance, so 500 copies cost quadratically more than 50. Components now measure together, after the parse, with one ResizeObserver per component. With 500 copies in WebKit, a sheet loads in 1.7 s where it took more than a minute, a radio group in 0.4 s instead of 5.7 s, a time picker in 1.5 s instead of 73 s, a toolbar in 4.3 s instead of 27 s and an avatar group in 0.9 s instead of 52 s.
- **A page section lays out by the `nldd-page` it is in.** A section goes in a page, never on its own or in another section. See Breaking.
- **A component you move in the DOM keeps working.** Fourteen components went quiet after a move: they no longer followed their children or their own size. An app runs into this when it moves a sheet to `document.body` or lets a user drag a row. See Fixed.
- **1 accessibility fix:** a moved `nldd-form-field` kept describing its control with a requirement that was no longer on screen. See Fixed.

### Breaking

- **A page section lays out by the width of the `nldd-page` it is in, and goes nowhere else.** `nldd-simple-section`, `nldd-full-bleed-section`, `nldd-sidebar-section`, the three column sections and `nldd-hero` were each a container of their own. They now query the page, which they always span, by its container name `page-container`, so a card, container or other container of your own between them does not count. A section outside an `nldd-page` loses its responsive padding and columns, and a section in a narrower box inside the page lays out for the page. An `@container` query in your own CSS for content in a section no longer matches the section: it matches the page now, or the nearest container of your own. Put every section directly in a page, next to the other sections; `nldd lint` warns about both (see Added).
- **`nldd-list-item` is no longer a container.** Its cells already lay out by the `nldd-list` around it. A component with container queries of its own in a row, such as `nldd-progress-bar`, now measures the list, which is as wide as the row. An `@container` query in your own CSS for content in a row matches the list now, or the nearest container of your own.
- **`nldd-top-navigation-bar` follows the width of the window, not that of its parent.** The bar always spans the page, so the two were the same, and a media query costs the browser nothing per bar where a container query made every resize slower with each bar. A bar in a narrower box, such as a frame in your own docs, now lays out for the window it is in: give it an `iframe` of its own to show it narrow. An `@container` query in your own CSS for content in the bar no longer matches the bar.

### Added

- **Lint rules `section-goes-in-page` and `section-no-section`** (warnings). A page section outside an `nldd-page` misses its layout, the main landmark, the scroller and the insets that keep sticky content clear of the bars. A section inside another section lays out by the page, not by the section around it. A section in a page in an overlay, such as an `nldd-sheet` opened from a section, is fine.

### Changed

- **The overflow menu of `nldd-tab-bar` closes at once after a choice, without the blink.** The chosen tab shows in the bar right next to it, so the blink only repeated it.
- **`nldd-menu-item` draws its own text, icon, details and chevron, without cells.** Each item held five to nine `nldd-text-cell`, `nldd-icon-cell` and `nldd-spacer-cell` elements, each with a shadow root of its own. Safari pays for every one of them on each resize, also in a closed menu, so a combo-box with hundreds of options made the whole page slow to resize. The item looks the same. Its styles now belong to the item and no longer follow the cells. Code that looks for a cell in the shadow root of an item no longer finds one.

### Fixed

- **`nldd-page` keeps its sticky header and footer clear after `landmarks` changes.** A switch between page and region renders the header, main and footer anew, and the page kept measuring the old ones: sticky content inside lined up with the height the header had before.
- **Fourteen components pick up again after a move in the DOM.** Moving an element disconnects it and connects it again, without a first render and without a `slotchange`. What these components had set up there did not come back.
  - `nldd-form-field` follows its `nldd-validation-list` again, so the description of the control matches the requirements on screen. Before, an item that hid after the move stayed in the description, and a screen reader read out a requirement that was gone.
  - `nldd-combo-box` and `nldd-token-field` hear `toggle`, `select` and `keydown` from their menu again.
  - `nldd-menu` listens on its anchor again, and `nldd-menu-item` notices a submenu that is added late.
  - `nldd-list` and `nldd-table` see rows that come, go or hide.
  - `nldd-page` sees `grow` and `hidden` change on its children, and `nldd-container` the `order` attributes of its children.
  - `nldd-menu-bar`, `nldd-document-tab-bar` and `nldd-kanban` follow their own width again. The document tab bar also finds its overflow menu back.
  - `nldd-progress-bar` sees a segment indicator change. `nldd-progress-circle` reads the same way and got the same guard.
- **Faster with many instances:** `nldd-page`, the split views, `nldd-top-title-bar`, `nldd-status-bar`, `nldd-radio-button`, `nldd-toolbar`, `nldd-tab-bar`, `nldd-document-tab-bar`, `nldd-menu-bar`, `nldd-top-navigation-bar`, `nldd-avatar`, `nldd-avatar-group`, `nldd-one-time-code-field`, `nldd-collection`, `nldd-kanban`, `nldd-table`, `nldd-combo-box`, `nldd-time-picker`, `nldd-date-picker`, `nldd-sidebar-section`, `nldd-file-field`, `nldd-code-viewer`, `nldd-text-editor` with a toolbar elsewhere on the page, and the corner of `nldd-hero`. Nothing changes in how they look or behave.
- **No more "ResizeObserver loop" errors** from `nldd-table`, `nldd-sidebar-section` and the corner of `nldd-hero` when the window resizes. An `nldd-sidebar-section` that collapsed in a page still caused one, because collapsing resized the page in the same round; it now collapses a frame later.
- **In Safari, only the `nldd-top-navigation-bar` nearest the top of the page draws the ribbon above it.** On a page with more bars, each one drew it in the same place, and its scroll-driven animations made every layout slower with each bar.
- **The overflow of `nldd-avatar-group` and the year and month menus of `nldd-date-picker` render when they open,** not with the page.

## [0.26.5](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.26.4...v0.26.5) (2026-11-18)

### Added

- **`nldd lint` reads `.astro` files.** It reads the template under the frontmatter, with the elements inside `{cond && …}` and `{items.map(…)}`, and `--fix` renames in the source. An Astro site that runs `nldd lint` in CI was always green, because a scan skipped every `.astro` file: it now gets real findings, errors included. Run `npx @nldd/design-system lint --statistics` once to see them, and `--update-baseline` to accept what is there. `nldd lint dist` still adds what only a built page shows.
- **A scan says which templates it cannot read.** A `.svelte`, `.php`, `.twig`, `.erb`, `.ejs`, `.hbs`, `.handlebars`, `.mustache`, `.njk`, `.liquid`, `.cshtml` or `.razor` file with `nldd-*` markup now gets `file-not-read` (a warning) in a scan of a directory too. It used to show only for a file you named, so such a project read as "0 files" and clean. The summary counts such a file apart, as `in 3 files (2 not read)`. A project that runs the linter with `--max-warnings 0` fails on these warnings until the template is read some other way, for example through `nldd lint dist`.

### Fixed

- **`nldd lint dist` skips the scripts of a build.** A bundler's chunks hold the styles and markup of the components themselves, which read as an app overriding them: a built site got a `local-variable-no-override` for every component it used, and a `file-not-read` for every chunk. A script in `dist`, `build`, `coverage`, `.next` or `.nuxt` is now left alone, when you run the linter from the root of the project; the pages and stylesheets next to it are read as before. This goes by the name of the directory, so a script in a source directory named `build` or `dist` is skipped too.

## [0.26.4](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.26.3...v0.26.4) (2026-11-18)

## [0.26.3](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.26.2...v0.26.3) (2026-11-18)

### Highlights

- **The documentation moved to [design.digitaledienst.overheid.nl](https://design.digitaledienst.overheid.nl), behind the landing page.** Every component, pattern and guideline has an address you can share: `/componenten/button/`, `/patronen/form/`, `/richtlijnen/`. The pages are built with the components they document, and Storybook is gone.
- **Every live example stands on a stage.** The frame around an example has its own switch for light and dark and for the base and tinted surface. An example that needs a whole window, such as a page pattern, runs in one and can be made narrow.
- **Every attribute has a control.** The controls under the first example of a component come from the component itself, with the values of its type.
- **`nldd-popover` hides a title bar on md and up.** See Breaking.
- **3 accessibility fixes:** a popover no longer points its anchor at an id the anchor cannot see, a page that holds only text scrolls with the keyboard, and a narrow document tab is named by the text it shows. See Fixed.

### Breaking

- **`nldd-popover` hides an `nldd-top-title-bar` in it on md and up.** Anchored beside its trigger, a popover closes with Escape or a click outside it, so the bar only matters on sm, where the popover is a bottom sheet. This holds for a bar anywhere in the popover, also in the header of an `nldd-page`. The bar in the pickers of `nldd-date-field` and in the overflow of `nldd-avatar-group` now shows on sm only, as it already did in `nldd-time-field`. Set `md-title-bar` on the popover to keep a bar whose dismiss button does what nothing else in the popover does. `nldd-sheet` always shows its bar.

### Added

- **`@keywords` and `@related` in the JSDoc of a component.** `@keywords` names what someone searches for who does not know the name, such as `toast` for `nldd-notification`. `@related` names the components to weigh against this one, such as the other overlays for `nldd-sheet`. Both are in `custom-elements.json` and in `reference.md`. The website searches the keywords and lists the related components under the first example and under the search results.
- **Lint hint `container-no-mixed-gap`.** An `nldd-container` that stacks different kinds of components under each other with a `gap` gets a hint to space them with `nldd-spacer`, so each distance can be tuned on its own. A run of one kind (cards, buttons, the fields of a form) and a container that wraps keep their gap. The hint points to the page of `nldd-spacer`: a rule's `see` may now name a component.
- **`nldd-token` opens a popover as well as a menu.** Put an `nldd-popover` in the `menu` slot for what a menu cannot hold, such as a field to edit the value of the token in. The menu button anchors it and tells assistive technology it opens a dialog.
- **`nldd-menu` takes `no-blink`.** The menu closes at once after a choice, as a listbox does. Use it where the choice shows next to the menu the moment it is made, such as a token that writes the value it holds. There the blink confirms what is already in view, while the anchor changes under it. A submenu follows the menu it opens from.
- **`nldd-form-field-help-text` styles inline elements as `nldd-text` does.** `<strong>` and `<b>` are bold, `<em>` and `<i>` italic, `<code>` sits on a tinted surface in the monospace font and `<mark>` is highlighted. This works for elements placed directly in the help text, without a global stylesheet.

### Changed

- **A finding of `nldd lint` links to the website.** The address after a rule that points at a pattern or a guideline is now `https://design.digitaledienst.overheid.nl/patronen/form/` where it was a Storybook address.
- **The links in the skills and in `reference.md` point to the website.**
- **Every attribute with a fixed set of values names them in its type.** The website now offers them as a choice everywhere, also where the type comes from a dependency, such as `placement` on `nldd-popover`. `nldd lint` already knew most sets. It now also warns about a value outside the set for `placement` on `nldd-menu`, `appearance` on `nldd-button-bar`, `popup-type` on `nldd-list-item-segment` and `label-alignment`, `method` and `autocomplete` on `nldd-form`. A wrong value already did nothing, so only the warning is new.

### Fixed

- **`nldd-popover` writes `aria-controls` only where its anchor can resolve it.** An anchor inside a shadow root, such as the button of an `nldd-token`, got the id of a popover in the light DOM, which an id reference cannot reach. A screen reader was pointed at nothing, and axe reported an invalid attribute value.
- **An `nldd-page` that holds nothing to focus scrolls with the keyboard.** Its scroller takes a tab stop of its own while it scrolls and nothing in it takes focus, such as a page of running text. Safari and Firefox never let Tab land in such a scroller, so the arrow keys could not reach it. A page with a link or a field in it gets no extra tab stop.
- **A page with an `nldd-shell` gives the document the surface of the shell.** Where the shell does not paint, such as the overscroll at the top and bottom of a page in Safari, the document showed the browser's own color. The `html` element now has the base surface, or the tinted one with `background="tinted"` on the shell.
- **A narrow `nldd-document-tab-bar-item` is named by the text it shows.** A tab that showed "Art. 2 WZT" was called "Artikel 2 · Wet op de Zorgtoeslag", so someone who says what they see to voice control could not reach it (WCAG 2.5.3). The full text now describes the tab.
- **`nldd-tooltip` shows in a popover that opens from a bar.** A tooltip in an open popover, menu or dialog counted the ancestors of that overlay as clipping, such as a toolbar with `overflow: hidden`. The trigger seemed out of view, so the tooltip stayed hidden. In the top layer only the overlay itself and what is in it can clip now.
- **`nldd-tooltip` and the copy outcome of `nldd-code-viewer` hear a scroll inside a component.** Both listened on the document, and a scroll event does not leave its shadow root. In an `nldd-page`, which scrolls in its own shadow root, a hover tooltip stayed on screen while its trigger scrolled away, and "Gekopieerd" stayed where it was. Both now listen on every scrolling ancestor of their trigger.
- **`nldd-tooltip` no longer flashes up when you click its trigger.** Chrome focuses a button on the press, before the click, and the tooltip showed for that focus and went again with the click. Any other focus still shows it at once.
- **`nldd-tooltip` fades out with the text it had, beside its trigger.** Feedback such as "Gekopieerd" on the copy button of `nldd-code-viewer` turned back into "Kopieer" as it went, so the label flashed in the fade. During the fade the tooltip also stood still while the page scrolled on under it.
- **`nldd lint` takes a page in a sheet or a modal dialog for an overlay, not for a pane.** An `nldd-sheet` or `nldd-modal-dialog` in a pane of `nldd-navigation-split-view` got the hints `pane-page-needs-name`, `pane-title-bar-needs-back` and `pane-title-bar-needs-level`, which are about the panes themselves. The reference, the site and `nldd lint rules` also listed a rule under every tag in its selector, also one it only excludes, such as the components a `:not()` lets through. A tag a rule excludes no longer counts.
- **`nldd-icon-button` in running text centers on the capitals beside it.** It sat on the baseline, so an `xs` button after a label stood higher than the words.

## [0.26.2](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.26.1...v0.26.2) (2026-11-17)

### Highlights

- **Components that do the same thing now share how they do it.** Sheet, window and modal dialog open, close and return focus the same way; so do the overflow menus of the toolbar, menu bar and document tab bar, the radio, checkbox and toggle groups, and the reset of every form control. Most fixes below came out of that, and the next fix in one of them reaches all of them. See Fixed.
- **Custom validation messages stay on `nldd-token-field` and `nldd-file-field`,** and `nldd-time-picker` keeps to the same bounds as `nldd-time-field`. See Fixed.
- **Menus behave in more places.** The "more" menu of `nldd-menu-bar` and `nldd-document-tab-bar` works inside a modal dialog, `nldd-menu` opens on the side that fits after a choice closed it, and `nldd-avatar-group` needs no `'unsafe-inline'` in your CSP. See Fixed.
- **4 accessibility fixes:** focus goes back to what opened `nldd-modal-dialog`, and to the overflow button when a sheet or dialog opened from that menu closes. A tooltip shown by keyboard focus no longer vanishes when the pointer crosses its trigger, and the label of `nldd-form-field` reaches the control past a hidden input. See Fixed.

### Added

- **`nldd lint` reports `value`, `min`, `max` or `step` on an `nldd-time-picker` in the `picker` slot of an `nldd-time-field`** (`time-picker-in-field-no-effect`, a warning). The field writes them onto the picker, so they do nothing there: set them on the field.

### Fixed

- **A message from `setCustomValidity()` on `nldd-token-field` and `nldd-file-field` survives the next render.** Both fields wrote their own validity after the shared one, which wiped a reason that an `nldd-validation-list` or a server had set. Their "required and empty" now goes through the same check as every other field.
- **`nldd-modal-dialog` returns focus the way `nldd-sheet` and `nldd-window` do.** After a mouse click the element that opened it gets focus back without a focus ring, and from the keyboard with one.
- **`nldd-modal-dialog` clears `open` and fires `close` when the native dialog closes on its own,** such as through a `<form method="dialog">` inside it. A `close` from a component inside the dialog no longer counts as its own.
- **`nldd-time-picker` reads `min` and `max` as generously as `nldd-time-field` does.** `min="9:00"` was a bound in the field but ignored by the wheel, which then offered times the field refused.
- **`nldd-time-field` hands `value`, `min`, `max` and `step` to a picker in its `picker` slot,** as its documentation said and `nldd-date-field` already did. A slotted picker showed every time of the day.
- **`nldd-form-field` walks past an `<input type="hidden">` to the control beside it.** A server-rendered form puts hidden fields next to its controls (the counters of a Django formset), and the label and description went to the hidden input, where no one reaches them. `nldd lint` no longer counts a hidden input as the control either, so `form-field-needs-input` reports a field that holds nothing else. (#421)
- **Focus goes back to the button of an overflow menu when a sheet or dialog opened from that menu closes,** in `nldd-toolbar` and `nldd-menu-bar`. It fell to the page, because the item that opened it was gone with the menu. (#450)
- **The "more" menu of `nldd-menu-bar` and `nldd-document-tab-bar` works inside a modal dialog.** It was placed in the page body, which a modal dialog makes inert: you saw it but could not use it. It now also follows the color scheme and language of its bar.
- **A checkbox or radio item in the overflow menu of `nldd-toolbar` shows its check mark at once and blinks before the menu closes,** like any other item. The menu was rebuilt under the click: no blink, and a group divider that should stay hidden came back.
- **A tab chosen from the overflow menu of `nldd-tab-bar` blinks and closes the menu.** The menu stayed open.
- **`nldd-token-field` gets its values back when the browser restores a page from its cache.**
- **A form reset puts every control back the way a native input does:** to its `value` or `checked` attribute as it is now, else to what it held after its first render. Each control had its own rule, and some, such as `nldd-time-field`, went back to a value they had kept from the first render even after the attribute changed. A value set after the first render, such as data that loads later, counts as an edit: a reset does not go back to it. `nldd-checkbox` and `nldd-checkbox-field` keep `indeterminate` on a reset, as a native checkbox does.
- **`nldd-menu` opens on the side that fits after a choice closed it.** In Safari and Firefox it then opened below its button, cut short and scrolling, even with room above.
- **A sheet, window or modal dialog that you open again in its `close` handler, or right after it, stays open,** and fires `close` once. It used to close again by itself. (#454)
- **The backdrop of `nldd-sheet`, `nldd-window` and `nldd-modal-dialog` closes it only when the press and the release are both on the backdrop,** so a text selection that ends outside no longer closes it.
- **A tooltip shown by focus stays when the pointer passes over its trigger and leaves.**
- **`max` and the stacking of `nldd-avatar-group` work with a Content-Security-Policy without `'unsafe-inline'` in `style-src`.** The group set its rules in a `<style>` element and now uses an adopted stylesheet. (#455)
- **The component reference in the skill lists the attributes a component inherits,** such as `accessible-description`, `accessible-described-by` and `translations`: 130 that were missing. The Vue types now type `nldd-button-bar-divider`, and `nldd-tab-bar-item` no longer shows an internal attribute.
- **`nldd lint --fix` also fixes an attribute in a JSX tag that holds a block comment.**

## [0.26.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.26.0...v0.26.1) (2026-11-17)

## [0.26.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.25.2...v0.26.0) (2026-11-17)

### Highlights

- **Many improvements to `nldd-text-editor`.** The formatting marks are hidden by default, a toolbar is markup with `text-editor-command`, and typing and pasting lists, setting `value` and copying a code block are fixed. See Breaking, Added and Fixed.
- **`nldd-keyboard-shortcut` shows the modifiers on macOS as symbols** (⌘ ⌥ ⇧ ⌃). `appearance` is now `keycap` or `text`. See Breaking and Added.
- **4 accessibility fixes:** the focus ring of a text field that a popover focuses on open, "Gekopieerd" on a code block for screen magnifiers, the help text of `nldd-form-field` next to a toolbar, and "Command" in the accessible name of a shortcut. See Added and Fixed.

### Breaking

- **`nldd-text-editor` hides the formatting marks by default.** `syntax` now defaults to `"hidden"`: the marks of bold, italic, links and headings are hidden, a bullet is a dot and a quote a line, and the marks come back where the caret or selection touches them. The value stays plain markdown. Set `syntax="visible"` to keep the dimmed marks, for people who write markdown.
- **`appearance` on `nldd-keyboard-shortcut` is now `keycap` or `text`, where it was `box` or `simple`.** The names say what you see: each key as a keycap, or the keys as plain text. The old values do nothing, and `nldd lint --fix` renames them (`keyboard-shortcut-appearance-renamed`). Keycaps no longer have a `+` between them, since they already stand apart.

### Added

- **A toolbar for `nldd-text-editor` is markup, without code to wire it.** Give each control a `text-editor-command`: a name from `runCommand()`, with an argument after a colon (`setHeading:2`, `setList:task`). Put the `nldd-toolbar` in the new `toolbar` slot, above the text inside the frame of the editor, or anywhere on the page inside an element with `text-editor-for` set to the editor's id. The editor runs the command, gives focus back to the text and keeps `selected` and `disabled` on the controls, in the toolbar's overflow menu too: undo without history, copy without a selection, bold in code. A toggle, a button, an icon button, a `<button>`, a menu item and a segmented control for the list type all work, and a control without the attribute, such as a send button, is left alone. In a growing editor the toolbar sticks below the page's own bars, and in an `embedded` editor it keeps 8px from that edge while it sticks. Two new rules report a control that drives no editor (`text-editor-command-needs-editor`) and a `text-editor-for` without an editor of that id (`text-editor-for-needs-editor`).
- **`applyChanges()` on `nldd-text-editor`, for text that comes from outside,** such as what a collaborator types in shared notes. It takes `{ from, to, insert }` changes at the same clean offsets as `replaceRange()`, all in the text before the changes. Unlike `replaceRange()`, the caret, the selection and the focus stay where they are, the changes stay out of the user's undo history, it fires no `input`, and it works on a read-only editor.
- **`nldd-keyboard-shortcut` shows the modifiers on macOS as symbols, in the order of a macOS menu.** `Cmd+Shift+Z` becomes ⇧⌘Z, as text without a `+`, so a hint reads as it does in the menus of the Mac itself. Write the keys as before; Cmd, Option, Shift and Ctrl (or Command, Alt, Control, Meta) become ⌘ ⌥ ⇧ ⌃. A screen reader reads the name, "Shift Command Z", because the speech of macOS says nothing for the symbols. On Windows and Linux the keys stay as written. The shortcut in the accessible name of a button, a toggle, a segmented control item and a tooltip says "Command" now instead of "Cmd", which was spelled out letter by letter.
- **A `button` slot on `nldd-multi-line-text-field`,** as on `nldd-text-field`, for an aid such as an `nldd-toggle-button` that starts and stops dictation, or the one action of a form that is only this field. The button sits in a row under the text, inside the border, so the text keeps its full width. The field sizes the button one step below itself, gives it a corner that follows its own and disables it with the field. A size of its own is reported by `multi-line-text-field-button-size-no-effect`. In both fields the slot now takes an `nldd-toggle-button` too, which follows the field's corner as a button does.

### Fixed

- **The compact bar of `nldd-step-bar` is as high as `nldd-progress-bar`, 8px where it was 6px.** Both show how far you are, and side by side the difference read as a mistake. Each step stays a capsule, rounded by half its height.
- **An item of `nldd-menu` that a finger presses and then scrolls keeps its own colors.** The menu dropped the press highlight while scrolling, but left the text without a color, so iOS painted it the blue of a plain button until the finger lifted. A destructive item kept its red highlight, since its colors are its own. Each item now drops the highlight itself.
- **A text field that an overlay focuses on open shows its focus ring, also when the overlay was opened with a click.** `autofocus` on an `nldd-text-field` in an `nldd-popover` put the caret in the field without the ring, and typing did not bring it back. The overlay gives a control without text its focus without a ring after a click, and did not see that the field was one you type in: its input sits in its shadow root. Every field you type in now says so itself. This holds for the text, multi-line, password, search, number, one-time code, date, time, combo box and token fields and for `nldd-text-editor` and `nldd-code-editor`.
- **The title of `nldd-accordion-item`, a collapsible `nldd-admonition` and a `details` in `nldd-rich-text` stays in place when it opens.** The highlight border that runs on under the title bar was a border of the bar, which took a pixel from it and moved the title up by half of it. It is a shadow inside the bar now, in the same width and color, which takes no room. In forced colors it does not run on between the bar and the content; the frame around it stays.
- **The bar beside a quote in `nldd-text-editor` has the light gray of `nldd-blockquote`** and of a blockquote in `nldd-rich-text`, where it had the color of the text. The color is a token of its own now, `--semantics-blockquotes-border-color`, which `--semantics-blockquotes-border` is made of.
- **"Gekopieerd" on a code block in `nldd-text-editor` stays while the pointer is on the button,** as it does in `nldd-code-viewer`. It went after 2 seconds, before someone using a screen magnifier had found it. It goes 300ms after the pointer leaves the button, on Escape, or at the next press in the editor; in a read-only editor also when the focus leaves the button. After a tap it still goes after 2 seconds.
- **`nldd-form-field` no longer takes a control in a toolbar for its input.** The formatting toolbar above an `nldd-text-editor` came first, so a click on the label focused "Vet" and the help text described the toolbar. The field now skips what sits in an `nldd-toolbar` inside it.
- **`nldd-text-editor` keeps the numbers of a numbered list when an item's text runs on to a line without indent.** Such a line belongs to the item, as in CommonMark, so the list runs on: `2.` no longer turns into `1.`. A blank line before the text, or a heading, bullet, quote, code block or `---`, still ends the list.
- **Enter on an empty list item in `nldd-text-editor` always ends the list,** also on the second item. Before, the second Enter left the bullet and put a blank line above it, and only a third Enter ended the list. In a nested list it steps one level out.
- **A marker typed where `nldd-text-editor` already put one no longer stacks.** `- ` typed on the fresh `- ` after Enter, or right after the bullet of an item with text, stays one bullet instead of `- - `, a list in a list; `2. ` on `2. ` stays `2. `, and `> ` on `> ` one quote. `1. ` typed on a later number starts a numbered list under the item above, and a marker of the other kind takes the place of the editor's: `1. ` on a fresh `- ` makes a numbered list at that level, instead of a number inside a bullet. Cmd/Ctrl+Z brings back what was typed.
- **Backspace right after a list marker in `nldd-text-editor` steps a nested item one level out.** Before, it removed the marker and left the item indented without one. Only on the first level does Backspace remove the marker, and the line leaves the list.
- **Spaces typed before a list marker in `nldd-text-editor` nest it the way markdown reads it.** One space was shown as a deeper level, but a renderer such as markdown-it reads it as the next item of the same list. The editor now puts the item one level under the item above, at the indent markdown needs (2 spaces under `- `, 3 under `1. `), or without a list above, on the first level. The numbering follows the same rule.
- **A line indented four spaces or more in `nldd-text-editor` is text, also when it starts with `-`, `#`, `>` or ```` ``` ````.** Since 0.23.0 such a line showed as a list, heading, quote or code block, while a renderer with indented code turned off (`md.disable('code')`, as the editor recommends) makes it a paragraph. The editor now shows what the page shows. In a list the four spaces count from the text of the item, so nesting works as before.
- **Text pasted at the start of a line in `nldd-text-editor` becomes the markdown it looks like.** The indent all its lines share goes, so a list indented in a mail is a list; a bullet from Word or Outlook (`•` and a tab) becomes `- `; and a pasted list nests the way typing does: with indent of its own one level under the item above, without it at the level of the empty item it lands on, without doubling its marker. A list of several lines pasted at the end of a line with text starts on the next line, instead of its first item running on in that text. Cmd/Ctrl+Z brings back the text as pasted, Cmd/Ctrl+Shift+V pastes it as it is, and nothing changes in a code block.
- **A typeahead in `nldd-text-editor` also opens after an opening bracket or quote,** as in `(@sam, pak jij dit op?)` or `"#123`, and after the marks that open bold, italic or strikethrough, so `@` right after Cmd+B opens the list too. A trigger inside a word (`piet@sam`) or after other punctuation (`https://`) stays a plain character.
- **Setting `value` on `nldd-text-editor` no longer costs the caret, the undo history or the list numbers.** Only the part that differs changes, so the caret and a selection stay with their text, and Cmd+Z undoes only what the user typed. The text stays as the app set it, without renumbering, as it already did when it was there on the first render, and it no longer comes back as `input`. The editor renumbers a list once the user edits it. `nldd-code-editor` keeps its caret and undo history the same way.
- **A keycap of `nldd-keyboard-shortcut` is rounded by a fifth of its height,** in the ratio of an icon tile and an organization avatar. It had a fixed 6px, which made a keycap with `size="inherit"` in small text rounder than one at its own size. A wide key such as Shift keeps round corners.

## [0.25.2](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.25.1...v0.25.2) (2026-11-16)

### Highlights

- **`nldd-checkbox-group`, a new component for a set of checkboxes,** the counterpart of `nldd-radio-button-group`, and **nested checkboxes**: an option can have options under it, and follows them. See Added.

### Added

- **`nldd-checkbox-group`.** Puts `nldd-checkbox-field`s together as one group, as `nldd-radio-button-group` does for radio buttons: it is named by an `nldd-form-field` or with `accessible-label`, hands `name`, `disabled` and `required` to every option, and with `required` asks for at least one checked box, not each one. Each checkbox stays a tab stop of its own.
- **Nested checkboxes.** An `nldd-checkbox-field` with `slot="children"` in another one is an option under it, as rows nest in `nldd-list-item`. The options under it are indented under its label and are a group named after it. The option above follows them: checked when all are, indeterminate when some are, unchecked when none are. Checking or unchecking it does the same to every option under it that is not disabled. It nests as deep as you need.
- **`checkbox-field-child-needs-slot`** (warn) reports a child of an `nldd-checkbox-field` that is not an `nldd-checkbox-field` with `slot="children"`, which does not render.
- **`nldd-toggle-button` takes an `interest` slot and `interestfor`,** as `nldd-button` and `nldd-icon-button` do: a popover that opens when the pointer rests on the button, on focus and on a long press, and is read as its description. For a reaction you toggle, it shows who reacted.
- **The app can decide the state of an `nldd-toggle-button`.** With `type="button"` or `"checkbox"`, `change` is cancelable: `preventDefault()` keeps the old state before it is drawn, and the app sets `selected` itself once a server has accepted the change. A radio is always chosen.
- **`accessible-described-by` and `accessible-description` on every control that takes a description,** such as `nldd-button`, `nldd-icon-button`, `nldd-toggle-button`, `nldd-link` and the input fields. `accessible-described-by` takes the IDs of elements on the page, as `aria-describedby` does, and hands them to the control inside, where an `aria-describedby` on the element would not reach. `accessible-description` takes the text itself. A description is read after the name, the role and the state, and never stands in for the name. The reference wins when both are set, and it comes after the help and error text of an `nldd-form-field`. On an `<a>` of your own in `nldd-link`, the text goes on its `aria-description`, before the hint about a new tab or a download.
- **`description-no-effect`** (warn) reports `accessible-description` next to `accessible-described-by`, and **`description-not-found`** (warn, in the browser) an ID that `accessible-described-by` does not find.
- **`card-no-card`** (warn) reports an `nldd-card` inside another `nldd-card`. A card is one thing to go to or choose; to group content visually, use `nldd-box` or a layout of your own.

### Fixed

- **The focus ring of a button in an `nldd-text-field` shows whole.** The border of the field cut it off.
- **The open list of an `nldd-dropdown` is readable in dark mode on Windows.** Its options took the light text of the dark theme on the white background Windows draws, a contrast of 1.4. The global stylesheet now colors them from the tokens, in `dist/css/dropdown.css`, which `global.css` includes.
- **The stop for Tab in `nldd-radio-button-group` and in `nldd-toggle-button-group` with `type="radio"` follows the chosen option, whoever chose it.** When the app set `checked` or `selected`, or a form reset it, Tab still landed on the option chosen before.
- **The help and error text of an `nldd-form-field` describe an `nldd-toggle-button` with `type="checkbox"` or `"radio"`.** They only reached one with `type="button"`.
- **An `nldd-card` reacts only to its own link or button.** A clickable card inside another card made the outer one draw the focus ring and the pressed shade too.
- **A press on the control of an `nldd-menu` while the chosen item blinks opens the menu again.** It used to close the menu, which was about to close anyway, so the press seemed to do nothing.
- **Space chooses an `nldd-menu-item` with an `href`, as it does every other item in the menu.** It used to scroll the page, with the menu open and moving out of view. In a `navigation` menu Space still scrolls, as on any link.
- After a tap, the chosen item of an `nldd-menu` holds for 150 ms instead of 300 ms, as long as the blink after a click.

## [0.25.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.25.0...v0.25.1) (2026-11-16)

### Highlights

- **`nldd-admonition`, a new component for a note, tip or warning in running text,** such as a `:::warning` in a markdown page. Unlike `nldd-banner` it is no live region, so nothing is read out when the page loads. See Added.
- **`nldd-accordion`, for short questions and answers that open in place.** Each item is a native `details`, so find in page opens it. See Added.
- **`<details>` in `nldd-rich-text` reads as a block,** with a tinted title bar and a chevron, so a markdown page can fold away a detail without a component. See Added.

### Added

- **`nldd-admonition`.** A note, tip or warning set apart in running text, with the variants and icons of `nldd-banner`: the title in a bar tinted in the color of the variant, the content below it on the base surface. It is a note for a screen reader (`role="note"`), not a live region, and it cannot be dismissed. With `collapsible` the title bar opens and closes the content, as a native `details` does, so find in page opens it too.
- **`nldd-accordion` and `nldd-accordion-item`.** Items that each open and close their content in place, joined into one block that looks like `details` in `nldd-rich-text`. Each item is a native `details`, so find in page opens it, and it prints open. With `exclusive` only one item is open at a time. Fold away only short, additional content: for long content, a form or a task of its own, use rows of an `nldd-list` that open an `nldd-sheet`.
- **Pattern "Lezen in een sheet".** A row of an `nldd-list` opens an `nldd-sheet` with the text that belongs to it, so the page itself never shifts. It is the choice for content too long for `nldd-accordion`, and the reading counterpart of "Bewerken in een sheet".
- **`accordion-item-needs-name`** (warn) reports an `nldd-accordion-item` without `text`, whose button would have no name.
- **`admonition-collapsible-no-effect`**, **`admonition-collapsed-no-effect`** and **`admonition-heading-level-no-effect`** (warn) report `collapsible` without `text`, `collapsed` on an admonition that does not collapse, and `heading-level` on a collapsible one, whose title is the name of a button.
- **`top-title-bar-anchor-no-effect`** (warn) reports `collapse-anchor` on an `nldd-top-title-bar` in an `nldd-page` without `sticky-header`. The bar scrolls away with the content, so it turns compact out of view and never takes over the title.
- `--semantics-disclosures-*`: the inset, the title bar (min-height, padding, gap, font) and the disclosure icon that `nldd-admonition`, `nldd-accordion-item` and `<details>` in `nldd-rich-text` share. A title of one line keeps the bar at the height of an md control, a longer one grows by its lines only.
- `--semantics-surfaces-tinted-is-hovered-background-color` and its accent, success, warning and critical versions: the hover of a bar on a tinted surface, as on the title bars of `nldd-admonition`, `nldd-accordion-item` and `<details>` in `nldd-rich-text`. In the red and orange themes the accent one is gray, like the surface it sits on.
- Opening and closing a collapsible `nldd-admonition` or a `<details>` in `nldd-rich-text` animates its height, in browsers that support `interpolate-size`. Elsewhere it opens at once.
- `<details>` and `<summary>` in `nldd-rich-text` read as a bordered block: a tinted bar with a chevron that points down to open and up to close, the content on a white surface below it, and details that follow each other joined into one block. They stay native, so find in page opens the one it finds in, and they print open where the browser supports it.

### Changed

- `nldd-term`: on a phone the definition opens with the term as a small title and a "Sluit" button. A long definition keeps the term in the bar while you scroll.

### Fixed

- Pattern "Bewerken in een sheet": the page in the sheet has `sticky-header`. Without it the title bar scrolled away with the content, so it never took over the title, and the way out went with it.
- `nldd-menu`: a tapped item stays lit from the press until the menu closes. On a phone it went dark between the press and the hold, which looked like a blink.
- `nldd-date-field`: the chosen day stays lit a moment before the calendar closes. It closed at once, so a click showed nothing. The value and `change` do not wait.
- `nldd-code-viewer`: "Gekopieerd" goes away when the page scrolls, and after a tap or a pen it goes after 2 seconds. On a phone the copy button kept its check mark and its tooltip until you tapped somewhere else.
- `nldd-tooltip`: an open tooltip stays beside its trigger when the page scrolls, and hides while the trigger is out of view. It used to stay at the edge of the screen, apart from what it describes.

## [0.25.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.24.0...v0.25.0) (2026-11-15)

### Highlights

- **A slot for text takes a `<p>` or heading of your own** in `nldd-title`, `nldd-title-cell`, `nldd-text-cell` and `nldd-identity`, so the page has its paragraphs and headings in the HTML. Text straight in such a slot no longer gets a paragraph. See Breaking.
- **`nldd-text` takes its text in a `<p>` or `<span>` of your own**, or plain text in `text`. `nldd lint --fix` wraps it in a `<p>`. See Breaking.
- **An `<a>` of your own in `nldd-link`.** The link is then in the HTML before any script runs, for search engines, link previews and reader mode, and the `<Link>` of React Router or Next goes in it, so a click no longer reloads the page. See Added.

### Breaking

- **A slot for text takes the element that carries it.** In `nldd-title`, `nldd-title-cell`, `nldd-text-cell` and `nldd-identity` a slot takes a `<p>` of your own, or a heading in the default slot of `nldd-title` and `nldd-title-cell`, with links, tags or `<time>` inside it. The paragraph or heading is then in the HTML before any script runs. The component draws a plain box around what is in a slot, and no longer a `<p>` or heading of its own: text or an inline element straight in a slot loses its paragraph, and `heading-level` on `nldd-title-cell` only applies to `text`. Put plain text in the attribute, or wrap it in a `<p>` or heading. Two new rules report it as an error: `slot-needs-element` for an inline element, and `slot-text-needs-element` in the browser for plain text.
- **`nldd-text` takes its text in a `<p>` or `<span>` of your own, or plain text in `text`.** The slot takes a `<p>`, or a `<span>` where the text is no paragraph, such as a number in a stat, with the inline elements inside it. What is in the slot is in the HTML the server sends; `text` draws a `<p>` in the browser, which is enough in an application. Text straight in `nldd-text` is no longer valid: the new rule `text-needs-element` reports it as an error, and `nldd lint --fix` wraps it in a `<p>`, so it stays in the HTML. The look of links, mentions, `<code>`, `<mark>` and `<q>` now comes from the global stylesheet: `text.css`, part of `global.css`. A page that loads only the component styles, or puts `nldd-text` in a shadow root of its own, needs `text.css` for that look: `@nldd/design-system/styles/text`.
- **`nldd lint` reads `.js` files, also in a folder.** JSX in a `.js` file, as a React app with Create React App or Docusaurus writes it, is now checked like a `.jsx` file, where it reported `file-not-read`. A folder scan skipped `.js` altogether, so it now also checks Lit templates there, and reports `file-not-read` for markup in a plain string. Both can bring new findings. A minified bundle (`.min.js`, or a file with a line of 2,000 characters or more) is left out: check a build through its HTML.
- **`nldd lint` reads MDX, and the prose of Markdown.** An `.mdx` file reported `file-not-read`; now the linter checks the components in its prose as well as in its code blocks, when you name the file. An expression in a value counts as bound, a spread as a spread, and `onClick`, `className` and `key` are read as JSX. In a `.md` file it now also checks the markup in the prose, not only the code blocks. A folder scan leaves both out, so a README or a docs site does not turn red unasked. Text that Markdown turns into a paragraph counts as one, so `text-needs-element` does not fire on it. Both can bring new findings. `--fix` works there too, and renames a tag in a mention such as `` `<nldd-app-view>` ``.

### Added

- **An `<a>` in the default slot of `nldd-link`** takes the place of the link the component draws, and gets its look from the global stylesheet: `link.css`, part of `global.css`. Everything about the link goes on the `<a>`: `href`, `target`, `rel`, `download`, its text, and an icon as an `nldd-icon` inside it. `size`, `accessible-label`, `interestfor`, `no-tab` and `disabled` keep working, `target="_blank"` on the `<a>` gets `noopener noreferrer` added to its `rel`, and the hint about another website, a new tab or a download goes on the `<a>` as `aria-description`. The component leaves an attribute you set on the `<a>` yourself alone.
- **A new kind of fix for `nldd lint --fix`.** A rule can wrap the text of an element in an element of its own (`wrap`). It only applies when the content is certain: text with a template expression or a comment is left alone, with its finding.
- **`link-anchor-attributes-no-effect`** (warn) reports `href`, `target`, `rel`, `download`, `text`, `start-icon` or `end-icon` on an `nldd-link` that holds an `<a>`, and **`link-max-one-anchor`** (warn) one with more than one `<a>`. `link-needs-href` accepts the `href` on the `<a>`.
- **`@nldd/design-system/styles/text`, `/styles/title`, `/styles/link` and `/styles/rich-text`** export the global stylesheets of the components that style plain HTML in light DOM, one by one. `global.css` includes all four; until now a site that picks its stylesheets could not import them.
- **A warning in development when a global stylesheet is missing.** The links, code and other inline elements in a `<p>` of `nldd-text`, in a heading of `nldd-title` and in an `<a>` of `nldd-link` get their look from `text.css`, `title.css` and `link.css`. A page that does not load one of them now gets a console warning, once per stylesheet, with the entry point to import. Like the other checks in the browser, it runs only with a bundler that sets `import.meta.env.DEV`.

### Changed

- **The page patterns put their headings in the slot of `nldd-title`.** A title from `text` is drawn in the browser, so a search engine that does not render the page, a link preview or reader mode saw no headings at all. A heading in the slot is in the HTML the server sends. The home, content, topic, navigation and page structure patterns now do this, and the JSDoc of `nldd-title` says when the slot matters: on a page of a website. In an application `text` with `heading-level` stays enough.
- **A tapped menu item lights up and holds before the menu closes**, instead of blinking. A tap has no hover to blink from, so the blink came out of nothing and read as a flicker. A mouse or keyboard keeps the blink.

### Fixed

- **`nldd-title` accepts a `<p>`** in its `overline` and `supporting-text` slots, as the attributes draw it, and in its default slot for a title that is no heading. `pure` reported it, so the slot lost the paragraph the attribute has. A link, `<strong>` or `<code>` in such a `<p>` gets the same look as in the heading.
- **The package imports on a server.** A framework that renders pages on the server (Next, Docusaurus, Astro, Remix) loads its modules in Node, and 38 of the 132 entry points stopped the build there: the main entry and every component with a tooltip, through a `matchMedia` call, and `nldd-form`, `nldd-form-section` and `nldd-button-bar-divider` (in the `button-bar` entry point), which extend `HTMLElement` without Lit. A plain `import '@nldd/design-system'` or a subpath import now works in shared code, without a check for `window` around it. The components still render in the browser: without JavaScript, what they draw in their shadow root is not in the HTML.

## [0.24.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.23.0...v0.24.0) (2026-11-14)

### Highlights

- **A popover that opens on interest instead of on a click.** Put an `nldd-popover` in the new `interest` slot of `nldd-button` or `nldd-icon-button`, or point at one with the new `interestfor` on those and on `nldd-link`, and it opens when the pointer rests on the control, when the control gets keyboard focus, and on a long press on touch. The control keeps its own click, so a reaction badge can toggle the reaction and still show who reacted, and a link can preview where it goes. See Added.
- **`nldd-term` explains a term in running text.** The term stays in the sentence with a dotted underline and opens its definition in a popover. A term injected into content needs no ARIA of its own. See Added.

### Breaking

- **`background="accent-tinted"` is gone from the page sections and `nldd-hero`.** A whole section in the accent tint drew too much attention and did not read well. Use `tinted`, or put the content that belongs to the service in an `nldd-card` or `nldd-box` with `background="accent-tinted"`, which keep it. `nldd lint` reports the old value.
- **The translation keys `components.date-field.cancel-action` and `components.time-field.cancel-action` are gone,** now that the bottom sheet closes with "Klaar". An override of them no longer shows anywhere. `nldd lint` names `components.date-field.confirm-action` and `components.time-field.confirm-action` in their place.

### Added

- **`nldd-term`** — a term in running text with its definition behind it, such as a legal term from a glossary. A click, a tap, Enter or Space opens the definition in a popover, a bottom sheet on sm, and focus moves into it and back to the term when it closes. The term is the control, with its expanded state, and wraps with the sentence. A short definition goes in `definition`, as text, with an optional `source` and `source-href` under it, such as a glossary or an article of law. A longer one, with paragraphs or links, is an `nldd-popover` of your own that `popovertarget` points at, and every term for the same concept can share it. Mark only the first occurrence of a concept in a question or section: the underline is the only sign of the control, so it does not get lighter.
- **`term-needs-definition`, `term-max-one-definition`** (warn): an `nldd-term` without `definition` or `popovertarget` opens nothing, and one with both shows only the popover. **`term-source-no-effect`** and **`term-source-href-no-effect`** (warn) report a `source` next to `popovertarget` and a `source-href` without `source`. In a dev build, **`term-popovertarget-not-found`** (warn) reports a `popovertarget` that finds no `nldd-popover`.
- **`interest` slot on `nldd-button` and `nldd-icon-button`, and `interestfor` on those and on `nldd-link`.** `interestfor` takes the id of a popover elsewhere, as `popovertarget` does for a click: for a link in a `<p>`, where a popover of your own markup would break the paragraph, or for one popover that several controls share. A slotted popover wins. The popover describes the control: focus stays where it is, its content is read as the control's description, Escape closes it wherever focus is, and the pointer can move onto it without closing it. On `nldd-icon-button` it takes the place of the button's own tooltip, which comes back when the popover goes. It holds information only: what a hover opens cannot be reached with the keyboard, so use the `popup` slot for content you act on. It does not open over a menu the button opened.
- **`interestfor-no-effect`** (warn) reports a button with both `interestfor` and a popover in its `interest` slot. In a dev build, **`interestfor-not-found`** (warn) reports an `interestfor` that finds no `nldd-popover`.
- **`skip-link-needs-text`** (hint): a skip link outside the header of a page only says "Sla over". Name what it skips with `text`.

### Changed

- **`popover-needs-name` no longer asks for `accessible-label` on a popover in the `interest` slot.** There its content is the description of the button, and a label would be read in its place.
- **The bottom sheet of `nldd-date-field` and `nldd-time-field` closes with "Klaar" instead of "Annuleer".** A picked date is already in the field, and the time wheels keep what they show, as a native wheel does: you turn back to change your mind. On sm the time sheet has "Klaar" in its title bar only, and no button below the wheels. Escape still puts the old time back. The old translation keys are gone, see Breaking.
- **The wheels of `nldd-time-picker` fade over every row above and below the selection,** so they read as a wheel. The fade follows `rows`.
- **The time wheels of `nldd-time-field` get fewer rows when the window is short.** They show 7, and down to 3 when the picker would otherwise run off the window, so it never scrolls. They grow back when the window does.
- **A chosen `nldd-menu-item` blinks once before the menu closes,** as on macOS, so you see what you picked. `select` still fires at once. Not with `prefers-reduced-motion`, and not in a `variant="listbox"` menu, such as the one in `nldd-combo-box` and `nldd-token-field`, where the field shows the choice itself.
- **`nldd-menu` and `nldd-popover` fade at the edge where they scroll,** at the bottom while there is more below and at the top once you have scrolled. The content itself fades, so it works on any background, also a tinted box or an image in a popover. The popover now scrolls in an element inside it, and the popover itself no longer does. In a browser without scroll-driven animations there is no fade.
- **`nldd-skip-link` says "Ga naar de hoofdinhoud" around the header of a page,** in `slot="header"` of `nldd-page` or around an `nldd-top-navigation-bar`, where it knows what follows. Elsewhere its default stays "Sla over". `text` still wins. The new key is `components.skip-link.to-main-content-action`.

### Fixed

- **A long `nldd-tag` ran out of its container.** Its text now wraps onto more lines, and the tag gets taller.
- **Bold, italic or strikethrough with nothing selected left `****` in the value of `nldd-text-editor`** when you typed nothing after it. The empty pair now goes away when the caret moves on.
- **A format command on an `nldd-text-editor` that never had focus worked at the start of the text.** It now works at the end, where you expect to go on typing.
- **The fade at the end of `nldd-date-field` and `nldd-time-field` stuck out past the rounded corner** of a field without a picker button. It now follows the field's corner radius.
- **`hide()` on `nldd-popover` right after `show()` did nothing.** It now closes the popover, also before the browser has reported that it opened.
- **"Gekopieerd" on the copy button of `nldd-code-viewer` disappeared after 2 seconds,** also with the pointer or the focus still on the button (WCAG 1.4.13). It now stays until the pointer leaves the button, focus moves on, or Escape, like a failed copy already did.
- **The clock button in `nldd-time-field` had a rounder corner than the field around it.** It now follows the field's corner, as the calendar button in `nldd-date-field` already did.

## [0.23.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.22.0...v0.23.0) (2026-11-13)

### Highlights

- **Rounder corners, and a button in a field follows the field's corner.** See Changed.
- **`nldd lint` checks the tokens your CSS names.** A `var(--semantics-…)` that does not exist fails without a sound in the browser: the declaration is dropped. The linter now reports it, and for a token that was removed it says the last version that had it. See Added.
- **`nldd lint --pure` works on a built site.** It recognizes the system's own CSS in a bundle, also minified, and reports only the app's. See Fixed.
- **Text takes the color of the surface it sits on.** `nldd-text`, `nldd-title` and `nldd-rich-text` follow the hero panel, a tooltip and a selected row, and your own component can pass its colors the same way. Their `color="inherit"` is gone. See Breaking, Added and Changed.
- **3 accessibility fixes:** an `nldd-menu-item` that opens a new tab or another website says so, `list` on `nldd-container` makes a row of tags or cards a list for a screen reader, and the secondary text in `nldd-tooltip` has enough contrast. See Added and Fixed.

### Breaking

- **The old `sidebar` names on `nldd-navigation-split-view` are gone.** Use `primary-sidebar-as-sheet`, `primary-sidebar-accessible-label`, `slot="primary-sidebar"`, `showPrimarySidebarSheet()` and `hidePrimarySidebarSheet()`. `nldd lint --fix` renames the attributes and the slot; the two methods you rename yourself.
- **`--semantics-buttons-inherit-filled-content-color` is removed.** The label of an `inherit-filled` button takes `--context-background-color`, so the token had no effect. `nldd lint` names that variable where you read the old one.
- **`box` on `nldd-icon` is now `tile`.** It draws the icon on a tile, the square that shares its corner with an organization `nldd-avatar`. `nldd lint --fix` renames it.
- **`--context-parent-background-color` is now `--context-background-color`.** It is the background of the nearest surface, not of the parent. `nldd lint` names the new name.
- **What sits on a colored surface of your own takes its colors from the context, not from `color`.** The spinner, `color="content"` on `nldd-badge` and `nldd-avatar`, the mark of a `content` checkbox, radio button or switch, and the label of a `content-filled` button used to fall back to the text color or a computed contrast. They now read `--context-content-color` and `--context-background-color`, which default to the page colors. Set both on the element that paints the surface. The defaults resolve on `:root`, so a subtree that redefines `--semantics-content-*`, such as a local theme, sets the context there too.
- **`color="inherit"` is now `color="content"`** on `nldd-avatar`, `nldd-badge`, `nldd-keyboard-shortcut`, `nldd-checkbox`, `nldd-radio-button`, `nldd-switch` and their fields. The value takes the content color of the context, not the CSS `color` around it. `nldd lint --fix` renames it.
- **`color` is gone from `nldd-title` and `nldd-rich-text`, and `color="inherit"` from `nldd-text`.** Text takes the colors its surface passes on, so on the accent hero, in a tooltip or in a selected row it needs no attribute. Where your own CSS paints a surface and sets `color`, set `--context-content-color` with it, and the secondary and the three link colors where they differ. `nldd lint` reports the old attribute.
- **`inherit-filled` and `inherit-tinted` are now `content-filled` and `content-tinted`** on `nldd-button`, `nldd-icon-button`, `nldd-split-button` and `nldd-button-bar`. They take their colors from `--context-content-color`, not the CSS `color` around them, like every other `content` value. `nldd lint --fix` renames them. Their tokens move with them, `inherit` becoming `content` in the name: `--semantics-buttons-inherit-tinted-background-color`, `--semantics-buttons-inherit-tinted-content-color`, `--semantics-buttons-inherit-tinted-content-secondary-color`, `--semantics-buttons-inherit-tinted-highlight-border-color`, `--semantics-buttons-inherit-tinted-divider-color`, `--semantics-buttons-inherit-filled-background-color`, `--semantics-buttons-inherit-filled-content-secondary-color`, `--semantics-buttons-inherit-filled-highlight-border-color`, `--semantics-buttons-inherit-filled-divider-color`. `nldd lint` names the new name where you read an old one.
- **`nldd-icon` takes `--context-content-color` by default,** not the CSS `color` of its parent. Inside a component of the system nothing changes. In your own markup, set `--context-content-color` where you set `color`.
- **The functional colors of `nldd-icon` are named as on `nldd-text`.** `color="primary-content"` is now `content`, the default, and `secondary-content` is now `secondary`. `nldd lint --fix` renames them.

### Added

- **`token-not-found`** (warn): a `var(--primitives-…)`, `var(--semantics-…)`, `var(--components-…)` or `var(--context-…)` that is not in this version, in a stylesheet, a `<style>` block, a `style` attribute or a style object. A token the project declares itself counts as its own. `nldd lint` now reads `.css`, `.scss`, `.sass` and `.less` files that name a token, also without `--pure`.
- **`link-context-needs-states`** (warn): a CSS rule or `style` that sets one or two of the three link colors. A link on that surface turns back to the default blue on hover or press.
- **`local-variable-no-override`** (warn): an app that sets a `--_*` variable of a component, such as `--_button-gap`. Those belong to the inside of one component and can change in any release.
- **`translation-key-not-found`** (warn): a key in the `translations` of one element that the element does not read, in an attribute written as JSON or an object in JSX. It names the component that has the key, or for a renamed key the new name, such as `components.split-button.show-options-action` for `menu-action`. In a dev build the element warns about such a key in the console too, as `setTranslations()` already did for the whole package.
- **`file-not-read`** (warn): a file with `nldd-*` markup the linter cannot read, such as an `.astro` file or a plain template string in a script. It used to report such a file as clean.
- **Go templates and Lit in JavaScript.** `nldd lint` reads `.tmpl` and `.gohtml` as HTML, also in a project scan, and the `html` templates in a `.js` or `.mjs` file you name.
- **Ten context variables for your own components.** `--context-background-color`, `--context-content-color`, the secondary, accent, success, warning and critical content colors, and `--context-link-color` with its `-is-hovered-color` and `-is-active-color` tell what sits on a surface which colors to use. Set them on a surface your own component paints, so text, links and components on it follow. They default to the page colors on `:root`, so a `var()` needs no fallback.
- **The tokens of each version in the package.** `lint/data.generated.json` lists every token and every removed token with the last version that had it, so `npx @nldd/design-system@<version> lint` tells you which of yours an upgrade removes.
- **`target` and `rel` on `nldd-menu-item`.** An item with an `href` opens where `target` says, gets `noopener noreferrer` with `_blank`, and tells a screen reader "opent in nieuw tabblad" or "andere website", as `nldd-link` does.
- **`line-numbers` on `nldd-code-viewer`.** A column with the number of each line, the same as in a diff. A screen reader skips it and a copy leaves it out.
- **`sidebar-section-only` on anything inside `nldd-sidebar-section`.** `collapsed` shows an element only while the sidebar is a sheet, such as the button that opens it, and `expanded` only while it is a column. It works at any depth, also on an `nldd-toolbar-item`, so the content page and filtering patterns need no CSS of their own. `nldd lint` knows it as an attribute of whatever it sits on inside the section.
- **`--semantics-tiles-corner-radius`**, the corner of a square with a symbol in it: a `tile` on `nldd-icon` and an organization `nldd-avatar`. It is 20%, a fifth of the size, so the shape stays the same at every size.
- **`list` on `nldd-container`.** The container becomes a list for a screen reader and each child an item, so a row of tags or a group of cards says how many there are and can be skipped (WCAG 1.3.1).
- **`--semantics-tooltips-content-secondary-color`**, the color of secondary text in a tooltip, such as a keyboard shortcut. A theme sets it like the secondary color of any other surface.

### Changed

- **Corner radius tokens.** The scale steps by 2px up to `lg`: `--primitives-corner-radius-xxs` is 4px, `xs` 6px, `sm` 8px, `md` 10px and `lg` 12px, then `xl` 16px and `xxl` 20px. `xxxl` stays 24px. Controls, tooltips, tags, cards, tables and editors get rounder corners with it.
- **Surfaces are rounder: 16px instead of 12px.** `--semantics-surfaces-corner-radius` points to `xl`, so `nldd-card`, `nldd-box`, `nldd-banner`, `nldd-sidebar-section`, the kanban columns, `nldd-code-viewer`, code blocks and `nldd-text-editor` sit clearly rounder than the controls in them. A framed `nldd-list` keeps 12px, as a control within a surface.
- **The tabs of `nldd-document-tab-bar` sit 4px apart,** and so does the overflow button, so they read as one row of documents. The buttons at the end keep 8px.
- **The rows of a framed `nldd-list` follow its corner.** A row takes the frame's corner minus the 4px around it, and its text and divider start where that corner ends, so frame and row share a center at any radius.
- **A control inside a field takes its corner from the field.** A button in `nldd-text-field`, `nldd-search-field`, `nldd-combo-box`, `nldd-date-field`, `nldd-file-field` or the search bar of `nldd-list`, the steppers of `nldd-number-field` and the tokens in `nldd-token-field` get the field's radius minus the space around them, so both corners share a center. An `sm` button in an `md` field has a 5px corner instead of the 8px it has on its own.
- **The functional colors of `nldd-icon` follow the surface.** `content`, `secondary`, `accent`, `critical`, `warning` and `success` read the `--context-content-*` a surface sets, as `nldd-text` does. On the accent hero, in a tooltip or in a selected row such an icon took the page's color, while the text beside it took the surface's.
- **A link takes the text color of a colored surface.** On the accent panel of `nldd-hero`, in a tooltip and in a highlighted row, a link in `nldd-rich-text`, `nldd-text` or `nldd-title`, `nldd-link`, `nldd-breadcrumbs` and the links of `nldd-form-field` are no longer blue on blue, in every state.
- **A component that changes its text color passes it on.** Every rule in the design system that sets `color` sets `--context-content-color` next to it: buttons, tags, segmented controls, the current tab, the selected page in pagination, labels, captions and the other text with a color of its own. A spinner, badge, icon or text inside takes that color.
- **The accent and status colors of `nldd-text` follow the surface,** through the `--context-content-*` it passes on, like the icon.
- **Every surface starts text at the default colors again.** `nldd-card`, `nldd-box`, `nldd-sheet`, `nldd-popover`, `nldd-menu`, `nldd-modal-dialog`, `nldd-window`, the page sections, the split views, `nldd-shell` and `nldd-page` reset the content colors next to their background, so text in a card inside a selected row no longer takes the row's color.
- **`nldd-text-editor` keeps a line indented four spaces as text.** In CommonMark it starts a code block, which in a field for prose is pasted or indented text. A fenced block is still code. Turn indented code off in your renderer too, such as `md.disable('code')` in markdown-it, so the page shows what the editor showed.
- **The corner of an organization `nldd-avatar` is a fifth of its size,** like a `tile` on `nldd-icon`. It was a fixed 10px, almost round at 16px and almost square at 96px. Both read the new `--semantics-tiles-corner-radius`, so a theme sets them together.
- **`initials` on `nldd-avatar` takes 4 characters instead of 3,** for an organization acronym such as LVVN. Wide initials scale down to fit the shape. Four characters read well from 40px; below that, use a shorter form.
- **The documentation of `current` on `nldd-list-item` says an audit fails its fill** on 1.4.1 and 1.4.11 where nothing else shows the place, such as a table of contents that follows the scroll.

### Fixed

- **A scrolling `nldd-list type="listbox"` stays inside its frame.** A row scrolling past the top no longer pokes out of the rounded corner or covers the border.
- **A `tile` on `nldd-icon` sat on the line with the bottom of its glyph.** In running text it sank below the text, and a line with a tile was lower than the same line without one. It now sits on the line with its own bottom, as an icon without a tile does.
- **`nldd-avatar` and a `tile` on `nldd-icon` stretched into a rectangle in a row with a taller neighbor.** A fixed `size` now sets the height as well as the width, so both stay square.
- **The secondary text in `nldd-tooltip` has enough contrast.** It was the tooltip's white at 75%, about 4.3:1 on the light tooltip, below the 4.5:1 that small text needs. It now reads `--semantics-tooltips-content-secondary-color`, at 4.95:1 in light and 5.36:1 in dark.
- **On a phone, the chosen time in `nldd-time-field` no longer flashes in the wrong color as the sheet slides in.** iOS Safari briefly drew the columns of `nldd-time-picker` over its selection, so the chosen hour and minute showed dark on the selection color. The selection now stays on top.
- **`nldd lint --pure` reported the system's own CSS on a built site.** A bundler gives the stylesheet another name and minifies it, so every block of it counted as the app's own, and so did the `<link>` to it. The linter now knows the system's CSS by what each rule selects and sets, which survives bundling, and judges a linked stylesheet by what is in it.

## [0.22.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.21.1...v0.22.0) (2026-11-11)

### Highlights

- **Small controls are 34px high instead of 32px.** See Changed.
- **Typography.** `nldd-title` takes its size from its level, and its sizes are `display-1` to `display-6`, also on `nldd-title-cell`. A title without a level is body text. Its overline and supporting text grow and shrink with it, and a link or `strong` in its heading looks as it does in `nldd-text`. `nldd-blockquote` has a `size` with `lg` for a quote that stands out, keeps a line at about the same number of characters at every size, and marks the quote with a light gray line. See Breaking, Added and Changed.
- **2 accessibility fixes:** one contentinfo landmark for a page with an `nldd-page-footer`, and a real heading for each level in the menu sheet of `nldd-top-navigation-bar`. See Changed and Fixed.
- **11 other fixes,** among them a long `nldd-list` that no longer blocks the page, and a required checkbox, switch or radio group that holds the form until it is answered. See Fixed.
- **6 breaking changes.** Three are about the sizes of `nldd-title` and `nldd-title-cell`, the others are the frame of the editors, the rename to `nldd-reorder-handle-cell` and plain event names. `nldd lint --fix` makes most of the renames for you. The event names you search for yourself. See Breaking.

### Breaking

- **`nldd-title` takes its size from its level, and `size` takes `display-1` to `display-6` instead of a number.** An h2 looks like `display-2` without a `size` of its own, and so does an `<h2>` you put in the default slot. Set `size` where a heading should look smaller than its place, not a lower level. A title with a `heading-level` other than 3 and no `size` changes size: give it `size="display-3"` to keep the old look. `nldd lint --fix` renames the numbers to `display-n`, the same names as the display sizes of `nldd-text`.
- **An `nldd-title` without a level shows as body text.** It was `display-3`, which made a paragraph look like a heading. A `size` or custom size does nothing without a level now. Give the title a `heading-level` or a heading in the slot, or use `nldd-text` with a display size for large letters that are not a heading. `nldd lint` finds these titles: `title-needs-heading-level` was a hint and is now a warning.
- **`nldd-title-cell` takes `display-1` to `display-6` for `size` instead of a number,** like `nldd-title`. Its default stays `display-5`, and `display-6` in a table row: unlike a title, a cell does not take its size from `heading-level`, so every row in a list looks the same. `nldd lint --fix` renames the numbers.

- **`nldd-text-editor` and `nldd-code-editor` have a frame by default, and `appearance` is gone.** An editor without `appearance` now gets the border, fill, padding and focus ring of the other input fields. For an editor inside a composition that provides those itself, such as a message field with its own toolbar, set the boolean `embedded`. `nldd lint --fix` replaces `appearance="simple"` with `embedded` and removes `appearance="input-field"`, which does nothing now. An editor that had no `appearance` and sits in a frame of its own needs `embedded` by hand, because the linter cannot tell it apart from one that should get the frame.

- **`nldd-drag-handle-cell` is now `nldd-reorder-handle-cell`, and `reorderable-only` is now `reorder-handle`.** The names follow `reorderable` and `nldd-reorder` on the list. `reorder-handle` is an attribute of every cell now, so typed JSX accepts it, and it makes that cell the grip: an `nldd-cell` with a control of your own, or a cell without one. The cell shows only while the list is `reorderable`, as before. `nldd-reorder-handle-cell` carries the attribute by itself, so it needs nothing else. The translation key is `components.reorder-handle-cell.accessible-label`. `nldd lint --fix` renames the tag, its import and the attribute.

- **Events have a plain name without `nldd-`, in kebab-case, like `change` and `close` on the platform.** Rename your listeners; `nldd lint` cannot find them, so search your code for the old names:

  | Component | Was | Is now |
  |---|---|---|
  | `nldd-list`, `nldd-document-tab-bar` | `nldd-reorder` | `reorder` |
  | `nldd-kanban` | `nldd-move`, `nldd-move-denied` | `move`, `move-denied` |
  | `nldd-tab-bar`, `nldd-document-tab-bar` | `tabchange` | `tab-change` |
  | `nldd-document-tab-bar` | `tabdismiss`, `tabempty` | `tab-dismiss`, `tab-empty` |
  | `nldd-one-time-code-field` | `nldd-complete` | `complete` |
  | `nldd-text-editor` | `nldd-text-editor-state`, `-mention`, `-typeahead`, `-annotation-click` | `state-change`, `mention`, `typeahead`, `annotation-click` |
  | `nldd-tooltip` | `nldd-tooltip-dismiss` | `dismiss` |
  | `nldd-just-in-time-education` | `nldd-close` | `close` |

  The `dismiss` of `nldd-tooltip` and the `close` of `nldd-just-in-time-education` no longer bubble, like `close` on a dialog: under their plain names they would reach an `nldd-banner`, `nldd-notification`, sheet or dialog around them, which fire the same name for themselves. Listen on the element itself.

### Added

- **`nldd-blockquote` has a `size`: `md`, the size it has now, and `lg` for a quote that stands out on its own, such as on a landing page.** Only the quote grows, to 23, 29 and 36px from sm to lg; the attribution and the border stay as they are. A custom size never goes below the size from `size`.
- **A link, `strong`, `em`, `code`, `mark` and `q` in a heading in the default slot of `nldd-title` look as they do in `nldd-text`.** A link had the browser's own blue. The styling comes from `title.css`, a global stylesheet like `rich-text.css`, because a shadow root cannot reach inside a slotted heading. `global.css` includes it; import `dist/css/title.css` yourself if you pick stylesheets one by one.
- **Four design guidelines for forms and screens.** Put labels above the field, beside it only when height is short, and keep one alignment per form. Make a field as wide as its answer, so it says up front what is expected. A default serves the user, and a radio group has no preselection when there is no clear majority. Let the title of a screen follow the link or button that led to it.
- **`data-scheme` on `<html>` is described on the Themes page.** `light` and `dark` fix the scheme, and without the attribute the page follows the system. It was public API already, used by the Storybook switch, but only the skill named it.
- **A design guideline for placeholders in code.** A value the reader fills in is written as `<org-id>`, in the code and in the sentence around it. Pasted unchanged, the command fails in the shell, and the placeholder stays recognizable in a terminal, a chat or a ticket, where formatting is gone.
- **`width` on `nldd-image` takes a CSS length, such as `20rem` or `50%`, next to a number of pixels.** The image is never wider than its parent. Only a number also serves as the width hint on the `<img>`, so with a length you reserve space with `height` or `aspect-ratio`.
- **`nldd-rich-text` warns in development when bare text or an inline element such as `strong` is a direct child.** Each one lands in a column of 0px and shows one word per line, without any other sign. The content is HTML made of block elements, so whoever produces it, a server, a CMS or a markdown renderer, wraps text in a `p`. Plain text, where a component has no attribute for it, goes in `nldd-text`. The rule is `rich-text-no-inline-content`, as `warn`.
- **The `end` slot of `nldd-title` is for one thing, and a new hint says so.** A button, a menu or a badge sits there; more actions go in an `nldd-toolbar` below the title, which moves what does not fit to its overflow menu on a narrow screen. A row of buttons in the slot gets no width there and overflows the page. The rule is `title-end-max-one-action`, as `hint`.
- **`action-goes-on-button` warns about an element around the buttons in the `actions` slot of `nldd-modal-dialog` or `nldd-inline-dialog`.** A `div` or an `nldd-button-group` there puts a group inside the group the dialog makes itself, with its own gap and no stacking on a narrow screen. Put `slot="actions"` on each `nldd-button`; a component of your own that renders a set returns a fragment. A component of your own in the slot is not reported in source; the browser and built HTML see what it renders. The rule comes as `warn`.

### Changed

- **`page-footer-goes-in-page` also warns about an `nldd-page-footer` outside the `footer` slot of `nldd-page`,** not only one inside a section. The footer has no landmark of its own any more; the page around it gives it one.
- **`button-group-needs-width` names the way out that keeps the group as wide as its buttons: `orientation="horizontal"`.** It only said to give the group or its parent a width.
- **A report or a proposal goes through a GitHub issue, from inside NLDD too.** The `nldd-design-contribute` skill and `CONTRIBUTING.md` no longer offer the Mattermost channel as a second route.
- **The design guideline on a choice from a fixed set names numbers and makes the dropdown a last resort.** Up to 7 options are all in view, in a radio group, a toggle button group or, for 2 to 5 short ones in one row, a segmented control. Above 7, an `nldd-combo-box` with autocomplete. An `nldd-dropdown` is the last resort, as Luke Wroblewski argues, because it hides its options, takes an extra step to see them and is the hardest on touch and with assistive technology.
- **The overline and supporting text of `nldd-title` grow and shrink with the title.** The overline is md from `display-1` to `display-3`, sm at 4 and 5 and xs at 6, so it no longer gets lost above a large title. The supporting text stays md, and sm at 5 and 6. Both keep to the width of a line of reading (40em), like `nldd-text`, and break into balanced lines.
- **An `nldd-blockquote` is as wide as 30em of its own letters, instead of a fixed 720px.** A line holds about the same number of characters at every size, so a large quote no longer breaks after every few words. At the default size it is about as wide as before. Within that, it takes the width of its parent, as before.
- **The line before a quote is a light gray instead of the text color,** in `nldd-blockquote` and in a `<blockquote>` in `nldd-rich-text`. It marks the quote without drawing the eye away from it. `--semantics-blockquotes-border` now points to `--primitives-color-neutral-200`, and to `neutral-250` in dark mode, where the background is lighter too.
- **Every row in `nldd-page-footer` keeps its own padding, also at the bottom, and the ribbon adds a fixed 16px below it.** The ribbon reaches a few pixels into the padding of the last row, since the gray beside it reads as room too. Ending on the default slot, the ribbon sits 20, 26 or 40px under the content, where it sat 16px. A footer with a single row has the same padding above and below; it had up to 40px above and 12 to 16px below. Without a ribbon, the last row has its own padding below too.
- **`nldd-banner` leaves 4px more room below its actions.** A filled button on the padding edge looked closer to the bottom than the icon and text did to the top.
- **The histogram bars of `nldd-slider` have a highlight border, like the track and the fill.** A selected bar takes the border of the fill, so in dark mode it no longer looks flat next to it.
- **The title of a level in the menu sheet of `nldd-top-navigation-bar` is an h2.** It was a paragraph that looked like a heading.
- **Small controls are 34px high instead of 32px.** `--semantics-controls-sm-min-size` grew by 2px, and everything built on it grows along: buttons, icon buttons, fields and dropdowns at `size="sm"`, the track of `nldd-switch` and the dismiss button of `nldd-banner` and `nldd-notification`. A small field and a small button next to each other stay the same height.

### Removed

- **`--semantics-blockquotes-max-width`.** `nldd-blockquote` measures its width in em now, and nothing else read this token.

### Fixed

- **A long `nldd-list` no longer blocks the page while it renders.** Each `nldd-list-item` measured its divider right after its own first render, and each measurement forced a layout of the whole page over a list that grew row by row: 6000 rows took a minute. The rows now share one observer that measures them all first and writes their insets after, once the page is laid out and before it paints: 6000 rows take about a second, without a frame of full-width dividers.
- **`nldd-page-footer` in `nldd-page` is one contentinfo, not one inside another.** The footer set `role="contentinfo"` on itself, inside the footer of the page that already is the contentinfo. The page now carries the landmark alone, and drops it as it drops the others for a page beside another one. Measured in Safari: the page's own footer reaches VoiceOver, so nothing is lost.
- **`modal-dialog-needs-two-actions` counts only the `nldd-button`s in the slot.** It counted what carried `slot="actions"`, so a wrapper with two buttons inside read as one action.
- **A required `nldd-checkbox-field` or `nldd-switch-field` stops the form until it is checked, and `nldd-switch-field` submits its value.** The checkbox field let an unchecked required box through, so a required consent went out empty: the checkbox that carries `required` sits in a shadow root of its own, out of the form's reach. The switch field was not tied to the form at all, so it submitted nothing under its `name`, and a reset left it as it was. Both now answer for themselves, in the browser's own words for an unchecked box.
- **A required `nldd-radio-button-group` in `nldd-form` shows its error.** The form marked each option `invalid`, while the field and its validation list read the group, so a submit did nothing and the screen said nothing. The group now carries the mark while any option has it. And the options lose their mark once one is chosen: the form listened only for `input`, which `nldd-radio-button-field` never fires, so they stayed marked after a choice.
- **`nldd-list` and `nldd-list-item` load in any order, as the autoloader does.** With the list first, it read its rows before they were rows and ran into endless recursion; with the rows first, each row read the appearance of a list that was not defined yet. The list now brings `nldd-list-item` along, and a row waits for its list to push its state.
- **An `nldd-top-title-bar` with `collapse-anchor` loads before its `nldd-page` without an error.** It listened to the scroll target of a page that was not defined yet. It now waits for the page.
- **An `nldd-segmented-control` with `width="fit-content"` keeps to its content in an `nldd-form-field`.** The field lays out its control in a flex column, which stretched it to the full width of the field. It now holds on to its own width in any flex or grid parent.
- **An `nldd-image` with a numeric `width` keeps that width in an `nldd-rich-text`.** The rich text caps each child at the column width, and that rule beat the cap of the image itself, so the image filled the column. The image now sets its width inline, still never wider than its parent.
- **An `nldd-popover` that is a bottom sheet on a small screen slides down when it closes, in Safari too.** Safari cannot keep a closing popover in the top layer, so it vanished at once. The popover now slides down while it is still open and closes after. On sm it is a manual popover now, which closes itself on a tap on the backdrop, Escape, its anchor or `hide()`, so every way out slides. One thing goes with that: a close request from the system, such as the back gesture on Android, no longer closes the sheet. A `popover` you set yourself is left alone.
- **In Safari, `nldd-time-picker` answers the mouse right after a click.** After a value glided into the selection, the values no longer lit up on hover or took a click until the mouse moved. Safari sends a last scroll event once the glide has ended, and the picker took it for you scrolling. It now recognizes a scroll it made itself. Its numbers can no longer be selected as text, in the columns or in the selection.
- **`nldd-time-picker` no longer shows one time while the wheel stands on another.** On iOS a swipe could pause long enough to pass for its end. The picker recorded that value and then ignored the scrolling that followed, so the wheel came to rest on another hour while the selection kept the first. The picker now reads every scroll that comes to rest, its own included, and waits for `scrollend` where the browser has it. `nldd-time-field` gets this too.


## [0.21.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.21.0...v0.21.1) (2026-11-09)

### Highlights

- **`nldd lint --pure` checks that an app has no styling of its own:** no `class`, `style`, styled plain HTML or stylesheet. See Added.

### Added

- **`nldd lint --pure` checks that everything comes from the system.** A new group of rules, `pure`, reports a `class` or `className` (also a bound one, and Angular's `[ngClass]`), a `style`, plain HTML that styles something (`div`, a `span` with text, `p`, `h2`, `button`, `img` and the like) and a stylesheet of your own, block by block: a CSS file, a `<style>` block in Vue, a `<style>` or stylesheet link in HTML. Plain HTML a component styles itself stays allowed, such as the `<select>` in `nldd-dropdown`, your own `<form>` in `nldd-form` and the text in `nldd-rich-text`, and so does what is inside an `<svg>`. The group is off unless a project turns it on, with `--pure` or with `"rules": { "pure": "error" }` in `.nldd-lint.json`, so nobody's CI turns red unasked. Run it on source, not on a build: in a bundle the system's CSS can no longer be told from the app's own.
- **`nldd lint --tighten-baseline` lowers the baseline to what is still there, and never raises it.** With it a baseline is a ratchet: a file can only get cleaner, and the summary (also in JSON and as a GitHub notice) says when the baseline accepts more than it needs to. A file that moved takes its entry along when it still holds exactly what was accepted. A rule that is off keeps what it accepted. An `--update-baseline` without the group pure keeps what that group accepted.
- **The reference says which plain HTML a component styles itself,** for `nldd-text`, `nldd-rich-text`, `nldd-title`, `nldd-dropdown`, `nldd-form`, `nldd-form-field-help-text`, `nldd-image`, `nldd-identity`, `nldd-hero` and `nldd-blockquote`.

### Fixed

- **`nldd-date-field` and `nldd-time-field` hand focus back to their button without a ring after a tap or a click.** WebKit drew one for that focus, also on a phone. With the keyboard the ring stays. Pressing the button no longer flashes the ring of the whole field in Safari, which moved focus to the text field for as long as the button was held.
- **`nldd-popover` focuses its `autofocus` child without a ring when it was opened with a mouse or a finger,** as the hour in `nldd-time-field` and the day in `nldd-date-field`. WebKit drew one for that focus. After the keyboard the ring stays, and so does the ring of a text field.
- **After a click beside the popover of `nldd-date-field` or `nldd-time-field`, focus goes back to the button,** as after a choice. In Safari it landed in the text field, unless the click put it somewhere else on the page.
- **A period chosen in `nldd-date-field` with a tap or a click returns focus to the calendar button,** where it put the caret in the end field and opened the keyboard on a phone. With the keyboard it still lands at the end of the end field.

## [0.21.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.20.0...v0.21.0) (2026-11-09)

### Highlights

- **Migrating a React app takes less work.** `nldd-dropdown` lets the native `change` of its select through, the package ships JSX types, and the main entry and the subpaths share their modules. See Breaking, Added and Fixed.
- **An autoloader.** `import '@nldd/design-system/autoloader'`, or `dist/cdn/autoloader.js` on a page without a bundler, loads each component the first time it appears, also in a fragment that htmx or Turbo swaps in. No import list to keep up to date. See Added.

### Breaking

- **`nldd-dropdown` no longer sends a `change` of its own.** The native `change` of the slotted `<select>` bubbles on instead, so a listener on the select, on the dropdown or higher up hears it, a React `onChange` on the select included. It has no `detail`, and its `target` is the select, not the dropdown: replace `event.detail.value` with `event.target.value`, or read `value` on the dropdown, and compare `currentTarget` where you checked `target` against the dropdown.

### Added

- **`value` on `nldd-dropdown`,** which reads and writes the value of the slotted `<select>`, also when it is set before the select or its options are there, as with options loaded later. A choice someone makes in the meantime wins.
- **`expandable` on `nldd-list-item` and `nldd-list-item-segment`,** for a row or segment that opens something, also while it is closed: without `expanded` it says "collapsed" instead of nothing. Markup could not write a closed disclosure before, since `expanded="false"` reads as on.
- **JSX types for React, in `@nldd/design-system/react`.** Every `nldd-*` tag with its attributes, for React 18 and 19. A boolean takes `true` or nothing, so `disabled={busy}`, which React 18 always reads as on, does not compile.
- **`@nldd/design-system/autoloader`,** which watches the page for `nldd-*` elements that are not defined yet and loads the module of each tag once, so a page loads only the components it shows. `discover(root)` does the same for a shadow root of your own. `dist/cdn/autoloader.js` is the same with lit inside, a chunk per component, for a `<script type="module">` without a bundler or an import map.
- **`type="submit"` and `form` on `nldd-menu-item`.** A submit item submits the form it stands in, or the one `form` names, when it is chosen, so logging out or deleting from a menu can be a POST without script. Two lint rules, `menu-item-form-id-not-found` and `menu-item-form-id-invalid`, say when `form` finds nothing to submit.
- **A development warning for an `nldd-*` element that is never registered.** A tag that stays undefined for a few seconds is a missing import, or a typo; the console now names it.
- **A subpath for each part of `nldd-menu`, `nldd-toolbar` and `nldd-kanban`,** such as `@nldd/design-system/menu-item`, so every tag can be imported by its own name.

### Changed

- **`nldd-design-migrate` and `nldd-design-build` make a pure app the goal:** no stylesheet of your own, no `class` or `style`, no `div` or `span` that styles anything. A migration is done when the purity check passes with an empty baseline, and that check is the first one to build. If a component is missing, you may build your own under a name without `nldd-`. That need not be a workaround, since you may want to keep control over it as your project moves; say in a report what you built, so it can be decided whether it becomes an official one. Styling an `nldd-*` component stays out. A workaround for what the system cannot do yet carries its issue link, the version and why, in the code and not in the baseline. The token bridge from Tailwind is scaffolding, and the small CSS file the Tailwind page used to allow is gone.
- **`nldd-design-migrate` has a page for React apps, `from-react.md`,** with the events React does not see. In React 18 `disabled={busy}` always disables, because `false` reaches the component as the text `"false"`; the skill shows JSX types that only allow `true` or nothing. The `useNlddEvent` and `useNlddValue` helpers it recommends bind again after every render.
- **New sections in `nldd-design-migrate`:** import per subpath and never next to the main entry, global CSS that carries behavior, an `nldd-container` that measures zero wide in a parent sized by its content, a separate round on visual hierarchy, and testing without a backend.
- **A design guideline: be sparing with frames, outlines and colored areas.** When too many parts each get their own, everything gets the same emphasis and the hierarchy is gone. Use them where they group content or stress what matters, and otherwise structure with whitespace, alignment, type and subtle dividers.
- **`nldd-design-build` says how to force light or dark:** `data-scheme` on `<html>`, not `color-scheme` in your own CSS.

### Fixed

- **An `nldd-container` inside an `nldd-container width="fit-content"` takes the width of its content instead of 0.** The inner container measured its own width for its breakpoints, and that measuring kept it from reporting its content to the fit-content parent, so text in it broke after every word. Like the fit-content container itself, it now follows the breakpoints of the container around it.
- **Importing `@nldd/design-system` next to a subpath no longer throws "has already been used with this registry".** The main entry imports the same modules as the subpaths, instead of a bundle with its own copy of every component.

## [0.20.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.19.0...v0.20.0) (2026-11-09)

### Highlights

- **What you put in a slot now wins over the attribute for the same content, in every component.** See Breaking.
- **3 accessibility fixes.** A tab can now point at the content it shows, a framework can no longer leave two items of the top navigation current, and in Safari focus goes back to the button that opened a popover or menu instead of to the page. See Added and Fixed.

### Breaking

- **Content in a slot wins over the attribute for the same content.** Where a component takes both, such as `icon` and `slot="icon"`, or `text` and the default slot, the slot now shows and the attribute is what shows while the slot is empty. Before, the attribute won in `nldd-button`, `nldd-icon-button`, `nldd-toggle-button`, `nldd-segmented-control-item`, `nldd-tag`, `nldd-link`, `nldd-tab-bar-item`, `nldd-icon-cell`, `nldd-token`, `nldd-breadcrumbs-item`, `nldd-page-footer-legal-bar-item` and `nldd-step-bar-item`. Only markup that sets both notices; the new lint rule `slot-attribute-no-effect` finds it. Whitespace between the tags does not count as content.
- **Components no longer write an attribute that only repeats the default,** such as `type="button"` on `nldd-button`, `size="16"` on `nldd-spacer`, `background="inherit"` on `nldd-page` or an empty `href=""` on `nldd-card`. The property still holds the value, so only code that selects on the attribute notices: read the property instead. `value` on `nldd-progress-bar` and `nldd-progress-circle` keeps its attribute.
- **`nldd-button-group` and `nldd-button-bar` no longer write their defaults onto their buttons,** such as `size="md"` or `appearance="neutral-tinted"`. Another size or appearance is still written.
- **`nldd-menu` no longer reflects `width`,** also not a width you set yourself. The width still applies. If you selected on `nldd-menu[width]`, use a class of your own instead.

### Added

- **`controls` and `controlsElement` on `nldd-tab-bar-item`,** to point a tab at the content it shows. The tab announces it as the content it controls (`aria-controls`), which an `aria-controls` on the item could not do, since it never reached the tab inside. Give that content `role="tabpanel"` and an `aria-labelledby` with the id of the item.
- **An `icon` slot on `nldd-menu-item`,** for an icon outside the icon set, such as an `<img>`.
- **The lint rule `slot-attribute-no-effect`,** which warns when an attribute and the slot for the same content are both set.
- **`--semantics-button-groups-{xs,sm,md}-gap`,** the space between the buttons in `nldd-button-group` and `nldd-toggle-button-group`. Both groups read it, with the same values as before.

### Changed

- **The menu sheet of `nldd-top-navigation-bar` shows the full title of each level above its rows,** "Menu" included, and its title bar takes the title over once you scroll past it. A long title was cut off in the bar on a phone.
- **A page section paints its `background` from its own styles,** instead of an inline `style` on the element.
- **`nldd-menu` opens a submenu once the pointer comes to rest on its item,** when it stops or slows down, instead of after a fixed 150ms. A pointer passing over the menu still opens nothing, and 150ms remains the longest it waits.
- **A press beside the boxes of `nldd-one-time-code-field` no longer focuses it,** also on either side when it is `centered`. The boxes and the gaps between them still do, and so does its label.
- **The rows of an `nldd-list` with `dividers="never"` measure nothing,** so they carry no `--_list-item-divider-inset-*` and keep no resize observer.

### Fixed

- **An open submenu of `nldd-menu` closes when the pointer turns away from it,** onto a divider, header, footer, the padding of the menu or out of the menu, instead of staying open with no item under the cursor. On its way to the submenu the pointer is still protected.
- **`nldd-top-navigation-bar` also clears `current` on an item a framework made current as a property,** so two items can no longer be current at once.
- **A tab with an icon in its `icon` slot keeps that icon in the "Meer tabs" menu of `nldd-tab-bar`,** where only an icon from the `icon` attribute went along.
- **`nldd-popover`, `nldd-menu`, `nldd-sheet` and `nldd-window` return focus without a focus ring after a tap or click.** Safari drew a ring around the element that had focus before the overlay opened, also when you only used a finger or mouse. With the keyboard the ring stays. A popover or menu opened from a button that Safari gave no focus now returns focus to that button instead of the page, so Tab goes on from there.
- **The footer of `nldd-page sticky-footer` sticks to the bottom of the screen where the document scrolls,** on every phone and in an app without a split view. It stood its own height above the bottom.
- **An image in `nldd-card href` or `nldd-card button` no longer takes the hover and the click of the card.** Over an `nldd-image`, or other content that is only `position: relative`, the card did not change shade and a click did not follow the link. Content you lift with `position: relative; z-index: 1` stays above the card, as before.
- **A badge, avatar group or other ring inside a hovered, pressed, selected, current or highlighted row of `nldd-list-item` or `nldd-list-item-segment` takes the fill of the row,** instead of a ring in the color of the surface around the list. The rows under a selected row keep the surface.

## [0.19.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.18.0...v0.19.0) (2026-11-08)

### Highlights

- **A new icon: `arrow-up-circle`,** an arrow pointing up in a circle, for moving to a newer version.

### Breaking

- **`search-button` on `nldd-search-field` takes `secondary` or `primary`,** the appearances of `nldd-button`, instead of `neutral-tinted` and `accent-filled`. They look the same as before. `nldd lint --fix` renames them.

### Changed

- **The tooltips of an `nldd-slider` with a histogram sit closer to it,** 4px above the bars instead of 8px, so they read as part of the slider.
- **A space in the `format` of `nldd-one-time-code-field` leaves room between the groups, and a dash is a drawn bar,** sized with the boxes. A space was as narrow as a single character, and a dash a thin line in the middle of it.
- **The boxes of `nldd-one-time-code-field` are upright rectangles,** about three quarters as wide as they are tall, the shape of a character. They keep the height of a control, so the field lines up with buttons and other fields, and a code takes less width.
- **`nldd-one-time-code-field` steps down a size where the boxes do not fit the width,** from lg to md to sm, so a code never wraps onto a second line. Where not even sm fits, it shows the code in a text field of its own size, which fades out at the end and shows the invalid icon like `nldd-text-field`.
- **`nldd-one-time-code-field` takes `centered`,** which puts the boxes in the middle of the row, as on a sign-in page. The field keeps the full width, so it still steps down a size where the boxes do not fit.
- **`lightbulb` is redrawn:** the two sides of its neck end square with small rounded corners instead of round. The name is unchanged.
- **Every icon is rounded to one decimal,** which is why every icon file changed. The difference is not visible, and the files are smaller.

### Fixed

- **`nldd-time-picker` no longer stops halfway when you tap values in quick succession.** A second tap during the glide stopped it, and when that tap picked the value already chosen, the column stayed behind with another number in the middle than the selection showed. A tap could also lose out to the last scroll of that glide, which then picked whatever was passing by. And scrolling right after a glide went unnoticed for a moment, so the column moved on while the selection kept the old value. Your wheel or touch now counts at once.

## [0.18.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.17.1...v0.18.0) (2026-11-07)

### Highlights

- **`nldd-column-board` is now `nldd-kanban`.** Kanban (看板) is Japanese for a signboard: *kan* means to look, *ban* a board. From the 1950s Toyota used kanban cards in its factories to show when a step needed new parts, and software teams took the word over for a board of columns you take in at a glance. It is the name most people already know for a board like this. `nldd lint --fix` renames it. See Breaking.

### Breaking

- **`nldd-column-board` and `nldd-column-board-column` are now `nldd-kanban` and `nldd-kanban-column`,** with the import path `@nldd/design-system/kanban`, the classes `NLDDKanban` and `NLDDKanbanColumn` and the translation keys `components.kanban.*`. The name fits a board whose columns are a team or a phase, not only tasks. There is no alias; `nldd lint --fix` renames the tags, imports and classes, also from the older `nldd-task-board`.
- **`nldd-number-field` can be empty, and starts empty without a `value`.** It used to start at 0, so an optional field with `min="1"` that nobody touched made the form invalid, and an emptied field jumped back to its last number. Empty is now no answer: it submits an empty string, `min` and `max` judge only a number that was filled in, and the new `required` asks for a value. `value` and `detail.value` of `input` and `change` are `null` when the field is empty, so code that reads them as a number has to handle that. Give a field that should start at a number its `value`. From empty, + and - start at 0, or at the nearer end of the range when 0 lies outside it.

### Changed

- **The website title of `nldd-top-navigation-bar` starts at the left on a narrow screen too,** instead of in the middle under the logo. It then lines up with the content of the page below it, as on md and lg.
- **The bars of a compact `nldd-step-bar` get the same edge as `nldd-progress-bar`.** A finished step has the darker accent border, a step still to come the light track with its border.
- **The buttons in an `nldd-banner` are sm,** at either banner size, as in `nldd-notification`. At md they were as large as the buttons of the page and weighed more than the notice itself.
- **A value you click in `nldd-time-picker` glides into the selection,** instead of jumping there, so you see where it went. It does the same with the arrow keys. A value set from outside, such as on opening, still stands there at once, and with reduced motion every move is immediate.
- **The values of `nldd-time-picker` show the arrow cursor,** not the text cursor: you click them, you do not select them.
- **The page sections with two columns stack below a width of 50rem (800px),** all three at the same width. `nldd-one-third-two-thirds-section` and `nldd-two-thirds-one-third-section` stacked at 48rem, where the wide column was under 400px; `nldd-one-half-one-half-section` only did so at 280px per column and jumped back beside each other where the padding shrinks. On one page they now stack together.

### Fixed

- **`nldd-code-viewer` no longer grows wider than its parent.** In a parent that does not stretch its children, such as an `nldd-container` with `horizontal-alignment`, it took the width of its longest line and pushed the page sideways. It now stays within the parent and scrolls its own lines.
- **A range `nldd-slider` no longer shows a focus ring when you drag one thumb past the other.** The other thumb takes over, and in Safari, on a touch screen too, it got the ring of keyboard focus. With the arrow keys it still shows.
- **The border of `nldd-card` no longer flickers in Safari,** such as while the tooltips of an `nldd-slider` in it fade in. On a card at half a pixel, Safari cut a sliver off its edge whenever something inside it faded. The border is now drawn outside what the card clips.
- **An `nldd-menu` opens again on the first tap after you scrolled it on a touch screen.** A scroll that started on an item left the menu thinking its button had been pressed, so the next tap on that button was lost.
- **An `nldd-menu` no longer closes while you scroll it on a phone.** Hiding the address bar resizes the window in height, and the menu closed on every resize. It now only closes when the width changes.
- **`nldd-number-field` fires `change` for a number you typed.** Typing already moved the value, so leaving the field found nothing new to commit, and only + and - or a corrected number fired it.
- **A form field that is both `required` and `disabled` no longer throws.** `nldd-file-field` threw an error while it rendered, because its disabled input still reported a missing value without a message. A disabled field now stays out of validation, as a native one does.

## [0.17.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.17.0...v0.17.1) (2026-11-07)

## [0.17.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.16.2...v0.17.0) (2026-11-06)

### Highlights

- **`nldd-one-time-code-field`,** a new field for a code someone receives once: by text message, by email or from an authenticator app. See Added.
- **`nldd-text-field` takes a button,** for a form that is only that field, such as signing up with an email address.
- **`nldd-task-board` is now `nldd-column-board`,** because its columns are not always tasks. `nldd lint --fix` renames it. See Breaking.

### Breaking

- **`nldd-task-board` and `nldd-task-board-column` are now `nldd-column-board` and `nldd-column-board-column`,** with the import path `@nldd/design-system/column-board`, the classes `NLDDColumnBoard` and `NLDDColumnBoardColumn` and the translation keys `components.column-board.*`. A column can be a status, but also a team or a phase, and then "task" was the wrong word. There is no alias; `nldd lint --fix` renames the tags, imports and classes. The default accessible name of the board is now "Bord" instead of "Takenbord".
- **`show-search-button` on `nldd-search-field` is now `search-button`,** which also takes the appearance of the button: `neutral-tinted` (also with no value, as before) or `accent-filled`, for a page where searching is the main task. `nldd lint --fix` renames it.

### Added

- **`nldd-one-time-code-field`,** for a code of a fixed length that someone types over once. It shows a box per character, in monospace so 0 and O read apart, but is one native input underneath, so pasting the code, the code a phone offers from a text message, a screen reader and voice control work as on any other field. A pasted "123 456" becomes "123456", and from a pasted text message the field takes the code itself. `length` sets the number of characters (6 by default), `size="lg"` gives boxes of 56px for a page that is only the code, `format="###-###"` draws a code that is printed in groups, without the separator ending up in the value, `type="alphanumeric"` accepts letters too, `uppercase` turns them into capitals for a code where case does not matter, and `nldd-complete` fires once every box is filled. An incomplete code counts as invalid in a form.
- **A `button` slot on `nldd-text-field`,** for one `nldd-button` or `nldd-icon-button` inside the field. The field sets its size, `sm` in a field of `md` and `xs` in one of `sm`, and disables it along with itself. A size of its own is overwritten, which a new lint rule reports.
- **`sm-custom-size`, `md-custom-size` and `lg-custom-size` on `nldd-blockquote`,** for a quote that stands out on its own, such as on a landing page. They work as on `nldd-title`: a breakpoint without a value keeps the quote's own size, and a value never shows smaller than that size. Only the quote grows, with its line height and the space between paragraphs; the attribution and the border stay as they are.
- **Display sizes on `nldd-text`,** `display-6` to `display-1`, for large letters that are not a heading, such as a number or a statement on a landing page. They are the sizes and typography of `nldd-title` and follow the breakpoint as a title does. `sm-custom-size`, `md-custom-size` and `lg-custom-size` work as on `nldd-title`, for a statement larger than `display-1`. A new hint reports an `nldd-title` without `heading-level`, which is no heading: give it a level, or use `nldd-text` with a display size.
- **A warning in development when a page has no FOUC guard.** Without it, components show unstyled until they load. `@nldd/design-system/styles` includes the guard; a project that picks its own stylesheets gets it from `@nldd/design-system/styles/fouc`.

### Changed

- **`nldd-step-bar` goes compact when a step would get less than 120px,** and no longer only below the sm breakpoint. A bar of 6 steps goes compact below 720px, one of 7 below 840px, so a label is no longer broken in the middle of a word; one that is still too long for its step breaks at a syllable. A new hint reports a step bar of more than 7 steps, which do not fit: put those under each other in an `nldd-list` with an `nldd-step-cell` per row.
- **The color of `nldd-status-bar` carries on above the page in Safari,** when the bar is at the top and the page is pulled down. The ribbon of an `nldd-top-navigation-bar` below it then starts under the status bar, as it does at rest, instead of running past it to the top.
- **Every icon is drawn on a 96×96 canvas,** for regular and light icons alike. The drawings are unchanged and an icon renders the same, since the `viewBox` scales with it; only the numbers in the SVG are different. `npm run optimize:icons` brings an export on the old 24×24 or 32×32 grid to 96 before it rounds.

## [0.16.2](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.16.1...v0.16.2) (2026-11-06)

### Added

- **`hide-on` on `nldd-container`,** to take it away on a device that only has touch (`touch`) or on one with a mouse or trackpad (`pointer`). It uses the same test that hides keyboard shortcuts, and hides for screen readers as well. For what only works with one of the two, such as a setting about hover.

### Changed

- **Labels and descriptions break more evenly over their lines,** so a single word no longer ends up alone on the last line. This covers the labels of `nldd-checkbox-field`, `nldd-radio-button-field` and `nldd-switch-field`, the title and description in `nldd-description-cell`, the supporting text of `nldd-form-section` and `nldd-button`, the messages in `nldd-validation-list`, the label of `nldd-progress-bar`, the text of `nldd-tooltip` and the current step of a compact `nldd-step-bar`.
- **Short titles are balanced over their lines,** so a title of two lines has two lines of about the same length. This covers the title of `nldd-form-section`, the step titles of `nldd-step-bar`, the column title of `nldd-task-board`, the group title of `nldd-menu` and the text of `nldd-progress-circle` and `nldd-activity-indicator`.

### Fixed

- **`nldd-date-field` reads a date with only some of its separators,** such as `18-122026`. A numeric keypad on a phone has no hyphen, so a date edited there often kept one hyphen and lost the other, and then stayed invalid. It now settles as `18-12-2026` when the field is left.
- **The ring around avatars, badges and steps matches the card or box they sit in.** `nldd-card`, `nldd-box`, `nldd-sheet`, `nldd-popover`, `nldd-modal-dialog` and `nldd-window` now pass their own background on as `--context-parent-background-color`, so `nldd-avatar-group`, `nldd-badge`, `nldd-step-bar`, `nldd-step-cell` and `nldd-activity-indicator` no longer take the color of the section around them. A card that changes color on hover or press takes the ring along.
- **`nldd-container` no longer writes empty `min-width`, `max-width` and `min-height` attributes on every instance.** The empty `min-height` made the styling meant for a container with a minimum height apply to all of them. The attributes now appear only when you set them, as `width` already did. A container stretched by a flex parent no longer stretches its content along unless it has a `min-height`.

## [0.16.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.16.0...v0.16.1) (2026-11-05)

### Highlights

- **A page that introduces the design system, built with the design system itself.** It shows the numbers, accessibility, a theme and color mode switch for the whole page, a wall of components that recolor with it, and the icons. It lives in `www/`: `npm run www` starts it, `npm run build:www` builds it.

### Added

- **`--context-tooltip-pointer-events` on `nldd-tooltip`,** for a parent whose triggers sit close together. Set to `none`, a click on the tooltip reaches the control underneath instead of the trigger. Unset, the tooltip works as before.

### Changed

- **The copy button of `nldd-code-viewer` is `sm` and stands centered on the first line,** so a block of one line is no higher than its code, with the button in the middle.

### Fixed

- **A click on the name of a swatch in `nldd-swatch-picker` chose that swatch,** while the name covers the swatch above it. The click now reaches the swatch underneath.
- **A tap on another swatch closes the name of the one before,** so two names no longer show at once on touch.

## [0.16.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.15.0...v0.16.0) (2026-11-04)

### Highlights

- **`nldd-link-group`, for a set of related links,** in a row that wraps or stacked, such as those under the name of a service in a footer. See Added.
- **`nldd-swatch-picker`, for choosing one swatch:** a color, a color of your own, or an image of a pattern or a material, as a radio group with the name of each swatch in a tooltip. See Added.
- **`nldd-slider`, improved.** The thumbs of a range can pass each other, by drag and with the arrow keys, and focus goes along to the end it becomes. The thumb you hold or focus lies on top. See Changed.

### Breaking

- **The package needs Node 20.19 or newer.** The parsers of `nldd lint` moved to versions that only run there, so the linter no longer runs on Node 18, also not for `.vue`, `.html` and `.j2`. Reading `.tsx` and `.jsx` already asked for it. Node 18 and 20 are both out of support.
- **The texts of the toggle on `nldd-password-field` are translation keys now, as on every other field.** The attributes `show-button-text`, `hide-button-text`, `show-button-accessible-label` and `hide-button-accessible-label` are gone, and `nldd lint` reports them as unknown. Move a text you set to `translations`, on the field or with `setTranslations()`:
  - `show-button-text` → `components.password-field.show-action` ("Toon")
  - `hide-button-text` → `components.password-field.hide-action` ("Verberg")
  - `show-button-accessible-label` → `components.password-field.show-accessible-label` ("Toon wachtwoord")
  - `hide-button-accessible-label` → `components.password-field.hide-accessible-label` ("Verberg wachtwoord")
- **An `nldd-split-button` needs its menu.** The chevron opens an `nldd-menu` or `nldd-popover` in the `popup` slot, or the one `popovertarget` names, and `menu-click` is gone with the split button that had neither. A menu without `slot="popup"` still works, as the split button has no other slots, but `slot="popup"` is how it is written now, as on `nldd-button` and `nldd-icon-button`. `nldd lint` reports a split button without a menu.
- **The chevron of an `nldd-split-button` says which action it belongs to:** "Meer opties voor Bewaar" instead of "Meer opties", so two split buttons in one bar no longer sound the same. The translation key `components.split-button.menu-action` is now `components.split-button.show-options-action`, with `{text}` for the label of the main action. Rename an override and add the placeholder.
- **`appearance` on `nldd-split-button` takes its own values only:** `neutral-tinted`, `neutral-base`, `accent-filled`, `primary`, `secondary`, `inherit-tinted` and `inherit-filled`. The transparent and critical appearances of `nldd-button` were never styled for a split button, which needs a surface of its own to read as one control, and `nldd lint` now reports them.

### Added

- **`nldd-swatch-picker`, a new component for choosing one swatch:** a category `color` ("rood", with its name from the translations), a `custom-color` of your own, or an `image` of a pattern or a material, with `image-srcset` for sharp screens. It is a radio group that goes with a form, the chosen swatch shows a check mark, and the name of each swatch shows as a tooltip, which stays after a click until the pointer leaves and shows for a moment after a tap, clear of the finger. Swatches follow the control sizes, 44px at `md`. Three lint rules come with it: a picker without a name, a swatch without a name, and a swatch with more than one fill.
- **`nldd-link-group`, a new component for a set of related links,** such as those under the name of a service in a footer. The links sit in a row that wraps, or stacked with `orientation="vertical"`, and `horizontal-alignment="center"` centers the whole set. The group is a `nav` with the links as a list, and sets its `size` on every link in it.
- **`popovertarget` positions the menu it opens.** An `nldd-button`, `nldd-icon-button`, `nldd-split-button` or `nldd-list-item-segment` whose `popovertarget` names an `nldd-menu` or `nldd-popover` now also anchors it to itself, so the overlay needs only its `id` and no `anchor`. A menu elsewhere on the page, such as the one for the actions of a list row, is wired in one place. An overlay with an `anchor` of its own keeps it.
- **More for the main action of an `nldd-split-button`:** `type` and `form` to submit or reset a form, also one it sits outside of, `loading` and `loading-text` while the action runs, and `href` and `download` for an action that is a link, such as "Download PDF" with the other formats in the menu.
- **Icon alias `checkbox`** for `check-mark-square`.
- **The concept translations in Frisian and Papiamento have every text again,** 37 that fell back to Dutch: the toggle of `nldd-password-field`, the colors of `nldd-swatch-picker`, the announcements of `nldd-task-board`, the ends of a range `nldd-slider`, the diff lines of `nldd-code-viewer` and the accepted types of `nldd-file-field`. They are still a guess until a native speaker checks them.
- **`--semantics-fingertip-size` (64px), the size of a fingertip.** On touch, the tooltip of an `nldd-slider` and of an `nldd-swatch-picker` keeps half of it from the center of where you press, so it clears the finger at every size.
- **Three lint rules for `nldd-split-button`:** one without a menu (`split-button-needs-popup`), one with more than one (`split-button-max-one-popup`), and one with anything else inside (`split-button-no-other-children`).

### Changed

- **The label of an `nldd-split-button` stays on one line.** The split button grows to fit it instead of wrapping, and never cuts it off.
- **A width set on an `nldd-split-button` itself wins.** With a CSS length in `width`, the split button wrote an inline width onto its own element, over one the app set, and cleared it again when `width` was emptied.
- **An `nldd-file-field` lines up with the other fields in a form.** Its texts start on the left, after the upload icon, which sits where the file icon comes once a file is chosen. Only `variant="area"` keeps everything centered.
- **The clear button of an `nldd-file-field` shows no tooltip,** as its menu button already did. The tooltip repeated the name of the file over the field.
- **The hint `menu-no-manual-anchor` also covers a list row:** an `nldd-menu` with `anchor` on an `nldd-list-item-segment` is pointed at `popovertarget`. The list pattern now works that way.
- **`timing="instant"` on `nldd-tooltip` also skips the fade,** on the way in and out, so a tooltip follows the pointer across a row of swatches or icon buttons without lagging behind.
- **A column of an `nldd-task-board` that you drag an item to comes fully into view.** Rest the pointer on a column cut off at the side and the board moves just far enough to show all of it clear of the fade, so it stays the column under the pointer and the next one peeks out. At the edge the board still scrolls on. Moving an item to another column with Alt and an arrow key shows that whole column too, not only the item.
- **On a small screen the wordmark of an `nldd-top-navigation-bar` sits on the bottom of the ribbon,** instead of in the middle, next to the emblem as in the printed logo. A name that does not fit still keeps its distance from the top and grows down.
- **A thumb of a range `nldd-slider` can pass the other one.** Drag it or move it with an arrow key, also with Shift, past the other thumb and it becomes that end of the range, with focus going along, so a screen reader still hears which end it is on. Home, End, Page Up and Page Down still stop at the other thumb. The thumb you hold or focus lies on top of the other.
- **A checked control on a selected `nldd-list-item` keeps the accent.** An `nldd-checkbox`, `nldd-radio-button` or `nldd-switch` in a selected row took the dark text color of the row, because the accent can fall below 3:1 against its gray. What shows the state, the check mark, the dot or the thumb, has at least 4.5:1 against the accent in every theme, so the control now looks the same in a row as anywhere else.
- **Page sections have more room on a small screen:** 24px above and below instead of 16px, which is `--semantics-page-sections-sm-margin-block`. `nldd-hero` gets half of that at the top (12px), as it does on md and lg. An `nldd-page-footer` with a single row gets 32px above and below there, so the row sits in the middle with room to spare above the ribbon, instead of 36px.
- **The links in the legal bar of an `nldd-page-footer` wrap like an `nldd-link-group` of `size="sm"`:** 8px between rows and 12px between links, instead of 12px both ways. When the start and the end of the bar wrap onto rows of their own, they are 8px apart too, instead of 4px.

### Fixed

- **The bar of an `nldd-top-navigation-bar` follows its wordmark in Safari.** When the screen got narrower, the wordmark grew past the ribbon and the title ran over it. When the screen got wider, the bar kept the height it had when the page loaded.
- **An `nldd-tooltip` shown by hover goes away when the page scrolls.** It stayed fixed on the screen while the page moved under it, and only went once the scrolling stopped. A tooltip shown by focus or held with `open` now follows its trigger instead.
- **The line numbers of an `nldd-code-editor` stay inside its rounded frame.** With `appearance="input-field"` and `line-numbers`, the background of the gutter stuck out past the rounded corners.
- **The menu of an `nldd-split-button` opens again after its chevron closed it.** Once the chevron had closed the menu, every later press, by pointer, did nothing, also after Escape or a click outside.

## [0.15.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.14.0...v0.15.0) (2026-11-03)

### Highlights

- **`nldd-slider`, improved.** A click on its icons or Shift with an arrow key steps the value a tenth of the range, and the chosen part of the histogram now stands out in every theme. See Added and Changed.
- **`nldd-file-field` takes folders.** A folder can be dropped on a field with `multiple`, and `directory` offers one in the file dialog too, through a menu or, in an area, two buttons. Each file keeps its path, so two files with one name stay apart. An area at `size="sm"` is now 120px tall, and its buttons keep their own width. See Added and Changed.
- **10 accessibility fixes,** most from two audit rounds: `focus()` that works right after a component is added, a field that says why it is red, a focused card that comes fully into view, lists a screen reader can count, a heading that stays when a title bar collapses, a link that keeps its underline on focus, a slider histogram whose chosen part stands out, a typeahead, combobox and token field that say how many suggestions they have, a file field whose name matches what it shows, and a refused drop in a file field that keeps focus and is dismissed with the keyboard as with a press. See Added, Changed and Fixed.

### Breaking

- **9 translation keys are renamed, so the key names what the action does.** A key without a verb read as a choice. An override under an old key no longer applies, and the text falls back to Dutch. Rename it in your `translations`:
  - `components.date-picker.choose-month-action` → `components.date-picker.to-choose-month-action`, now "Maand kiezen", as it opens a list
  - `components.date-picker.choose-year-action` → `components.date-picker.to-choose-year-action`, now "Jaar kiezen"
  - `components.document-tab-bar.overflow-action` → `components.document-tab-bar.show-more-tabs-action`
  - `components.list.search-clear-action` → `components.list.clear-search-action`
  - `components.pagination.next-action` → `components.pagination.go-to-next-page-action`
  - `components.pagination.page-action` → `components.pagination.go-to-page-action`
  - `components.pagination.previous-action` → `components.pagination.go-to-previous-page-action`
  - `components.text-editor.code-copy-action` → `components.text-editor.copy-code-action`
  - `components.token-field.token-menu-action` → `components.token-field.open-token-menu-action`, now "Toon opties voor", as on `nldd-token`

### Added

- **Row headers in `nldd-table`.** Put `row-header` on the cell that says what a row is about, and the row gives it `role="rowheader"` instead of `role="cell"`, so a screen reader names the row when it reads any other cell in it, as with `<th scope="row">`. It works on `nldd-cell`, `nldd-title-cell`, `nldd-text-cell` and `nldd-description-cell`, and it changes the semantics only: the cell variant still decides how a row header looks. In the header row a cell stays a column header, `row-header` or not.
- **A larger step on `nldd-slider`, by click or by key.** A click on `start-icon` moves the value a tenth of the range down, on `end-icon` a tenth up, and at least one `step`: the jump Page Up and Page Down take. Shift with an arrow key now takes it too, on the thumb with focus, also in a range; a Mac keyboard has no Page Up. The icons stay out of the tab order, and in a range they only explain the ends.
- **Icon alias `no-volume`** for `speaker`, the speaker without waves, for the quiet end of a volume slider.
- **A field never turns red without a reason under it.** When a control is `invalid` and no item of its `nldd-validation-list` fails, the list says what is wrong itself: an invalid e-mail or web address, an empty required field, too short, too long, too low or too high, as the browser reports it, and "Dit klopt nog niet." when it cannot tell. The line is read out with the field like any other item, and every text can be translated. An item of your own that fails always wins.
- **A folder can be dropped on an `nldd-file-field` with `multiple`.** The field reads it down to the files in it, subfolders included and mixed with loose files if need be, names it ("site (124 bestanden)", also with one file) with a folder icon, and gives `paths` beside `files`, in the `change` event and as a property, so two files with one name in different folders stay apart. A form submits each file with its path as its name. `accept` holds for every file in it. A folder that is empty says "Map is leeg", and one the browser cannot read "Map niet te lezen", as any other refused drop says why, after which the previous choice comes back. A folder that takes more than a second to read shows the field empty with `nldd-activity-indicator`, as any other loading state, with its label "Laden" in an area. Without `multiple` a folder is still refused. The translation key `components.file-field.folder-multiple-error-text` is gone with the refusal it was for.
- **`directory` on `nldd-file-field` offers a folder in the file dialog as well.** One dialog picks files or a folder, never both, so with it choosing and changing open a menu with "Bestanden kiezen…" and "Map kiezen…", and the field reads "Bestanden of map kiezen". A click on the field opens the menu where it lands, and a second press closes it. An area shows "Bestanden kiezen" and "Map kiezen" as two buttons instead, with the drop hint under them, and is a step taller for that row: 200px, or 160px at `size="sm"`. Where the buttons no longer fit side by side, below 360px or 300px at `size="sm"`, it is a step taller again, so they stack with room around them: 240px, or 200px at `size="sm"`. "Wijzigen" gets a chevron and opens the menu under itself. The folder arrives as a dropped one does, with its paths. `directory` takes several files without `multiple`. Safari on iOS picks a folder too.
- **`**bold**` in the `label` and `supporting-label` of `nldd-form-field`**, as in a cell or a menu item, so the word to type in a confirmation stands out: "Typ **verwijder** om te bevestigen". The control is named by the text without the markers.
- **`no-ribbon` on `nldd-page-footer`** leaves out the ribbon under the footer and the room it takes, as `no-logo` does on `nldd-top-navigation-bar`. The ribbon is house style of the Rijksoverheid, so a site outside it turns it off. The last row then has as much room below it as above, and an empty footer takes no height at all.
- **A typeahead row's avatar can take a name or initials of its own.** `avatar: { name }` on a candidate gives `nldd-avatar` the name for its initials, for a list whose `text` is not the name, as with a username: the row reads "@anouk.dv" with "Anouk de Vries" under it, and the avatar shows "AV" instead of "A". Without it the initials still come from `text`. `avatar: { initials }` sets them outright, as on `nldd-avatar`.
- **Rule `list-item-label-needs-title`.** `nldd-list-item` warns while developing when `accessible-label` does not start with the row's visible title, so voice control can find the row by the words on screen.

### Changed

- **The actions of a centered `nldd-inline-dialog` are at most 360px wide.** They took the full width of the dialog, up to 480px, which made a single button in an empty state weigh heavily. They still stack, the same way every time; the text keeps its 480px. Left-aligned, they stay in a row.
- **A narrow `nldd-file-field` makes room for the name of its file.** The messages of a refused drop are shorter, so they fit: "Alleen PDF", "Bestandstype past niet", "Sleep bestand, geen map", "Map is leeg" and "Map niet te lezen". Below 320px "Wijzigen" and "Wis selectie" go in one menu behind "Toon opties" (new key `components.file-field.show-options-action`) and a folder is counted as "site (3)" (new key `components.file-field.folder-count-short-text`), and below 240px it leaves out the icon of the format. A name takes the lines the field has anyway, and is cut in the middle only once those are full. A refused drop says why across the whole row, so a narrow field no longer grows to fit every message beside the buttons. An area shows only its upload icon in red with the message, as it did while the drop was refused, without its buttons or the types it takes. A control is as tall at one width in every state, empty or with a file, for one file or more, as it reserves the height of every text it can show. Only a field with `directory` reserves the sentence that offers a folder, the longest of them, so a narrow field without it is a line lower. The name of a folder gives way before the number of files in it, and a number of files that does not fit ends in an ellipsis, where it was cut off.
- **An `nldd-file-field` with `variant="area"` and `size="sm"` is 120px tall**, where it was 160px like md, with 12px padding.
- **The buttons of an `nldd-file-field` with `variant="area"` keep their own width.** "Wijzigen" and "Wis selectie" sat in a row of up to 320px and stretched to fill it. They now sit side by side in the middle, as wide as their labels.
- **`nldd-modal-dialog` is narrower:** its content is at most 360px wide, so the dialog with its padding is 392px on sm and 408px from md up, where it was 480px. Its actions fill the content.
- **`nldd-link` keeps its underline when it has focus.** It dropped the underline under the focus ring, while a link in `nldd-rich-text` or `nldd-text` kept it. The underline is what says it is a link, so now every link keeps it.
- **Centered text in `nldd-inline-dialog` is balanced.** The text and supporting text break into lines of about equal length, so a short last line no longer sits under a long first one. Left-aligned text keeps its usual line breaks.
- **The histogram of `nldd-slider` reads more clearly.** The bars within the chosen value or range take the color of the fill, rather than a pale tint of it, so they stand out from the other bars in every theme, light and dark. The bars now stop 2px above the track, so a bar never runs into it. The histogram now spans the part of the track the thumb travels, half a thumb in from each end, so every bar stands right above the values it counts and no bar sticks out beside a thumb at the minimum or maximum.
- **`nldd-title-cell` is `size="6"` in a table.** In an `nldd-table-row` a title cell without a `size` of its own is as large as the other cells, in bold, rather than the larger size 5 it has in a list. A `size` in the markup still wins, 5 included. Outside a table nothing changes, but `size` is now unset by default rather than 5: the cell looks the same, while the `size` property reads `undefined` and there is no `size="5"` on the element.
- **`nldd-collection`, `nldd-menu-bar` and the legal bar of `nldd-page-footer` are lists for assistive technology.** A screen reader now says how many items or links there are. The items get `role="listitem"`, unless they have a role of their own: an `nldd-card` keeps its article inside. A collection that scrolls sideways is now a named list instead of a region. The rule `collection-no-child-with-role` points out a child that keeps a role of its own, such as a bare `<article>`, because the list then holds something that is no list item.
- **An `nldd-title` that a `nldd-top-title-bar` points at with `collapse-anchor` gets the bar's heading level** when it has none. An anchor that is no heading leaves the bar's own title in place as the heading, so a page never ends up without one, and the rule `top-title-bar-anchor-needs-heading` warns about it.
- **The tooltip of `nldd-slider` sits 8px above the thumb with a mouse,** where it floated up to 16px above it, measured from the edge of the larger hit area. With a finger it stays 32px above the middle of the thumb in every size, as a finger does not get smaller with the slider.
- **The buttons of an `nldd-file-field` sit as far apart as in an `nldd-button-group` of their size:** 8px for md buttons and 6px for sm and xs. "Wijzigen" and the cross of a field without `variant="area"` were 4px apart, and the buttons of an area with `size="sm"` 8px.
- **The built-in validation texts state the requirement, not an instruction.** As the design guidelines ask, "Vul dit veld in" is now "Dit veld is verplicht", "Gebruik minstens 8 tekens" is "Minstens 8 tekens" and "Vul een datum in als dd-mm-jjjj" is "Een datum als dd-mm-jjjj". This covers the lines `nldd-validation-list` adds itself and the messages of `nldd-date-field`, `nldd-time-field` and `nldd-file-field`, in every language. A test that matches one of the old texts needs the new one.
- **The line numbers of `nldd-code-editor` line up with `nldd-code-viewer`.** The gutter starts at the edge of the field, the code stands 8px from the divider instead of against it, and the divider runs to the bottom of the field instead of stopping at the last line.
- **A long word in `nldd-title` and in the headings of `nldd-rich-text` is hyphenated by syllable.** On a narrow screen "Vind snel de juiste overheidsinformatie." broke on any letter, and could leave the period alone on the last line. Only a word of at least 12 letters is hyphenated, with at least 5 on each side, so a short word still moves to the next line whole. It follows the `lang` of the page. A soft hyphen (`&shy;`) adds a place to break of your own. Running text in `nldd-rich-text` keeps its `hyphens` opt-in.

### Fixed

- **`nldd-slider` writes its value in the language of the page.** It wrote "1.200" on an English page too, in the tooltip and to a screen reader; it now follows `lang` ("1,200"), and stays Dutch where none is set.
- **A `min` with decimals on `nldd-slider` keeps them on a whole `step`.** With `min="0.5" step="1"` a value of 1.5 became 2, off the steps the slider takes.
- **A form reset sets `nldd-slider` back to its `value` attribute**, as a native input does, also one set after the slider was on the page. It went back to what it had when it was first connected.
- **The value of `nldd-slider` shows while the pointer is over `start-icon` or `end-icon`**, and while one is pressed, so a click on an icon shows the value it steps to.
- **A form reset empties `nldd-file-field` as a whole.** It emptied `files` but kept `paths`, and a folder that was still being read filled the field after the reset all the same.
- **A refused drop in `nldd-file-field` is a button of its own, which only dismisses the message.** A press on it also opened the file dialog, though the message stood where "Bestand kiezen" was, and with a file or with `directory` the field had nothing to focus while the message showed, so Tab skipped it and focus fell back to the page. A press on the message, or Enter, Space or Escape, now dismisses it and puts focus on the button of the field again; a field that had focus when the message came gives it to the message. A screen reader hears "Alleen PDF, sluit melding, Bijlage" (new key `components.file-field.dismiss-message-lowercase-action`). The message lights up on hover and on a press, as an empty field does, and the pointer stays an arrow over it, not the text cursor.
- **A link in the menu of an `nldd-menu-bar-item` navigates.** An `nldd-menu-item` with `href` did nothing: the item that opens the menu took the click for itself and canceled it, link and router with it. A click in the menu is now left to the menu item, Cmd-click and Ctrl-click included.
- **A nested quote in `nldd-text-editor` with `syntax="hidden"` shows a line per level**, where each `>` is, also in a list, as `nldd-rich-text` draws a border per blockquote. It showed one line for the whole quote. Spaces after a `>` beyond the first are hidden, since the result ignores them: `>   > ` reads as `> > `. A `>` without a space after it gets the room of one, so `>>` reads as `> >` too. A line with fewer `>` right under a paragraph goes on in that paragraph, as Markdown has it, and now shows at its level, and empty quote lines at the end show no lines, as in the result. A wrapped line of a deeper level now lines up under its own text, where it went back to the first level.
- **Dragging on `nldd-task-board` works on an iPhone.** After holding an item, the first move scrolled the board instead, and the drag broke off. iOS decides whether a touch may scroll as it starts, and the board now says so from the start.
- **`focus()` right after a component is put in the page works.** A text field, button, checkbox and every other component that hands focus to an element inside it did nothing before its first render, so a site that adds a field and focuses it left focus where it was. The call now waits for that render, unless focus has moved on in the meantime.
- **A card in an `nldd-collection` that scrolls sideways comes fully into view when something in it takes focus.** The browser only scrolled the focused link in, so a card could stay half outside the row with its focus ring cut off.
- **`button-group-needs-width` no longer warns about a group that gets its width while the page loads.** The group judged a zero width 250ms after it first measured one, which on a loading page, such as a card in an `nldd-collection` that scrolls sideways, came before the width did, and it kept the verdict once the width arrived. It now waits for the page to load, and takes the verdict back when a width comes later.
- **`popovertarget` on `nldd-button`, `nldd-icon-button` and `nldd-list-item-segment` opens an `nldd-popover`.** The id went onto the button inside the component, where it was looked up in the component's own shadow root and found nothing, so the example in the docs of `nldd-popover` did nothing. The component now looks the id up where it stands itself. Setting `popoverTargetElement` together with `anchor` opened the popover and closed it again at once; it now stays open.
- **A page with many `nldd-tooltip`s builds fast again.** Every tooltip with a trigger in the light DOM read the color scheme for its hidden description, which made the browser recalculate the styles of the page once per tooltip: 540 tooltips took about a second. The description is never seen, so it now only takes the language, and nothing is recalculated.
- **On a small screen, the button of an `nldd-menu` with a submenu closes it from the submenu.** A click on `nldd-button`, `nldd-icon-button` or `nldd-split-button` while a submenu showed brought back the main menu instead. The main menu is hidden behind its submenu there, and the button took that for closed.
- **The typeahead of `nldd-text-editor` says how many suggestions it has.** A screen reader now hears "2 resultaten" when the list opens or gets shorter, and "Niets gevonden" when it is empty, from one live region that is always there. The empty message used to arrive with `role="status"` and its text at once, which a screen reader often skips. Both texts can be translated.
- **`nldd-combo-box` and `nldd-token-field` say how many options they show.** After typing, a screen reader hears "2 resultaten", or the empty text when nothing matches, also for options a server sends in after the keystroke. It waits until the options settle, so only the number you land on is said. The same as the typeahead of `nldd-text-editor`, with its own translation keys on `nldd-menu`.
- **A file taken in `nldd-file-field` right after a refused drop stays announced.** A file picked or dropped within the 4 seconds a refusal showed was followed by that refusal in the status line, so a screen reader heard "Het bestand moet een PDF zijn" while the field held the file.
- **The empty `nldd-file-field` is named after what it shows.** Its name was "Bestand kiezen, Bijlage" under the visible "Bestand kiezen of sleep het hierheen", which axe reports as a label mismatch (WCAG 2.5.3). The name now starts with the whole visible text, the allowed types included with `variant="area"`, followed by the field's label. On a device without hover, where the drop hint is not shown because nothing can be dragged, it is left out of the name too.

## [0.14.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.13.2...v0.14.0) (2026-11-02)

### Highlights

- **`nldd lint`, a fast and deterministic check for code that uses the design system.** `npx @nldd/design-system lint`, with no configuration: unknown tags, attributes, slots, values and icons, missing accessible names, and mistakes in how components fit together. A value that only exists at runtime is never a finding, and `--update-baseline` accepts what is already there, so only new findings count. It reads HTML, Vue and JSX/TSX, and works as a pre-commit hook and in CI with `--format github`. See Added.

### Breaking

- **Warnings changed shape.** Tests that spy on `console.warn` for a text of this package need the new text: `[nldd] <rule>: ...`. Most warnings now arrive a moment later, once per element.

### Added

- **The same rules in the browser.** While developing with a bundler that sets `import.meta.env.DEV`, such as Vite, a page shows `[nldd]` warnings in the console. A rule then sees real values and what several components render together. A production build does not contain this.
- **`nldd lint` reads Vue, TSX, JSX, Angular, Django, Jinja (`.j2`), htmx and plain HTML** as they are, and Astro, MkDocs and Hugo through what they build. What a template writes into a tag makes an element uncertain, never wrong.
- **Reading `.tsx` and `.jsx` needs Node 20.19 or newer,** through the optional `oxc-parser`. The rest of `nldd lint` runs on Node 18.
- **`nldd lint --fix` solves what only got another name:** tags such as `nldd-app-view`, attributes such as `variant`, values such as `box` and the `subtitle` slot, and it removes attributes that do nothing any more. It works in Vue, JSX, Angular, Jinja and plain HTML and leaves everything else in the file as it was. A renamed tag takes its imports, classes and selectors along, and it names the lines it leaves to you. On the fourteen public apps that use the design system it solves three quarters of the findings.
- **`--statistics` counts findings per rule,** for a project with hundreds. A suppression that no longer suppresses anything gets a warning of its own, and a rule links to its page in Storybook.
- **Rules come in groups.** `api`, `a11y`, `copy`, `structure` and `pattern`, for `--select`, `--ignore`, `rules --group` and `.nldd-lint.json`. A name starts with what it is about and says what is wrong, such as `tab-bar-needs-name`.
- **Hints, about how something is meant to be done.** Every sentence in the design guidelines and the patterns was read, and what the markup shows became a rule or a hint. A hint never fails anything. It appears on the pattern it belongs to, and the output sums up each hint once.
- **`nldd lint dist` reads built HTML,** as whole pages, for any framework that builds to HTML.
- **`nldd lint`, `nldd explain` and `nldd rules`.** The package has a `bin`. `--format json` gives an agent everything it needs to fix a finding.
- **`nldd-design-validate`, a sixth skill,** and a hook in the plugin that hands findings back to the agent after an edit. The hook only runs the linter installed in the project.
- **Rules on the page.** The reference lists the rules per component, and a pattern shows the rules that belong to it.
- **`custom-elements.json` spells out literal types.** An attribute typed `Appearance` now has `expandedType` with its values, and the manifest lists attributes that only have JSDoc.
- **`disclosure` on `nldd-icon-cell`** is now documented.

### Changed

- **Every warning is now a rule in `src/rules/`.** No component contains warning text any more. Warnings start with `[nldd]` and the id of the rule, arrive once per element, and no longer repeat the value at fault: the element is logged with it. Warnings that were always on, such as `hide-below="sm"`, now only appear while developing.
- **Custom states while developing.** Where a fact is not in the markup, a component exposes it as `:state()`, such as `nldd-button-group:state(no-width)`, and a rule reads that. In production this does nothing.

### Fixed

- **DEV warnings reach the main export.** The library build removed almost all of them from `@nldd/design-system`, so only a per-component import showed them.

## [0.13.2](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.13.1...v0.13.2) (2026-10-29)

### Highlights

- **`nldd-task-board`, a board of columns to move items between.** A kanban board, or any board where an item's column is one of its values, such as a status or a team. Drag an item with the mouse or a finger, move it with Alt and the arrow keys, or call `moveItem()` from a menu of your own. All three fire `nldd-move`, and your app moves the item in its data. See Added.
- **`nldd-slider`, for a value along a track, or a range with a thumb for each end.** Built on native range inputs, with the value in a tooltip above the thumb. See Added.
- **A file field as a surface.** `nldd-file-field` with `variant="area"` is a tall drop surface with an upload icon, for pages where handing in files is the task. See Added.
- **2 new icons.** `projection-screen` (aliases `presentation`, `slides` and `slideshow`), a screen on a stand, for a presentation, and `checkbox-list`, a list with square boxes, for a task list made of checkboxes, as the text editor inserts. `check-list` is now `task-list`, the list with round ones, as task apps show them. See Added and Changed.
- **Inter for sites that may not use RijksSans.** `@nldd/design-system/styles/open-font` is the same stylesheet with Inter, tuned to the x-height of RijksSans, so the components look as they were designed. `/styles/system-font` now loads it too: a site on that entry looks different after the upgrade. See Changed.
- **Buttons that share the row.** `nldd-button-group` with `width="full"` divides the row equally, and stacks only when the labels no longer fit. See Added.
- **`nldd-text` styles inline elements as `nldd-rich-text` does**, now with mentions. See Fixed.

### Added

- **`nldd-slider`.** A value picked along a track, by dragging the thumb, pressing the track or with the arrow keys; with `range` a range, with a thumb for each end (`start-value`, `end-value`) that does not pass the other. It is built on native range inputs, so the keyboard, touch, forms and screen readers work as for any slider; a range is two of them, named "minimum" and "maximum" after the slider's label, a press on its track moves the nearer thumb, and where the two lie on one value the first move picks one. The value shows in a tooltip above the thumb on hover, keyboard focus and while dragging, and the two of a range join where they would overlap. `formatValue` writes the value for the tooltip and for a screen reader. `tooltip-timing="never"` leaves the tooltip out, for a slider whose value shows in fields above it, and `histogram` draws counts as bars above the track, colored within the chosen value or range. It has `start-icon` and `end-icon`, `min`, `max` and `step`, the sizes `xs`, `sm` and `md`, with a thumb pressed on the full height of the control (24, 32 and 44px) and drawn smaller, and works in `nldd-form-field`; a range submits both ends under `name`. The names follow Apple's: track, thumb, minimum track.
- **Tokens for tooltips.** `--semantics-tooltips-*` (background, content color, shadow, corner radius, padding and font), shared by `nldd-tooltip` and the value tooltip of `nldd-slider`.
- **`--semantics-controls-is-selected-indicator-highlight-border-color`.** The highlight border on a selected fill, set per theme; the fill of `nldd-slider` uses it, with a track in the colors of `nldd-progress-bar`.
- **Tokens for drop targets.** `--semantics-drop-targets-*` (border width, the border and background colors for `is-available`, `is-over` and `is-rejected`, and the background of a placeholder) and `--semantics-drop-indicators-color`, so every place that takes a drop looks the same. `nldd-file-field` and `nldd-task-board` use them.
- **`nldd-task-board` and `nldd-task-board-column`.** Columns side by side that scroll sideways, each with a header (its `text` and the number of items, or a `header` slot of your own), items that scroll on their own, and a `footer` slot right under the last item, such as a button to add one. An item is whatever you put in a column, usually an `nldd-card`. It moves three ways: dragging the whole item (a press that does not move stays a click; on a touch screen you hold it a moment first, so a swipe still scrolls), Alt with the arrow keys, and `moveItem(item, toColumn)` for a menu "Verplaatsen naar" that you add (WCAG 2.5.7). Each fires `nldd-move` with `{ item, fromColumn, fromIndex, toColumn, toIndex }`; the board moves nothing itself, says where the item landed, and puts focus back on it. While an item is dragged, every column shows it can take it, the one under the pointer turns blue with a line where the item lands, and the item leaves a half-transparent placeholder of its size in its own column, with a blue border wherever a release would put it back: just above or below its own place, or outside the board. Outside the board, after a moment, a note above the dragged item says "Terug naar de oude plek". `height` gives the board a fixed height that every column fills, and a column that scrolls fades at the side with more. With `readonly` nothing can be dragged or moved with the keyboard, while the items still work and `moveItem()` still moves, for someone who may only look; an attempt shows "Dit bord is alleen-lezen" at the item, says it to a screen reader and fires `nldd-move-denied`.
- **`@nldd/design-system/styles/open-font`**, with Inter and JetBrains Mono in place of RijksSans and JetBrains Mono. Inter is open (SIL Open Font License) and has `size-adjust` set to the x-height of RijksSans, so the type scale, line heights and control sizes stay as designed. It comes in Latin and Latin Extended, and a page only downloads the second when it needs it. `/styles` keeps RijksSans.
- **`width="full"` on `nldd-button-group`.** The buttons fill the row in equal shares. A button whose label does not fit its share takes the width it needs and the others share the rest, and a button that does not fit beside the others moves to a line of its own and fills it: two buttons stack, three end up as two over one. It is plain CSS, and it replaces the 480px rule of `auto` for that group. An `nldd-icon-button` keeps its own size, and with `orientation="horizontal"` the group stays a row.
- **`variant="area"` on `nldd-file-field`**, a tall surface for a page where handing in files is the main task. Empty, it shows an upload icon, the sentence and the types it takes, named from `accept` ("Toegestaan: PDF of JPG"); with a file, the icon of its format, its name and the buttons "Wijzigen" and "Wis selectie" stacked in the middle. Both states have the same height, so the page does not move when a file is chosen. The default is `control`, the row it was.
- **Icon `projection-screen`**, a screen on a stand. `presentation`, `slides` and `slideshow` lead to it.
- **Icon `checkbox-list`**, a list whose first item is a ticked square box: the toolbar icon for the checkbox list `nldd-text-editor` inserts, beside `bullet-list` and `numbered-list`.
- **`nldd-button-group` warns in development when a button brings a `size` of its own.** The group sets its size on every button, so that size never showed.
- **Mentions in `nldd-text`.** An element with `data-mention` is a mention, as in `nldd-rich-text`: `<a href="…" data-mention>` as the tinted token, `<span data-mention>` without the tint. `<q>` is quoted in italics.

### Changed

- **`/styles/system-font` loads Inter.** It loaded no fonts at all, so a site fell back on the system typeface: SF on a Mac, Segoe UI on Windows, Roboto on Android. The components are not tuned to those, and a button or a line of text came out a different width on every system. The entry is now an alias of `/styles/open-font` and goes away after 1 March 2027; switch the import to `/styles/open-font`. A site that wants a font of its own sets `--primitives-font-family-sans-serif` and `--primitives-font-family-monospace`, and then Inter is not downloaded.
- **The body of `nldd-token` is lighter than its button.** It had the color of a button, so a token with a dismiss or menu button read as two buttons side by side. Now only the part you can press looks like one.
- **The overflow button of `nldd-tab-bar` shows a chevron**, the small one of `nldd-split-button`. It showed the three dots that open more actions elsewhere, while it opens the tabs that do not fit, so it read the same as a toolbar's "more" button beside it.
- **The overflow button of `nldd-avatar-group` shows that it is pressed and that its list is open**, as a button does.
- **Icon `check-list` is now `task-list`**, the list with round boxes, as task apps show a task. `check-list` keeps working as an alias, and so do `tasks`, `todos`, `checklist` and `backlog`.
- **Icon `square-arrow-up` (alias `share`) is redrawn.** The box is half a pixel taller at the top, so it sits a little closer under the arrow.

### Fixed

- **Inline elements in `nldd-text` look as they do in `nldd-rich-text`.** `code` had other padding and no border, a link had no focus ring, and with `color="inherit"` a link kept its own underline color and got no thicker line on hover.
- **No space before the punctuation after an `nldd-link`.** Whitespace inside the link showed as a gap in running text, as in "de voorwaarden ." The space now only sits between the label and an icon.
- **A fourth button in `nldd-button-group` shows again when one of the others is removed.** The group hid it with `hidden` and never took that away; it now hides anything past the third with CSS.
- **The highlight in `nldd-menu` follows the pointer off the items.** Moving onto the header, the footer, a divider or the padding left the last item highlighted.
- **Tab out of a menu goes on after the button that opened it.** A menu lives in the top layer, at the end of the page, so Tab from its last item, such as in the "Meer opties" menu of `nldd-menu-bar`, left the page and the next Tab landed on the skip link: everything after the button was skipped. Tab past the last item now closes the menu and goes on to what follows the button, and Shift+Tab before the first goes back to the button.
- **VoiceOver in Safari reads the requirements of an `nldd-validation-list`.** A field was described by the list as a whole, and Safari passes nothing on to VoiceOver from the text in a list, so a hint such as "Minimaal 8 tekens" was read in Chromium but not in Safari. The field is now described by the items on screen. A met requirement that the list hides is not read either: an element a field points at directly is read even when it is hidden.

## [0.13.1](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.13.0...v0.13.1) (2026-10-28)

### Highlights

- **A download button that saves the file.** `nldd-button`, `nldd-icon-button`, `nldd-link`, `nldd-card`, `nldd-list-item` and `nldd-list-item-segment` take `download` beside `href`, and a screen reader hears that the link downloads a file.
- **Accessibility fixes from three audits.** Focus no longer hides under a sticky header or footer of `nldd-page` (2.4.11), the steps of a narrow `nldd-step-bar` are no longer invisible tab stops (2.4.7), `nldd-sheet` no longer closes on a press that ends inside it (2.5.2), the arrow keys of `nldd-segmented-control` fire `item-change` (2.1.1), a long site name wraps (1.4.12), and the list under a search field, combo box or token field has a name (4.1.2). See Fixed and Added.
- **The caret of `nldd-code-editor` is whole at the start of a line.** See Fixed.
- **5 new icons:** `ear` (alias `hearing`), `ear-slash` (aliases `no-hearing` and `deaf`), `head-profile-with-brain` (aliases `brain`, `cognition` and `mind`), `lips` (alias `mouth`) and `flower`. `eyeglasses` is redrawn.

### Added

- **Icons `ear`, `ear-slash`, `head-profile-with-brain`, `lips` and `flower`.** `hearing` leads to the ear, `no-hearing` and `deaf` to the crossed-out ear, `brain`, `cognition` and `mind` to the head, and `mouth` to the lips. `eyeglasses` is redrawn.
- **A warning in development for `nldd-tab-bar` tabs with `href` but no `navigation`.** Such tabs go to another page, so the bar belongs in a nav with `aria-current="page"`; as a tablist it reported a tab selected after an arrow key while the page stayed where it was.
- **A warning in development when the logo and the website title of `nldd-top-navigation-bar` link to the same page.** Two links to the start page side by side are two tab stops and the same link twice in a screen reader's list of links; leave out `logo-href`. A logo that goes elsewhere, such as a parent site, gets no warning.
- **`accessible-label` on `nldd-menu`**, on the element with the menu or listbox role. Without it the menu takes the name of its anchor, and a submenu the text of the item that opens it, so the suggestions under a search field are no longer a listbox without a name (WCAG 4.1.2). The list of an `nldd-combo-box` or `nldd-token-field` takes the name of the field.
- **`download` on `nldd-button`, `nldd-icon-button`, `nldd-link`, `nldd-card`, `nldd-list-item` and `nldd-list-item-segment`.** Like `target` and `rel` it only counts with `href`, and it goes onto the link as it is: without a value the browser saves the file under the name from the URL, with one under that name. A browser ignores it for a URL on another origin and opens the file there. A screen reader hears "downloadt bestand" after the name, as it hears "opent in nieuw tabblad" for `target="_blank"`, and in development a `target` beside `download` gets a warning, since a download opens no tab. A download button opened the file in the browser before, and could only save it with a script of your own.
- **`nldd-date-field` says what `value` cannot.** `value` holds a valid date or nothing, so text that is no date read as an empty field: a form submitted it as empty, and a site could not tell the two apart. The field now reports `badInput` for it, `rangeUnderflow` or `rangeOverflow` for a typed date outside `min` or `max`, and with `range` and `required` `valueMissing` for a period with only a start. A form no longer submits then, and `nldd-form` marks the field invalid. The field does not turn itself invalid: without a submit, as in a filter, set `invalid` from `validity` on `change`. The text stays standing, so it can be corrected.
- **`nldd-time-field` says what `value` cannot**, as `nldd-date-field` now does. Text that is no time reports `badInput`, a typed time outside `min` or `max` `rangeUnderflow` or `rangeOverflow`, so a form no longer submits it as empty and `nldd-form` marks the field invalid. The field does not turn itself invalid: without a submit, set `invalid` from `validity` on `change`.

### Fixed

- **A date outside `min` or `max` in `nldd-date-field` stays as typed.** After a valid date, typing one outside the bounds emptied the field halfway, so you could not see what was wrong. The text now stands, `value` stays empty and `validity` says which bound it crossed.
- **`nldd-top-navigation-bar` turns compact again after it is moved in the DOM.** Taken out and put back, it no longer watched its width, so on a narrow screen the menu bar stayed wide, without a menu button and with items running off the screen.
- **The list in the narrow menu of `nldd-top-navigation-bar` follows the name of the menu bar.** It took that name once, when the menu was first opened, and kept it after a change of language or a label the site set later.
- **`nldd-toolbar` keeps following its width after it is moved in the DOM.** Taken out and put back, as a framework does when it moves or keeps an element, it no longer watched its own size: items that had gone into the overflow menu stayed there on a wider screen.
- **A time outside `min` or `max` in `nldd-time-field` stays as typed**, the same fix as in `nldd-date-field`: after a valid time, typing one outside the bounds emptied the field halfway.
- **A form reset clears text that is no date or time** in `nldd-date-field` and `nldd-time-field`. Such text leaves `value` empty, so resetting to an empty value changed nothing and the text stayed.
- **An autofilled field keeps its rounded corners.** The input inside `nldd-text-field`, `nldd-search-field`, `nldd-password-field`, `nldd-combo-box`, `nldd-date-field`, `nldd-time-field` and `nldd-multi-line-text-field` was a rectangle, drawn over the rounded border of the field. Its autofill color showed a square corner over the curve, in Safari on a phone at the left of the field. The input now follows the inner curve of the border.
- **The end of a long line in an `nldd-code-viewer` with `appearance="simple"` no longer stays under the copy button.** Scrolled all the way to the right, the last characters sat behind the button; the line now ends beside it, with the same gap as the other appearances.
- **The ribbon of `nldd-top-navigation-bar` no longer stays at the top in Safari when `nldd-page` is the scroller.** In Safari a piece of the ribbon sits fixed behind the logo, so it carries on when you pull the page down, and goes away as soon as the page scrolls. It only watched the document scroll, so in an app that lets `nldd-page` scroll, with `height: 100%` on `html` and `body`, it stayed at the top of the screen over the content. It now goes away when either one scrolls.
- **A long name in `nldd-top-navigation-bar` wraps on a narrow screen**, where it has a line of its own under the ribbon. It stayed on one line and ran off the screen with wider text spacing (WCAG 1.4.12). On md and lg it sits beside the menu and stays on one line.
- **The steps of a narrow `nldd-step-bar` are no longer tab stops you cannot see.** Below the sm breakpoint the bar folds into a line of text and a segmented bar, and keeps the steps visually hidden for screen readers. A step that was a link or a button still took focus there, so Tab landed nowhere visible, nine times in a long flow. Those steps now leave the tab order while the bar is narrow, and come back when it widens (WCAG 2.4.7).
- **What gets focus in an `nldd-page` with a sticky header or footer is no longer hidden under them.** The page scrolls in a scroller of its own, which did not count the bars, so the browser took an element under a bar for one in view and left it there: a field at the bottom of a form in a sheet under the submit button, an option in a long list under the title bar. The scroller now keeps the height of both bars and their fade clear when it scrolls something into view (WCAG 2.4.11).
- **The fade above a sticky footer of `nldd-page` goes away at the end of the page**, as the one under a sticky header only shows once you have scrolled: with nothing left below, there is nothing for it to fade.
- **`nldd-sheet` no longer closes when you press on the backdrop and release inside the sheet.** A press and a release on two places fire their click on the element they share, the dialog, so the sheet read it as a press on the backdrop, and what you had typed was gone. It now closes only when the press and the release are both on the backdrop (WCAG 2.5.2). `nldd-window` already did.
- **An arrow key in `nldd-segmented-control` fires `item-change` on the item it selects**, as a click and the space bar do. It only fired `change` on the control, so an app that listened on the item showed the new choice and never loaded it (WCAG 2.1.1).
- **The box of a task in `nldd-text-editor` takes a press on the space around it.** Only the icon took one, so on a phone a tap just beside it placed the caret instead. It now takes the full height of the line and the space up to the text, without making the line taller; a press on the text still places the caret.
- **A selection in `nldd-text-editor` no longer shows a strip above a quote.** A quote line is a little taller than plain text, and the selection on it sits centered, so after a selected empty line a thin strip of the page showed between the two. Each piece of a selection now runs down to the next.
- **The caret of `nldd-code-editor` is no longer clipped at the start of a line.** Without a frame the editor had no room at its left edge, so part of the caret fell off at the first position of every line. It now has the room of the caret and sits centered on the insertion point, as in `nldd-text-editor`. The text moves 2px to the right; with `appearance="input-field"` nothing changes.

## [0.13.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.12.0...v0.13.0) (2026-10-27)

### Highlights

- **`nldd-text-editor` checks tasks and highlights code.** With `syntax="hidden"` a task is a box you check with a click or Cmd/Ctrl+Enter, and a code block is highlighted in its language, with the language and a copy button on its first line, as in `nldd-code-viewer`. Mentions stand out in dark mode, and a selection no longer runs over the border.
- **`nldd-file-field` has a fresh design and takes a dropped file.** Empty, the whole field is one button that reads "Bestand kiezen of sleep het hierheen". A chosen file shows with the icon of its format and its name cut in the middle. A drop goes through the same input as a pick, `accept` and `multiple` hold for it, and a file dropped next to the field no longer makes the browser leave the page.
- **`nldd-avatar-group` fits its container.** Where there is no room for every avatar, it shows as many as fit and puts the rest behind "+N". The "+N" scales with the group and shows an ellipsis with the count in a tooltip where the number does not fit, and on a small screen the list behind it has a title bar with the name of the group and a close button.
- **8 new icons**: `check-mark-square`, the checked sibling of `square`, and 7 file icons for images: `file-gif`, `file-heic`, `file-jpg`, `file-png`, `file-svg`, `file-tiff` and `file-webp`.

### Breaking

- **Three translation keys are renamed** to say that their text starts in lowercase, because it is placed inside a longer string: `components.progress-bar.completed-suffix-text` and `components.progress-circle.completed-suffix-text` are now `…completed-suffix-lowercase-text`, and `components.date-picker.week-number-column-short-label` is now `…week-number-column-short-lowercase-label`. An override under the old key no longer applies; rename it.

### Added

- **`nldd-text-editor` checks tasks.** With `syntax="hidden"` a task item reads as a square or a checked square in the place of its bullet, and a long task wraps under its text. Like every other mark, the markdown (`- [ ]`) comes back on the line the caret is on. A click on the box checks or unchecks it without moving the caret. Cmd/Ctrl+Enter does the same for the tasks on the lines of the selection, all at once, in both syntax modes. The box is no tab stop, so Tab still leaves the editor, and a screen reader reads "Taak, open" or "Taak, afgerond" in its place (`translations` overrides both).
- **`nldd-text-editor` highlights a code block in the language named after its opening backticks**, such as `python`, with the palette of `nldd-code-viewer` and the same languages and aliases (`js`, `ts`, `py`, `sh`, `yml` and so on). The grammar loads when the first block that needs it appears.
- **A code block in `nldd-text-editor` has a copy button** on its opening line, at the right edge of the block, with the language on the left of the same line. It copies the code without its fences and says "Gekopieerd", or "Kopiëren mislukt" until you move on, as `nldd-code-viewer` does, and a screen reader hears both. In an editable editor it is no tab stop, since selecting the code and copying it is the keyboard route there; in a read-only or disabled editor it can be focused. Without a secure context, where the clipboard cannot be written, there is no button.
- **Icons `file-gif`, `file-heic`, `file-jpg`, `file-png`, `file-svg`, `file-tiff` and `file-webp`**, beside the file icons for PDF and the ODF formats. Each has an alias in the form of the others, such as `png-document`, and `jpeg-document` and `tif-document` lead to `file-jpg` and `file-tiff`. `file-on-file` now also answers to `files`.
- **Icon `check-mark-square`.** `check-mark-circle-filled` is the new name of `check-circle-filled`, in line with the other check marks; the old name stays as an alias.
- **`nldd-popover` closes on the dismiss of a title bar inside it**, as `nldd-sheet` does. Give its content an `nldd-top-title-bar` with a `dismiss-text` where Escape or a tap outside is not enough to close it on a small screen. A `dismiss` from anything else, a token or a banner, leaves it open.
- **Warnings in development for a link or button avatar that is too small a target (WCAG 2.5.8).** `nldd-avatar` warns under size 24. `nldd-avatar-group` warns under size 32 when its avatars are links or buttons: they overlap, so each keeps only part of its width as a target.
- **`nldd-file-field` takes files by drag and drop**, on the whole field. A drop fires the same `change` with the same `{ files }` and submits the same way as a pick. `accept` and `multiple` hold for a drop too, which a native file input does not do: a drop that does not fit is refused as a whole, the previous choice stays, and the field says why for a few seconds, then reads as itself again: "Sleep één bestand", "Sleep een bestand, geen map", or what `accept` takes, named from it ("Het bestand moet een PDF zijn", "… een PNG, JPG of afbeelding zijn"; "Dit bestandstype past niet" where `accept` holds a type without a name), announced to a screen reader. While files are dragged over the page, every field takes a thicker, darker border to show it is a place to put them, and an empty one reads "Sleep het bestand hierheen". A field that has a file says "Sleep hierheen om te vervangen" instead, and leaves out its buttons while the drag lasts. The field under the pointer turns accent and says it will take them, or turns critical and refuses already when the number of files or their type rules them out. A file dropped next to a field no longer makes the browser open it and leave the page; a drop that another drop zone, an editable field or a native file input takes is left alone.

### Changed

- **With `syntax="hidden"`, `nldd-text-editor` keeps the opening line of a code block** as its head, with the language as a label in the secondary color and the copy button, where the whole line, language included, was hidden. Since the line is always there, entering the block no longer pushes it down. The numbers of a numbered list take the color of the text instead of the dimmed color of a mark: they are content.
- **Icon `check-mark-extra-small` is redrawn** so it sits in the same place as the check in `check-mark-square`.
- **`nldd-avatar-group` never overflows its container.** It measures the width it has and shows as many avatars as fit, with the rest behind the button. `max` is now the most it shows, not a fixed count; without `max` the group fits as well. A group that ran out of a narrow container before now shows fewer avatars there.
- **The "+N" of `nldd-avatar-group` scales with `size`**, a little larger relative to a small disc and smaller to a large one. A number of three or four digits is set smaller. Where it still does not fit, the button shows an ellipsis with "Nog 12 tonen" in a tooltip: a number shows from size 24 with one digit, 40 with two, 56 with three and 80 with four. The count is always in the accessible name.
- **The list behind "+N" has a title bar on a small screen**, where it is a bottom sheet: the `accessible-label` of the group (or "Overige namen") and "Sluit". A long list scrolls under the bar. On md and up the list is anchored and has no bar.
- **A mention and a link badge stand out in dark mode.** Their fill was a step darker than the surface of the editor, so in dark mode they sank into it. It is now a step lighter (`accent-150`, hover `accent-200`, pressed `accent-250`), and the mention text in dark mode one step lighter (`accent-750`), so the text keeps 4.5:1 in every state, in every theme. Light mode is unchanged.
- **Selected text in the geel and donkergeel themes is a lighter yellow** (`accent-75` instead of `accent-150` in light mode, `accent-300` instead of `accent-250` in dark mode). At the steps of the other themes the saturated yellow read as mustard. The text on it keeps 9:1 in light mode and 6.2:1 in dark mode.
- **`nldd-button-group` stacks in a container of 480px or less**, the width of a phone, instead of below the sm breakpoint (640px). A card or a dialog between 480px and 640px wide now keeps its buttons in a row. Set `orientation="vertical"` where you want the stack anyway.
- **The panel of a `nldd-hero` with `corner` takes more padding along the two sides of its rounded corner**, 32px instead of 24px on md and 40px instead of 32px on lg. In the corner the content came closer to the curve than to the straight edges: 16px on md. It now keeps the usual padding there too.
- **The panel of a `nldd-hero` with `corner` stops before the rounded corner of the image** when both are on the same edge. A wide panel ran over the curve; now it ends at the panel's padding past it. With the corner on the other edge the panel is as wide as before.
- **On mobile the panel of a `nldd-hero` with `corner` stands under the image, as wide as it.** It overlapped the image and was indented on both sides, so the rounded corner and the panel read as two shapes. Without `corner` the panel still overlaps the image as before.
- **A page in `nldd-popover` shrinks to the height limit and scrolls itself**, as in `nldd-sheet`, so a sticky header stays in view. Short content keeps the popover as high as its content. Other content scrolls the popover as before.
- **`nldd-file-field` shows the chosen file with the icon of its format**, such as `file-pdf` or `file-png` (`file` for a format without one, `file-on-file` for several), and cuts a long name short in the middle, measured to the width it has, so its start and its end stay in view ("Screenshot 20…at 13.12.21.png"). A name that is cut short shows whole in a tooltip, and a screen reader reads it whole. Empty, the whole surface is one button with one sentence centered in it, "Bestand kiezen of sleep het hierheen", its first part accented. The whole surface lights up on hover, like a button, and a press anywhere on it opens the file dialog; it replaces the `nldd-button` in the corner and the "Geen bestand gekozen" text, whose translation key `components.file-field.no-file-chosen-text` is gone. On a device without hover, where nothing can be dragged, the hint is left out. Once there is a file, "Wijzigen" stands beside the cross, and focus moves along with it. Both buttons name the chosen file to a screen reader ("Wijzigen, Bijlage, rapport.pdf", "Wis selectie, rapport.pdf"), as a native file input does, and a file that is dropped is announced ("rapport.pdf gekozen"). The sentence and the messages wrap onto more lines, balanced, where the field is narrow or zoomed in, instead of being cut short. The field is then as tall as the longest of its texts all the time, so it does not change height while a file is dragged over it.

### Fixed

- **A selection in `nldd-text-editor` stops at the text and no longer covers the border.** The border of the input-field appearance was drawn under the content, so a selection over several lines ran over it on the right. It now lies over the content, as in `nldd-code-viewer` and `nldd-code-editor`, and each line of a selection stops where the text does, short of the padding.
- **What a component moves out of its place keeps the color scheme and language of that place.** A submenu on a small screen, the overflow menus of `nldd-menu-bar` and `nldd-document-tab-bar`, the menu sheet of `nldd-top-navigation-bar`, the description of `nldd-tooltip` and an `nldd-notification` that joins the shared area all live in `<body>` while they show, and took its color scheme and language: a submenu in a dark part of the page turned light, and a screen reader read an English menu with Dutch pronunciation. They now carry the `color-scheme` and `lang` of where they came from. A `lang` or `color-scheme` you set on the element yourself stays.
- **The copy button of `nldd-code-viewer` with `appearance="simple"` is no longer cut off at the bottom** with one or two lines of code. The viewer is at least as high as the button again; its minimum height was an invalid `calc()` in the simple appearance.
- **A quote in `nldd-text-editor` with `syntax="hidden"` no longer shows a line along its bottom on iOS.** The bar on the left was an inset shadow with an offset, which iOS Safari draws with a hairline at the bottom of a line whose height is not a whole pixel. It is now a gradient, and takes no space as before.
- **Line numbers in `nldd-code-viewer` and `nldd-code-editor` no longer run through the code.** The gutters stay in place when a long line scrolls sideways, but they were transparent, so the code showed through them. They now take the surface of the viewer or editor, with a thin divider on their right edge, drawn as a gradient for the same reason, that takes the green or red of an added or removed line in a diff. The divider takes no space, so the code stays where it was, and the + and − of a diff have room on both sides. The border around the viewer and the editor now lies over the content, so the gutters and the colored rows of a diff no longer cover it. `nldd-text-editor` does the same, where a selection over several lines ran over the border on the right; that selection now also stops where the text does, short of the padding, as on macOS.
- **The "+N" of `nldd-avatar-group` fits its disc at every size.** It had a fixed font size, so at size 16 the number ran past the disc, and with two or three digits the "+" fell under the avatar before it.

## [0.12.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.11.0...v0.12.0) (2026-10-26)

### Highlights

- **`nldd-text-editor` can hide its formatting marks.** With `syntax="hidden"` the text reads close to the result, and the marks come back where you are editing.
- **`nldd-code-viewer` shows a diff.** Give it a unified diff and `diff`, and it shows the code with added lines green, removed lines red, the old and new line numbers, and the changed words marked.
- **Fixes in `nldd-text-editor`.** It tells assistive tech when it is read-only or required, a toolbar button in Safari acts on the selected lines only, a long document is styled fully once parsed, and a value set while it has focus no longer counts as an edit. See Fixed for the rest.
- **7 new icons:** `book-with-bookmark` (alias `git-repository`), `chart-bar-x-axis`, `color-chart` (alias `themes`), `creditcard`, `lightning-filled`, `rss` and `wrench`. `lightning` is redrawn as an outline, next to the new `lightning-filled`.

### Breaking

- **The icon alias `chart-line` is now `line-chart`**, next to the new `bar-chart` for `chart-bar-x-axis`. Replace `icon="chart-line"` with `icon="line-chart"`, or use the icon's own name, `chart-line-x-y-axis`.
- **`--components-text-editor-mention-*` is now `--semantics-mentions-*`**, since the editor and the rich text share the mention colors. It adds a `highlight-border-color` for the edge and an `is-hovered` and `is-active` background for a mention that is a link. The themes that ship with the system moved along. A theme of your own that sets the old names loses its mention colors without an error, so rename them.

### Added

- **Icons `book-with-bookmark`, `chart-bar-x-axis`, `color-chart`, `creditcard`, `lightning-filled`, `rss` and `wrench`.** `git-repository` is an alias of `book-with-bookmark`, `themes` of `color-chart`, `bar-chart` of `chart-bar-x-axis` and `energy-filled` of `lightning-filled`.
- **`nldd-text-editor` takes `syntax="hidden"`.** The marks of bold, italic, strikethrough, inline code, links and the `#` of a heading are hidden, a bullet reads as a dot, a quote as a line on the left, a `---` line reads as a divider, and a code block loses the backtick lines around it. Where the caret or the selection touches a construct, its marks come back, so you edit the markdown as it is. The numbers of a numbered list stay, since they are content. Read-only and disabled hide every mark, which gives a clean read view. The value is plain markdown either way, and `visible` stays the default.
- **`nldd-code-viewer` takes `diff`.** The content is then a unified diff, as git and pull request tools hand it out. The viewer shows the code it changes: an added line green and a removed line red, a column with the old and one with the new line number, a column with the `+` or `−`, and the `@@` header of each hunk between them. Where a removed line is directly followed by an added one, the words that differ are marked, unless more than half of the line changed. File headers are left out, so name the file in the page around the viewer and give each file of a multi-file diff a viewer of its own. `language` still highlights the code. A screen reader hears a summary first and "Added" or "Removed" with the line number before each changed line. A selection copies the code, the copy button the diff. The word marks use `@codemirror/merge`, a new dependency that loads only when a viewer has `diff`.
- **`nldd-rich-text` shows a mention the way `nldd-text-editor` does.** Give an element `data-mention` and the name takes the mention color with the @ icon in front of it. `<a href="…" data-mention>Anouk de Vries</a>`, for a person with a page to go to, becomes the same tinted token with a thin edge as in the editor; the tint says you can follow it. `<span data-mention>`, for one without, keeps the color and the icon without the tint. Write the name without the `@`; the rich text draws it. The editor stores a mention as `[@Name](user:id)`, which a markdown renderer turns into a link that goes nowhere, so turn it into this markup when you render the value.

### Changed

- **`lightning` is an outline now**, the counterpart of the new `lightning-filled`. It was a filled bolt; use `lightning-filled` for that.
- **The line chart icon is called `chart-line-x-y-axis`**, next to `chart-bar-x-axis`. The old name `chart-x-y-axis-line` stays as an alias, so `icon="chart-x-y-axis-line"` keeps working, as do `analytics` and `graph`.
- **On a small screen, `nldd-notification` spans the top and drops in from there.** Below md it was meant to be full width but stayed as narrow as its text, and it slid in from the right across the whole screen. It now fills the width minus the inset on both sides, also in a sheet or dialog, and comes in from the top.
- **`nldd-text-editor` looks closer to the result in `nldd-rich-text`.** Bold is the same semibold, inline code and code blocks take the same size and the same tinted background, and a bullet shows the character you typed (`-`, `*` or `+`), dimmed like the other marks, instead of a dot that hid which one it was. Inline code and a mention take a thin edge, so they stay visible on a tinted surface. A code block has the room, the rounded corners and the edge of a code block in the rich text. The markers themselves (`**`, `#`, `>`, `---`) stay visible and dimmed, and a link stays without an underline, since the badge beside it already marks it.
- **Inline code in `nldd-rich-text` is as low as marked text.** Both are formatting of the text, so their tint hugs the letters: inline code has 2px above and below instead of 4px, and no longer reaches past the line. It takes the thin edge of a code block too, so it stays visible on a tinted surface. A mention, which is a thing rather than formatting, keeps the tint that fills the line.
- **A read-only `nldd-text-editor` or `nldd-code-editor` shows no caret**, like a native read-only field. You can still select and copy.
- **The text of a disabled `nldd-text-editor` or `nldd-code-editor` can no longer be selected**, like a native disabled field. A drag that started beside the editor still selected it, and the text turned darker.
- **A selection in `nldd-text-editor` is as tall as the line, like the code, mention and annotation tokens.** It took the height of what it started on: the letters, so it ran thinner than a token beside it, or a token, so it ran taller than the text after it. A mention in a wider selection has the selection color behind its rounded corners, which showed white. A mention selected on its own keeps its rounded corners. A partly selected inline code is gray over its full height and keeps its border and rounded end, like a fully selected one. The gray ran only as tall as the letters and squared off the end.

### Fixed

- **`nldd-text-editor` tells assistive tech when it is read-only or required.** It set neither `aria-readonly` nor `aria-required`; `nldd-code-editor` did. Both now share that code, so they stay alike.
- **A line of spaced dashes in `nldd-text-editor` reads as a divider, not as a bullet.** `- - -` and `* * *` are a thematic break in markdown, but the editor took them for a list item: the list button lit up and the line got a hanging indent.
- **`nldd-text-editor` styles a long document fully once it is parsed.** The parse runs in the background; most decorations were only drawn again on the next edit, so a long document could show part of its formatting until you typed.
- **A value set on `nldd-text-editor` while it has focus no longer counts as an edit on blur.** The editor fired `change` for it; `nldd-code-editor` already did not.
- **A new line in a quote in `nldd-text-editor` is as tall as the rest of the quote right away.** The quote size sat on the text, so a line with only its `> ` had the height of plain text and grew at the first letter. It sits on the line now.
- **A toolbar button in `nldd-text-editor` acts on the selected lines only, in Safari too.** When focus came back to the editor after a click on a toolbar control, Safari could stretch the selection to the start of the document. The editor took that as the new selection, so a list or heading button right after it changed every line from the top down to the selection. The editor now keeps its own selection in that case. A selection you make yourself, with the mouse or the keyboard, is never touched.

## [0.11.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.10.0...v0.11.0) (2026-10-23)

### Highlights

- **Improved themes.** The focus ring, the steps, the progress, the banner icon and the selection sit closer to the theme color where contrast allows it, everything that marks something reaches 3:1 in dark mode, and the near-black selections in the light and status themes are a softer gray.
- **Compare themes at a glance.** Under Docs/Thema's in Storybook every theme has its own page with the controls in light and dark mode side by side, so switching themes is one click.
- **Keyboard shortcuts on seven components.** `nldd-button`, `nldd-icon-button`, `nldd-toggle-button`, `nldd-segmented-control-item`, `nldd-split-button`, `nldd-search-field` and `nldd-tooltip` show the shortcut of an action, as menu items already did: after the text, in the tooltip, or at the end of the search field.

### Breaking

- **`--components-tab-bar-is-current-*` is now `--semantics-tabs-is-current-*`.** `nldd-document-tab-bar` reads the same tokens for its selected document, so two components share them. If your theme sets these tokens, rename them.
- **`--primitives-color-accent-*` is the theme color in every theme.** In rood, robijnrood and oranje the accent scale used to be gray, and in geel and donkergeel its dark steps were near-black in light mode. Those choices now sit in the semantics and components tokens that need them, and every component reads such a token instead of the scale. If your own CSS reads `--primitives-color-accent-*`, it now gets the theme color in those themes; read a semantics token to follow what the theme decides.
- **The `indicator` slot of `nldd-activity-indicator` is gone.** The activity indicator is for loading of unknown length; a progress bar or circle in its slot lost the label and announced itself twice. When you know the progress, show `nldd-progress-bar` or `nldd-progress-circle` directly instead of inside the activity indicator.

### Added

- **`nldd-button`, `nldd-icon-button`, `nldd-toggle-button`, `nldd-segmented-control-item`, `nldd-split-button` and `nldd-search-field` show a keyboard shortcut.** Set `shortcut` (and `shortcut-mac`, `shortcut-windows` or `shortcut-linux` where the keys differ), as on `nldd-menu-item`. The icon button, the toggle button and the segmented control item show it in their tooltip after the text, the button and the main action of the split button right after the text, and the search field at the right end while it is empty and has no focus. The shortcut is part of the accessible name, or of the description in the search field, and is hidden on a touch-only device. It only shows the keys: binding them is up to your app. Keep it on the button for the few main actions of a screen. `nldd-tooltip` takes the same attributes.
- **The design guidelines have a section for house-style choices.** It holds the choices where more than one way works and the system picked one, so it looks the same everywhere. The first: a button that opens a menu with more actions shows the horizontal ellipsis (`icon="more"`), as the overflow menus of the components do. Turn your own vertical "kebab" back to that.
- **`nldd-container` takes a `min-height`.** It reserves the room that content still on its way will take, padding included, and `vertical-alignment` places the children within it. Before, `vertical-alignment` had no height to work with unless you set one in your own CSS.

### Changed

- **In roze, lichtblauw, mintgroen, oranje, rood, robijnrood, geel and donkergeel the selection is a gray in light mode instead of near-black**, which sat heavy next to their buttons: a mid gray in roze, lichtblauw and mintgroen, a step darker in oranje, rood and robijnrood, and another in geel and donkergeel. Where the current tab was near-black it follows (roze, lichtblauw, mintgroen, geel, donkergeel), and so does a near-black focus ring (roze, lichtblauw, geel, donkergeel); oranje, rood and robijnrood keep their tab in the theme color. In geel and donkergeel the steps, the progress bar, the progress circle and the icon of an accent banner take the same gray. The gray carries white text at 7.2:1 or more and stands out 3:1 on every ground, a hovered selected row included.
- **The focus ring is as close to the button color as it can be in light mode.** It was step 600 in every theme; it is now the step nearest to the button that reaches 4.5:1 against its white halo. In mintgroen, oranje, hemelblauw, bruin, groen and mosgroen it is lighter, in lintblauw, paars, violet, donkergroen and donkerbruin it is darker, matching the button. In oranje it takes the theme color instead of near-black; in geel and donkergeel it is the gray of their selection.
- **A destructive menu item is a step lighter red when highlighted in light mode**, the same red as the highlighted row in the rood theme. White text on it stays above 4.5:1.
- **Links in the paars theme are a step darker in light mode**, closer to the dark purple of its button, **and a step lighter in dark mode**, where they read brighter on the dark page. In roze they are three steps lighter in dark mode.
- **The line, ring and finished marker of `nldd-step-bar` and `nldd-step-cell` take the color of the button.** They used the accent text color, which in most themes is a step or two darker than the button, the progress bar and the banner icon. In light mode a button too light to stand out 3:1 on the page gives way, for the line and the ring, to the step nearest to it that does (lichtblauw, roze, mintgroen); geel and donkergeel take the gray of their selection. A finished marker is the button itself, light where the button is light, since its check carries the state. A minor marker in `nldd-step-cell` has no check, so it keeps the color of the line. The number in the current step stays in the accent text color, for 4.5:1. The check on it takes the text color of the button, so it is black in oranje, lichtblauw, roze and mintgroen. A theme writes the new `--semantics-steps-progress-color`, `--semantics-steps-is-past-background-color` and `--semantics-steps-is-past-content-color` out on its own.
- **The line under the current item of `nldd-menu-bar` no longer takes the selection color**, which in the themes with a gray selection made a gray line under a colored label. It takes the color of the text by default, and in light mode in roze, lichtblauw, mintgroen, donkerblauw, hemelblauw, bruin, mosgroen, groen, paars, violet and donkergroen the step nearest to the button that stands out 3:1 from the page, like the line of the steps. A theme sets it with the new `--components-menu-bar-item-is-current-indicator-color`.
- **The accent icon of `nldd-inline-dialog` and `nldd-notification` is the color of the accent banner icon**, in every theme, the default included (step 700 in both modes, where the inline dialog was 750/650 and the notification 750/350). In geel and donkergeel it was near-black in light mode and is now the gray of the selection. It reaches 3:1 on the base and tinted surface in every theme.
- **The icon of an accent banner is closer to the theme color in roze, lichtblauw, mintgroen, donkerblauw, hemelblauw, paars, bruin, mosgroen and groen.** In light mode it was a darker shade, from plum and petrol to olive; it is now a lighter step that still reaches 3:1 (3.65:1 in roze, 3.13:1 in lichtblauw, 3.68:1 in mintgroen, about 4.25:1 in bruin, mosgroen and groen), or the step of the button in donkerblauw (5.71:1) and hemelblauw (4.23:1). In paars it was lighter than the button and is now its darker step (12.31:1). In dark mode it takes the step of the button and current tab in bruin, mosgroen, groen (about 4.95:1) and mintgroen (9.07:1).
- **The selected document of `nldd-document-tab-bar` and its dismiss button darken on hover and darken further when pressed**, like the current tab of `nldd-tab-bar`. The tab had no hover color of its own, and the dismiss button turned lighter.
- **In rood, robijnrood and oranje a few accents take the theme color.** The selected document in `nldd-document-tab-bar` (now the same color as the current tab of `nldd-tab-bar`), the fill of the current step in `nldd-step-bar` and `nldd-step-cell`, selected text in the code and text editor, the caret of the code and text editor, and a link badge and a mention in the text editor, selected or not, are in the theme color now, in light and dark mode. The hover of `nldd-card` stays gray in light mode, where light red reads as pink, and takes the theme color in dark mode. The accent-tinted surface of a banner, box or card and the icons of a notification, inline dialog or banner stay gray: in red they would read as a message.
- **The label of `nldd-activity-indicator` grows with `size`.** It is body-xs at 16 and 20, body-sm at 24 and 28, and body-md from 32, so the circle and its label keep the same proportion everywhere. At the default size of 32 a visible label (`show-text`) is 18px instead of 16px. A larger indicator gives a larger label; the surrounding text does not change it.

### Fixed

- **Filled category colors reach 3:1 against the page in dark mode.** Nine of them (lintblauw, donkerblauw, paars, violet, robijnrood, rood, donkerbruin, donkergroen and neutral, and critical with rood) stayed under it. In dark mode every filled category now takes the step of the button in that color, so a progress bar or circle in a Rijkskleur and the segments of a distribution stand out; text on them turns black where white no longer reads.
- **`nldd-progress-bar` and `nldd-progress-circle` reach 3:1 in dark mode.** In the accent color they took the filled category, which in dark mode stayed around 2.5:1 against the page in most themes, the default included. In dark mode they now take the step of the button; in light mode nothing changes. Each has its own tokens, `--components-progress-bar-accent-*` and `--components-progress-circle-accent-*`, which a theme writes out on its own.
- **The range in `nldd-date-picker` is a tint of the selected days.** Where those are gray or near-black, as in geel, donkergeel, lichtblauw, mintgroen and roze in light mode and in the status themes, the range is a light gray instead of a light tint of the theme color, so the selection reads as one piece. The range is also a step darker in light mode and a step lighter in dark mode, so it stands out from the page. A day in the range you point at turns a step further in the same color, instead of the gray hover of a day outside it. A selected day, the start and end of a range included, takes the hover step of a selection too, as a checkbox or radio does. The ring around today takes the color of the range when today falls in it, a step further than the range so it stands out as much as on a plain day, and a step further than the pressed selection when today is selected, so it stands out from the fill.
- **The current step of `nldd-step-bar` and `nldd-step-cell` has a visible fill in dark mode.** It was as dark as the page; it is now a step lighter, with the number still at 4.5:1.
- **`nldd-step-cell` takes the same colors as `nldd-step-bar`.** It read the accent scale directly, which in themes such as rood, oranje and geel gave a near-black or very light marker and line where the step bar shows the theme color. Both now read the `--semantics-steps-*` tokens.
- **`nldd-keyboard-shortcut` reads a trailing `++` as the plus key.** `keys="Ctrl++"` showed only Ctrl; it now shows Ctrl and +, as `Ctrl+++` already did. The same goes for the `shortcut` of a menu item, button or other control.
- **`nldd-keyboard-shortcut` with `appearance="simple"` sits on the baseline of the text around it.** It was centered on the line, like the keycaps of `box`, and so stood a fraction off plain text. The keycaps stay centered.
- **The secondary text on an accent button keeps its contrast in every state.** In the themes with black text on a light button (geel, donkergeel, lichtblauw, mintgroen and paars) a hovered, pressed or open button got darker while its supporting text and shortcut kept the same color, down to 2.9:1 when open and pressed. That color now moves along with the button and stays above 4.5:1. The other themes do not change.
- **`nldd-activity-indicator` takes its space during the delay.** It was 0px high until it faded in after a second, so the content around it shifted twice. It now takes the size of the circle, and of the label with `show-text`, from the start, and gives it up once `complete` is set. Give a parent that sizes to its content a `min-height` for the content you expect, so the area does not change height when the content arrives, such as `<nldd-container min-height="240px">`; the indicator fills it and centers itself.

## [0.10.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.9.0...v0.10.0) (2026-10-21)

### Highlights

- **Themes for 17 Rijkshuisstijl colors.** Set `data-nldd-theme` on `<html>` and buttons, selections, links, the focus ring, the hero and the badge take that color instead of lintblauw, in light and dark mode. The ribbon and the logo stay lintblauw.
- **A favicon and touch icon in the color of your theme.** The field behind the ribbon takes the theme color, so the tab and the home screen match the site. They ship as `@nldd/design-system/favicon/geel/` and so on.

### Breaking

- **`nldd-badge` no longer takes a Rijkshuisstijl color.** `color` is the same set as `nldd-status-bar`, plus `inherit`: `critical` (the default), `accent`, `neutral`, `warning`, `success` and `inherit`. A badge is a signal, not a category, and a color of its own clashed with the theme. A badge with `color="hemelblauw"` or another named color now gets the accent, and says so in the console during development. Pick the color for the whole site with a theme, or use `custom-color` for a color of its own.
- **`nldd-hero` no longer takes a Rijkshuisstijl color for its panel.** `main-background` is `accent` (the default) or `base`. A color per hero came before themes. A theme now picks the color for the whole site. A hero with `main-background="donkerblauw"` or another named color gets the accent instead, and says so in the console during development. To keep the color, set the theme on `<html>` (`data-nldd-theme="donkerblauw"`, with `@nldd/design-system/themes/donkerblauw.css`) and remove the attribute. Without a theme the accent is lintblauw.

### Added

- **A stylesheet per theme.** Import `@nldd/design-system/themes/geel.css` and set `data-nldd-theme="geel"` on `<html>`. `@nldd/design-system/themes` holds all of them, for a site that switches without a reload. Lintblauw is the default and needs no file. A theme sets the accent scale, the tokens per role and, for cool colors, a gray with a hint of the theme color. The "Thema's" page in Storybook explains what each role does.
- **A favicon and touch icon per theme.** `@nldd/design-system/favicon/geel/favicon.svg` and `…/geel/touch-icon.png`, and the same for every theme, have the field behind the ribbon in the theme color. The ribbon stays lintblauw and the coat of arms white. Without a theme, `@nldd/design-system/favicon.svg` and `touch-icon.png` stay as they are.
- **Surface tokens in the theme color.** `--semantics-surfaces-accent-tinted-*` is a tint of the theme color with the contrast of `tinted`. `--semantics-surfaces-accent-filled-*` is the panel of the hero, with `--semantics-content-on-accent-filled-*` for the text on it.
- **`background="accent-tinted"` on `nldd-box`, `nldd-card` and the page sections.** The area takes the tint of the theme color.
- **`color="inherit"` on `nldd-checkbox`, `nldd-radio-button` and `nldd-switch`, and on their fields.** A checked control takes the text color of the area it sits on, and the color of that area for its mark. Use it on the accent panel of the hero, where the theme color would not stand out.
- **A `--components-*` layer, only for what a theme sets.** A theme reaches `:root`, not the styles of a component, so the few values a theme changes for one component live in `variables.css` as `--components-{component}-*`: the accent badge and status bar, the icon of the accent banner, the mention in the text editor and the current tab of the tab bar. It is not the old component layer: a component reads only its own tokens, and the style check fails on any other. Everything else stays a local variable or a semantics token.

### Changed

- **`--semantics-controls-is-highlighted-*` is now `--semantics-controls-is-selected-*`.** It is the color of a checked, selected or current control, so the name says that, as `--semantics-buttons-*-is-selected-*` already did. The highlighted item of a menu or mention list, where the keyboard or pointer is, reads `--semantics-list-items-is-highlighted-*` instead, like the highlighted row of a list, and that token has its own values now. If your own CSS reads one of these tokens, rename it.
- **Categories are for telling groups apart; surfaces are for areas.** Only the tag and the progress bar and circle read `--semantics-categories-*` now. The banner draws on `--semantics-surfaces-{tinted,accent-tinted,success-tinted,warning-tinted,critical-tinted}-*`, new for success, warning and critical; `nldd-box background="critical"` takes a surface too. The badge, status bar, date picker and image keep their colors in their own styles, and a mention in the text editor reads `--components-text-editor-mention-*`, which a theme can set. The neutral and accent banner are one step lighter, on the same tint as `background="tinted"`, and the warning and success icons of the banner are a lighter orange and green in light mode.
- **The `reference` category style is gone.** `--semantics-categories-{color}-reference-*` drew the panel of the hero, which now reads `--semantics-surfaces-accent-filled-*` and `--semantics-content-on-accent-filled-*`. No component used it anymore. If your own CSS reads one of these tokens, take the accent-filled surface for the theme color, or the `filled` style of the color.
- **The surface border tokens are called `highlight-border`, as everywhere else.** `--semantics-surfaces-border-width` is now `--semantics-surfaces-highlight-border-width`, and `--semantics-surfaces-base-border-color` and `--semantics-surfaces-tinted-border-color` are now `-highlight-border-color`. The components follow by themselves. If your own CSS reads one of these tokens, rename it.
- **Warning is a lighter orange on the badge and the status bar.** They take orange step 300 instead of 400 (700 instead of 600 in dark mode), which reads clearer next to black text. Their border stays at 3:1 against the page.
- **The focus ring is lighter in dark mode.** It takes the color of the button when that reaches 4.5:1 against the page, so with the default theme it is lintblauw 650 instead of 600.
- **A checked control has a mark in the color of the page in dark mode.** The check of a checkbox, the dot of a radio button and the knob of a switch were white and now read as a cut-out of the page. The new `--semantics-controls-is-selected-mark-color` sets that color.
- **The accent badge and status bar match the accent button in dark mode.** They take lintblauw 650 with white text instead of 400 with black text.
- **The wordmark of `nldd-top-navigation-bar` stands where the printed logo has it.** On md and lg it is 10px from the ribbon instead of 8px, so the first letter is as far from the ribbon as in the logo. On a small screen a wordmark taller than the ribbon keeps 16px from the top instead of 12px.

### Fixed

- **Components switch to their narrow layout when you zoom in Safari.** With page zoom, Safari measured the width of a container that takes its size from the layout in zoomed pixels, so a list 537px wide counted as wider than 641px and kept its desktop layout, with a column of one word per line. The breakpoints in the component styles are now in rem (`40rem` instead of `640px`), which scale with the zoom, and so are the thresholds of their own in rich text, the split sections, the progress bar, pagination and the document tab bar. The style check now fails on a px length in a query condition. At the default font size of 16px nothing changes; with a larger default font size the narrow layout comes earlier. `@nldd/design-system/breakpoints` adds `queryBreakpoints` (the rem values), and `breakpointPx()` and `rootFontSize()` for a width you measure in script; `breakpoints` keeps its px values. A `hide-below` or `hide-above` with a px value of your own still has the problem in Safari: write it in rem.
- **On a small screen `nldd-hero` keeps the full distance at the top again.** Half the distance (8px) put the hero too close to the top bar on mobile, so there it is 16px again, as for the other page sections. On md and lg the top stays at half.

## [0.9.0](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.100...v0.9.0) (2026-10-19)

### Highlights

- **Links say where they go to a screen reader.** A link to another domain adds "andere website" to its name by itself, in every component with an `href`. Nobody has to set anything, so nobody can forget it.
- **A table of contents in a sheet takes you to the heading.** A link in the collapsed sidebar of `nldd-sidebar-section` closes the sheet and moves focus to the heading it points at, in view.
- **`accessible-label` works the same everywhere.** It names a navigation list, and `nldd-list-item` has one too.
- **A step stands beside its title.** `nldd-step-cell` puts its dot at the top of a row with `vertical-alignment="top"`, or beside a first line of any height with `marker-offset`, so a step with a title and a paragraph no longer has its dot halfway down the text.
- **The corner of a hero without an image is smaller.** On a hero with a single title the corner took up most of its height, so the panel looked like a drop. Without media it now takes half the radius, and in any hero never more than a third of the height.

### Breaking

- **The translation key for the new-tab hint is renamed.** `components.{name}.opens-in-new-tab-label` is now `components.{name}.link-hint-new-tab-lowercase-label`, next to the new `link-hint-external-lowercase-label` and `link-hint-external-new-tab-lowercase-label`, so the three hints of a link sit together. The text always follows a name after a comma, so the default is lowercase: "opent in nieuw tabblad". If you override this text with `translations` or `setTranslations()`, rename the key and write the text in lowercase. The old key does nothing anymore.

### Added

- **A hint for a link to another website.** An `href` to another origin than the page adds a visually hidden "andere website" to the link's name, in one sentence with "opent in nieuw tabblad" when both apply: "Lees de startnotitie, andere website, opent in nieuw tabblad". It works in `nldd-button`, `nldd-icon-button`, `nldd-link`, `nldd-card`, `nldd-avatar`, `nldd-toolbar`, `nldd-list-item` and `nldd-list-item-segment`. Only `http:` and `https:` links count, a subdomain counts as another website too, and there is no way to switch it off: another domain has its own heading, navigation and title. An `external-link` icon stays your own choice. The hint is translated in English, Frisian and Papiamento.

- **A design guideline: don't explain the interface, improve it.** A sentence that says where to click or what a button or filter does shows that the interface does not say it by itself. People read it only once they get stuck, and it goes stale as soon as the interface changes. Change the label, the order or the component instead. Where a hint is still needed, keep it short and put it next to the part it is about, not in an introduction above.

- **`accessible-label` on `nldd-list-item`, the name of the row's action.** For a row whose text does not say enough on its own. It replaces the content of the whole row for a screen reader, the supporting text and a status included, so set it only on a row without text of its own, or put everything that matters in it.

- **`vertical-alignment` and `marker-offset` on `nldd-step-cell`, for a step in a row higher than one line.** The dot stood in the middle of the row, so beside a title with a paragraph under it, it hung halfway down the text. `vertical-alignment="top"` puts it against the row's top padding and `bottom` against its bottom padding, as a whole dot would stand, so a `minor` dot lines up with a `major` one. To line it up with what stands beside it, such as the first line of a text cell or an `nldd-title`, `marker-offset` says how far below the top of the content the middle of the dot stands, measured after the row's padding, as a length or as a percentage of the content's height. Write it in `rem`, so the dot moves along when someone sets a larger font size. The track runs to the middle of the dot, so rows still connect.

### Changed

- **The hint for a new tab follows the name after a comma, in lowercase.** "Lees de startnotitie, opent in nieuw tabblad". The hidden text ran on without a pause, and the hint in an `aria-label` started with a capital after the comma. `nldd-list-item-segment` now gives the hint as well.

- **A link in the sheet of `nldd-sidebar-section` closes it and moves focus to the place it points at.** Left to the browser, the page scrolled under a sheet that was still open, and closing it gave focus back to the trigger without scrolling to it, so focus ended up out of sight. The section now closes the sheet, scrolls to the heading and gives it focus with a temporary tab stop, as `nldd-skip-link` does. A link to another page, in a new tab, with a modifier key or into the sidebar itself is left alone, as is a click you already handled with `preventDefault()`. The content page pattern no longer needs its own click handler.

- **`accessible-label` names a navigation list.** With `type="navigation"` it did nothing, and the landmark kept the default name "Navigatie". It now names the landmark, as it names the list and the search field in the other types. An `aria-label` or `aria-labelledby` on the element still wins. The page patterns use `accessible-label` on their navigation lists.

- **The corner of an `nldd-hero` without media is smaller.** On a hero with a single title, the radius of 60px took up more than 80% of a panel 73px high. Without an image the panel is the whole hero, so it now takes the radius of a panel: half, 0.75X on small screens and 1X above. In any hero the radius is never more than a third of the shortest side of the area it rounds, which also protects a hero with a small `media-height`. Without media the corner applies in every layout, overlap included, and the hero chooses top-right, or top-left for a panel on the right.

## [0.8.100](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.99...v0.8.100) (2026-10-16)

### Highlights

- **`nldd-hero` can take the rounded corner of the Rijkshuisstijl.** `corner` rounds one corner of the image and half a one on the panel, in a contained hero with the panel in a corner or along a side.
- **Room to play with typography.** `nldd-title` takes `sm-`, `md-` and `lg-custom-size` for a statement larger than size 1, set per breakpoint and never smaller than size 1.
- **Icons are easier to find.** The icon gallery has its own page under Docs › Iconen, where it used to be the last story of `nldd-icon`. Search every icon and alias there, or see what is new or updated.
- **A design guideline for link text.** A link names where it goes: no "klik hier", "lees meer" or "meer info", which say nothing to someone scanning the page or to a screen reader listing its links.
- **The examples follow the design guidelines.** Button labels in the imperative, no "Annuleer" next to the primary action, the safe way out first in a destructive dialog, link texts that name their destination, and Dutch text with the fixed example cast.

### Breaking

- **Items in a horizontal-scroll `nldd-collection` stop at 480px.** One or two items that fit grew to the full width of the container, so a card of 320px became more than 1000px wide on a desktop. They now grow up to 480px and stay at the start. An `item-min-width` wider than 480px raises the limit with it, and `item-max-width` sets your own; `item-max-width="100%"` brings back the old behavior.

- **`item-width` on `nldd-collection` is now `item-min-width`.** It was a minimum in every layout: in a grid the narrowest a column gets, in a horizontal scroll the width an item never shrinks below. The new name says so, and pairs with `item-max-width`. There is no alias. An `item-width` left on a collection does nothing, so its items fall back to the default of 280px; in development the collection says so once, with the renamed attribute. Rename the attribute on every `nldd-collection`.

### Added

- **`item-max-width` on `nldd-collection`, the largest width of an item in a horizontal scroll.** A scroll with only one or two items, such as an agenda that starts small, keeps them at a readable width instead of filling the container. It takes a CSS length such as `400px` or `25rem`, is never narrower than `item-min-width` and never wider than the container. Once the items overflow, scrolling, the edge fade and the previous and next buttons work as before. Grid, lanes and stack ignore it. A grid leaves empty columns rather than stretching an item, so the problem does not occur there, and a maximum would change how many columns fit.

- **A design guideline for link text: say where the link goes, no "click here".** A screen reader can read every link on a page as a list of its own, and people scanning a page read the underlined words. Out of context, "klik hier", "lees meer" and "meer info" say nothing. The guideline asks for the destination or subject as the link, the distinguishing words first, a different text for every destination, and the format and size of a file. WCAG 2.4.4 accepts a generic link when the sentence around it gives the context. This guideline is stricter, because that context only helps whoever reads the sentence. The examples in Storybook follow it now.

- **`corner` on `nldd-hero`, the rounded corner of the Rijkshuisstijl shape language.** `<nldd-hero corner>` (or `corner="auto"`) rounds one corner of the image and lets the hero choose one the panel leaves free; `corner="top-left"` and the other three choose it yourself. The panel gets a corner at half the radius, the one pointing into the image, and stands against the edge of the image, so a `main-width` of 33.33% or 50% is that share of the image. The radius follows the ribbon width: 1.5X on small screens, 2X above. It applies with `layout="contained"` and the panel in a corner or along a side; with overlap or a centered panel the hero stays rectangular and says so in development, as it does for a chosen corner that sits under the panel or a corner with `width="full"`. Without `corner` the hero is rectangular, as before.

- **`sm-custom-size`, `md-custom-size` and `lg-custom-size` on `nldd-title`, for a statement larger than size 1.** Size 1 tops out at 52px, which is small for a title that has to make an impression. These take any CSS length per breakpoint, with the weight, typeface and line height of size 1. They never go below size 1 at the same breakpoint: a smaller value shows as size 1 and says so in development, so they are no way around the scale for an ordinary heading. There is no plain `custom-size` on purpose: a breakpoint you leave out keeps the size from `size`, so a title made large for a wide screen does not break a narrow one.

- **`no-results` on `nldd-table`, for a table whose rows are all filtered away.** An empty table and a filtered one said the same thing, because the table had only `empty`. When every body row is `[hidden]`, the table now shows `[slot="no-results"]`: say that nothing matches and how to get rows back, and keep `empty` for a table that has no rows yet. Without `no-results` it falls back to `empty`, the same as `nldd-list`.

### Changed

- **`nldd-modal-dialog` says so in development when it opens with one action.** A dialog with one button offers nothing to choose, which the design guidelines advise against. Tell the user with an `nldd-notification` or an inline message instead, or give the dialog a real choice. It warns once per dialog.

- **The component docs point to the design guidelines where an attribute invites misuse.** `disabled` and `loading` on the buttons, `nldd-dropdown` as a last resort after visible options and a combo box, when an `nldd-modal-dialog` is right, and horizontal scroll in `nldd-collection` as more than a carousel. The examples in Storybook follow the guidelines as well: labels in the imperative, no "Annuleer" next to the primary action, the safe way out first in a destructive dialog, and Dutch text with the fixed example cast. They are built from the system's own components too: `nldd-container` for layout, `nldd-text` for captions with an `nldd-spacer` to the example, and cells inside an `nldd-list`, so the code you copy from Storybook has no inline layout CSS.

- **The icon gallery has its own page, Docs › Iconen.** It was the last story of `nldd-icon`, where nobody looking for an icon name thought to look. The page shows every icon and alias, two across on a phone, with a search field and a filter for the new and updated ones.

- **Inline elements in `nldd-text` look as they do in `nldd-rich-text`.** `<em>` is italic, `<a>` an underlined link, `<code>` sits on a tinted surface in the monospace font and `<mark>` is highlighted, beside the bold `<strong>` it already had. A short text with a code word or a link no longer needs a rich-text block.

- **The form pattern allows a format requirement on an optional field.** An optional field is not `required`, and an empty value passes every requirement, so a phone number you may leave out can still be checked when it is filled in.

- **The title of the wordmark in `nldd-top-navigation-bar` is semi-bold.** It was medium, close enough to the subtitle below it that the two read as one block. One step heavier sets the name apart without competing with the page title.

- **A menu under an `nldd-menu-bar-item` opens against its indicator.** The indicator stops 6px short of the item's bottom edge, and the menu hung off the item, so it opened with a gap below the gray box that marked the open item. It now touches the indicator, which keeps its rounded corners.

### Fixed

- **`nldd-container width="fit-content"` takes the width of its content.** The container measures its own width for its breakpoint padding and gap, and that measuring left a fit-content container 0px wide, so whatever was in it piled up on its neighbours. A fit-content container no longer measures itself; its breakpoints follow the container around it.

## [0.8.99](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.98...v0.8.99) (2026-10-14)

### Highlights

- **`nldd-menu` can be a navigation.** With `variant="navigation"` it is a list of links instead of a menu of actions, so a submenu in the site navigation is read as what it is.
- **Tabs that do not fit go to a menu.** On a narrow screen `nldd-tab-bar` puts the tabs that do not fit behind a "Meer tabs" button instead of cutting off every tab, and the current tab always stays in the bar. In an `nldd-toolbar` the other items make room first.
- **Closing tabs one after another keeps the next close button under the pointer.** The tabs in an `nldd-document-tab-bar` keep their width while you close them, and grow into the space once the pointer leaves the bar.
- **Notifications can be raised from code.** `NLDDNotification.show()` creates, shows and cleans up a notification, which is the way to raise one from a framework.
- **`nldd-visually-hidden` is new**, for text that only a screen reader reads, such as the header of a column of checkboxes.

### Breaking

- **`label` on `nldd-toolbar` is now `accessible-label`.** It was the one place where an accessible name was called `label`; every other component says `accessible-label`, and on `nldd-toolbar-item` `label` is the visible text below the item, which made the two easy to mix up. There is no alias: a `label` left on a toolbar does nothing, so the toolbar loses its name. Rename the attribute on every `nldd-toolbar`. The `label` on `nldd-toolbar-item` stays as it is.

### Added

- **`variant="navigation"` on `nldd-menu`, for a submenu in a site navigation.** A submenu in `nldd-top-navigation-bar` was a menu of actions: `role="menu"` with menu items. For site navigation that is the wrong role, since a screen reader switches to an application mode in a menu where a visitor expects a list of links. With `variant="navigation"` the menu is a list (`role="list"`) and each item a list item around a real link; it looks the same. Tab reaches every link, the arrow keys, Home and End move between them, Escape closes and returns focus to the trigger, and the menu closes when focus leaves it. The `nldd-menu-bar-item` that opens it says `aria-expanded` and no longer `aria-haspopup="menu"`. A submenu and a group inside it follow along. Checkbox and radio items, shortcuts and `filter()` belong to actions and warn in development here. Give every item an `href`, and keep the default variant for menus that do things, such as an account menu or a language switch.

- **`NLDDNotification.show()`, to raise a notification from code.** An `nldd-notification` places itself, which is why it does not matter where you write it. It also means a framework cannot render one: the element is no longer where the framework left it, so a keyed list (`v-for` with a `:key`) fails on its next render and a removed row leaves its notification on screen. `NLDDNotification.show({ text, supportingText, variant, icon, duration, actions })` creates the element, shows it and removes it once it is dismissed. An action is `{ text, onClick }`, at most two, and a click on one takes the notification away as well. It returns a handle with `dismiss()` and `update(options)`. An update changes the message, puts the notification in front and starts its clock over, so a status that changes often stays one notification, and the clock still pauses on hover and focus. The declarative element stays as it is; raise notifications with `show()` from a framework.

- **`nldd-visually-hidden`, text for a screen reader only.** It stays in the accessibility tree and the reading order and takes no room on the page. Use it for a name that is visually redundant, such as the header of a column of checkboxes. The recipe is the one the components already use inside, so a site no longer needs a `.visually-hidden` class of its own. It is not for repairing structure that is missing, nor for a status: a status that matters to a screen reader matters to anyone, so show it.

### Changed

- **Tabs in `nldd-tab-bar` that do not fit go to a menu instead of being cut off.** On a narrow screen every tab was cut off with an ellipsis, and the rest of its text could not be read anywhere, often the very part that told the tabs apart. Tabs that do not fit now go behind a "Meer tabs" button at the end of the bar, in a menu. The current tab always stays in the bar. While tabs are in the menu, the bar fills its container and the tabs in it share the width in proportion to their own; choosing a tab in the bar leaves the rest where it is, and one chosen from the menu swaps places with the last tab in the bar, so the bar does not jump when you switch. In an `nldd-toolbar` the other items go to the toolbar's menu first; when it is the tab bar's turn, it narrows down to the current tab beside its own button, and only then goes into the toolbar's menu as a whole. Tabs are hidden, never moved in the DOM, so a framework that renders them finds them where it put them. Only a tab that does not fit on its own is still cut off. The label of the button can be translated with `components.tab-bar.overflow-action`.

- **`nldd-code-viewer` scrolls across its whole box.** The padding sat on the box and the scrolling on the code inside it, so a long line stopped short of the edge, the scrollbar was inset, and the room for the copy button kept the whole right side free. The scroll area is now the box itself, with the padding inside it: a line scrolls out to the edge, the scrollbar runs from corner to corner, and at the end of a long line the last character stops beside the copy button instead of behind it.

- **Closing tabs in `nldd-document-tab-bar` one after another keeps the next close button under the pointer.** Closing a tab with the pointer used to spread the others over the space at once, so the close button of the next tab moved away from the pointer. The tabs now keep their width until the pointer leaves the bar, and the next close button slides in under the pointer. Then they grow into the space, without motion for anyone who asks for reduced motion. Closing the last tab of the row, with none left in the overflow, lets them grow into the space at once; closing from the keyboard spreads them at once.

### Fixed

- **Text in an `nldd-popover` under a button can be selected.** `nldd-button`, `nldd-icon-button`, `nldd-menu-bar-item` and `nldd-menu-bar` switch text selection off for themselves and everything in them, and a popover in their `popup` slot is in them. The popover now switches it back on, so its text can be selected and copied.
- **A card that is a link or button no longer stays pressed when a touch turns into a scroll.** The pressed shade of `nldd-card` came from `:active`, which can flash or linger while a touch scrolls the page. The card now sets it on a press and clears it on release, or when the browser hands the touch to scrolling, as `nldd-list-item` already did.
- **The ribbon of `nldd-top-navigation-bar` starts at the top of the bar again with `logo-href`.** With a link on the logo the ribbon sat in a span as an inline image, on the text baseline with room below it for descenders, and centering that taller box lifted the ribbon 2 to 4 pixels above the bar. Anything placed above the bar, such as an `nldd-status-bar`, was overlapped by it.
- **The current item in the menu sheet of `nldd-top-navigation-bar` has `aria-current`.** Behind the Menu button on a narrow screen the current item was only painted. The list in that sheet is a navigation list now, named after the global menu bar, so the link of the current item carries `aria-current` with the `current-type` of its menu bar item.

## [0.8.98](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.97...v0.8.98) (2026-10-13)

### Highlights

- **Navigation lists can nest.** A sub-page in an `nldd-list type="navigation"` goes in its parent row's `slot="children"` and is then a list inside a list item, where it used to be an indented row in one flat list.
- **A round of accessibility fixes.** A skip link that could silently do nothing, a tooltip you could not close with Escape while pointing at it, a copy failure that vanished after two seconds, and a scrolling sidebar that Firefox focused without a role or a name.
- **A rule in `nldd-validation-list` no longer rejects an empty optional field.** A `match` or `minlength` under a field that may stay empty used to block every submit that left it empty. See Breaking if a field relies on the old behavior.

### Breaking

- **Rules in `nldd-validation-list` skip an empty value unless the field needs one.** An empty value used to fail `match`, `minlength` and `maxlength` like any other. It now passes them, the way the native `pattern` and `minlength` leave an empty input alone, unless an item has `required` or the control itself is `required`. If you counted on `minlength` to stop an empty field, add `required` to the control or add an item with `required`. For example: `<nldd-validation-item id="password-required" required>Vul een wachtwoord in</nldd-validation-item>` next to the `minlength` item.

### Added

- **Sub-pages in `nldd-list type="navigation"`.** Put the rows of a sub-level in their parent row's `slot="children"`, the slot a tree already uses. The parent renders them as a list inside its list item, so a screen reader hears the level and how many there are; an indent made with a spacer cell alone stayed one flat list. They are always shown and the arrow keys walk them like any other row. Indenting is still yours: add an `nldd-spacer-cell` per level.

- **`max-height` on `nldd-code-viewer`.** A CSS length that caps the block, for a long file in a frame of its own: the viewer grows up to it and scrolls vertically beyond it. There was no supported way to do this, short of a stylesheet in the shadow root.

### Changed

- **An `nldd-menu-bar-item` that shows only its icon has a tooltip.** With `icon-only`, or with `content-priority="icon"` in a compact bar, the text was gone for anyone not using a screen reader. A bar is compact at 200% zoom on a desktop too. The text now shows on hover and focus.
- **Escape closes an `nldd-tooltip` and nothing else.** While a tooltip is showing, by hover or by focus, the first Escape closes the tooltip only. A dialog, sheet or menu around it stays open and closes on the next press, where one press used to close both. The tooltip takes the key in the capture phase on `document` and stops it there, so a handler of your own for Escape, in a search field or a combobox for instance, does not hear that first press either.
- **A link stays a link in the overflow menu of `nldd-menu-bar`.** An item with `href` used to become a button in the "Meer opties" menu. It is an `<a>` now, so it opens in a new tab like the item in the bar, and a click handler on the original item still runs and can cancel the navigation.
- **A failed copy in `nldd-code-viewer` stays on screen.** "Kopiëren mislukt" disappeared after two seconds like the success message. It now stays until you leave the button, press Escape or try again. The button takes focus on click, so leaving it works in Safari too.

### Fixed

- **`nldd-skip-link` reaches its target, and Tab continues from there.** Three things could leave it doing nothing. Without `href` it moved focus to the next sibling whatever that was, so a `<noscript>`, a `<script>` or a hidden element right after it left the button dead; it now passes those over, and warns in development when nothing follows at all. In Safari the next Tab then left the page when the target was an `nldd-*` component, because WebKit skips everything inside a shadow host with `tabindex="-1"`. And with an `href`, Safari kept focus on the link. The skip link now moves focus itself in both forms, so the target needs no `tabindex` of its own.
- **Escape closes an `nldd-tooltip` that was opened by pointing at it.** Escape only worked while focus was inside the tooltip's trigger, so with the pointer on a button and focus elsewhere it stayed open (WCAG 1.4.13).
- **The current page has `aria-current` in the overflow menu of `nldd-menu-bar`.** The item was marked visually, but a screen reader heard nothing.
- **An `nldd-code-viewer` that scrolls vertically is reachable by keyboard.** The scroller only became a tab stop with a role and a name when a line was too wide, never when the block was too tall, and never with `wrap`. It now measures both directions.
- **The scrolling sidebar of `nldd-sidebar-section` has a role and a name in Firefox.** Firefox puts a tab stop on anything that scrolls, and that was an unnamed `div` inside the landmark. The `aside` itself scrolls now.

## [0.8.97](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.96...v0.8.97) (2026-10-13)

### Highlights

- **Four page patterns for a website.** Home, topic page, navigation page and content page now sit together under "Patronen/Pagina's", each with a running example and a test. The home is the starting point of a site and is itself the menu, a topic page is the home for a topic lower in the site, a navigation page helps visitors find the pages below it, and a content page holds the details at the lowest level. A page structure pattern describes the frame all four share, with its header and footer.
- **The text panel of `nldd-hero` overlaps the image.** By default the text panel now falls over the bottom of the image and runs on below it, as far as its content needs. The image keeps a fixed height and sets the mood, the panel carries the page, and a long text no longer has to fit inside the photo.
- **`nldd-app-view` is now `nldd-shell`.** It is the outer layer of a website as much as of an application, and the old name suggested only the second. Every page needs the rename, since there is no alias; see Breaking.
- **Icons are getting a typeface of their own.** We are drawing a typeface for the letters and digits inside icons: a simpler, more geometric version of RijksSans. The twelve icons that hold a letter or a digit are the first in it: `heading-1` through `heading-6`, `numbered-list`, `square-1`, `bold`, `strikethrough`, `underlined` and `text-format-size`.

### Breaking

- **`main-width` on `nldd-hero` follows the content.** `1/2`, `2/3` and `3/4` are gone: half the width was too narrow for text on md, and three quarters too wide to read on a large screen. The panel is now as wide as its content needs, between 480px and 640px and never wider than the image allows (`main-width="auto"`, the default). `full` stays, and any CSS width (`560px`, `60%`) sets it exactly, still never wider than the image allows. A fraction is not a CSS width, so it falls back to `auto` and says so in development.
- **A hero with an image overlaps by default.** `nldd-hero` used to keep its text panel on the image; it now lets it fall over the bottom edge and run on below, and takes only the horizontal side of `main-position`. A hero whose panel stands at the top or along a side (`top-left`, `left` and so on), or whose panel is too short to reach below the image, needs `layout="contained"` to stay as it was. A hero without an image does not change.
- **`nldd-app-view` is now `nldd-shell`.** It is the outer layer of everything, a website as much as an application, and "app view" suggested it was only for the second. Rename the tag in every page, the import (`@nldd/design-system/app-view` becomes `/shell`) and the class (`NLDDAppView` becomes `NLDDShell`). There is no alias: an `nldd-app-view` left behind is an unknown element, so the page loses its background and its scroll mode, and the document font, which the stylesheet sets once a shell is on the page. A CSS selector on `nldd-app-view` needs the new name too.
- **`data-width` in `nldd-rich-text` is now `data-rich-text-width`.** The attribute that moves one child to another width zone (`main`, `wide` or `full`) said neither what it belonged to nor that it only works inside a rich text, and it read like the `width` of a page section, which is something else. There is no alias: a `data-width` left behind does nothing, and the child falls back to the zone of its kind.
- **`is-last` is gone from page sections.** `nldd-page` marks the section that takes the leftover height with `data-growing` instead of the `is-last` class, since a framework's class binding rewrites `class` and could wipe it. If you styled `.is-last` yourself, use `[data-growing]`.

### Added

- **`layout` on `nldd-hero`**, with `overlap` (the default) and `contained`. In `overlap` the text panel falls over the bottom of the image by `overlap-size` (any CSS length, 160px by default) and runs on below it as far as its content needs. The image keeps a fixed height (320px on md, 400px on lg, or your own `media-height` or `media-aspect-ratio`), so it stays the same whatever the content, and the overlap stays the same whatever the image. A panel shorter than `overlap-size` ends inside the image; that is up to you, and it says so in development. `contained` keeps the panel on the image, in any of the eight positions.
- **An `icon` slot on `nldd-menu-bar-item`**, for something other than an icon in that place: an `nldd-avatar` for the person who is signed in, for instance. It gets the size of an icon and follows `content-priority` and `icon-only` as the icon does, so with `content-priority="icon"` only the avatar is left on a narrow screen and the text becomes the accessible name.
- **`media-height` on `nldd-hero`**, a fixed height for the image in any CSS length, next to `media-aspect-ratio`. It wins over the ratio.
- **`vertical-alignment` on `nldd-one-half-one-half-section`, `nldd-two-thirds-one-third-section` and `nldd-one-third-two-thirds-section`**: `top` (the default), `center` or `bottom` places the shorter column next to the longer one, such as text beside a taller image. It only applies while the columns stand side by side; stacked, they follow each other.
- **`grow` on every page section**, to choose which section takes the height a page has left. Until now that was always the last section, so the footer sat at the bottom of a short page; with `grow` you can let a hero or a middle section fill instead. Without `grow` nothing changes. `nldd-page` marks the growing section with `data-growing`, a state it derives and never writes back into `grow`.
- **A page structure pattern** (`page-structure.md` in `nldd-design-build`), for the frame every page of a website shares: the `nldd-shell` around everything, one section per block of content, a surface made with `background`, and one `h1`. Its header is the bar on top: search and a language menu in the utility slot of the top bar, a back button to the page above on every page but the home, and a skip link around it. Where a site has a personal part, a third item signs you in, and becomes a menu with your name, your profile and a way to sign out once you have. A status bar, when there is something every visitor has to know, goes above the bar. Its footer has the breadcrumbs in a row of their own, a main part each website fills in itself, and a legal bar that links straight to Contact, Toegankelijkheid, Privacy and Over deze website: grouping the privacy statement under an "about" page alone is not enough, since the European data protection guidelines ask for a direct link on every page.
- **Topic page and navigation page patterns** (`topic-page.md`, `navigation-page.md` in `nldd-design-build`). A topic page opens with a hero holding a short explanation and its one main task, then has text beside an image, link cards to pages wherever they already live, a list of the pages below the topic, and related topics as link cards in a tinted section at the bottom. The home page shows the same kinds of sections: an image beside text in an `nldd-one-half-one-half-section`, cards with an intro, and a list of topics beside its title and a short text, laid out like the navigation page. A navigation page shows its choice as a navigation list next to the title and a short intro, in an `nldd-one-third-two-thirds-section`, or as a full-width collection of link cards below them; the pattern shows both.
- **`nldd-list-item` and `nldd-list-item-segment` have `current-type`**, the `aria-current` value a `current` row or segment puts on its link. It was always `page`, which is wrong for a table of contents: every row there points at a section of the page you are already on. Set `current-type="location"` there. Same attribute and values as on `nldd-menu-bar-item`.

### Changed

- **`nldd-hero` no longer uses `height`.** On the other page sections `height` is a minimum height for the whole section; on a hero it stretched the text panel once that sat below the image. The height of a hero comes from its image: `media-aspect-ratio`, or the new `media-height`. A hero given `height` ignores it and says so in development.
- **The text panel of `nldd-hero` always stands on the image.** The image in a hero sets the mood and is never the main content, so the panel no longer sits against its edges or beside it. On md and lg it keeps a section gap (24 or 32px) from the edges, so it reads as a panel on the image rather than a frame cut out of it. `main-width="full"` used to put the image in a strip of its own above or below the panel; it is now a strip across the image, the same gap from the sides. On mobile the image comes first, also for a top position, and the panel follows below it, indented by 16px and overlapping the image by 48px. `main-position` gains `bottom-center` and `top-center`.
- **Page sections, `nldd-container`, `nldd-sheet` and `nldd-image` no longer write their defaults into the DOM.** Every section carried `width=""` and `background="inherit"`, the hero `media-aspect-ratio=""` and an image without a source `src=""`, whether or not anyone set them. They now only appear when they differ from the default, as the other attributes in the system already did. If you selected on one of those empty or default attributes, select on the value you set instead.
- **The overline and supporting text in `nldd-text-cell` and `nldd-title-cell` wrap with `text-wrap: pretty`**, like the main text of a text cell already did, so a description over two lines no longer ends on a single word.
- **A component in `nldd-rich-text` stays within the line of text.** Every `nldd-*` component used to get the full width, so an `nldd-box` or `nldd-card` with a sentence in it grew past the text around it. A component now reads at the `main` size, like the text, unless it needs the room: `nldd-collection` and `nldd-container` keep the full width. `nldd-image`, `nldd-table` and `nldd-step-bar` get the `wide` accent, like other media and a plain `table`; an `nldd-table` and an `nldd-step-bar` used to get the full width. Code reads at `main` too: a `pre` and an `nldd-code-viewer` used to span the full width, however short their lines, and now fill the line of text and scroll inside their block when a line is longer. Other elements that are not text, such as `details` or `form`, read at `main` too. Set `data-rich-text-width="wide"` or `"full"` on a child to give it more.
- **Headings in `nldd-rich-text` keep their size on every width.** They used to grow with the screen, which made an `h2` on a wide screen more than twice the size of the text around it (41px next to 18px), so an article broke into blocks at every heading. They now keep the size they have on a phone everywhere (an `h2` is 29px). Page and section titles in `nldd-title` still grow, so the step from a page title to the headings in the text is clearer than before.
- **Every page section grows.** Only the hero, the sidebar section and the simple section used to take the leftover height as the last section; a page that ended on one of the other four left the footer floating up. Now all seven do. Outside an `nldd-page`, a section no longer grows just for being the last child; give it `grow`.
- **`nldd-hero` sits closer to the top bar.** Its top padding is now half that of the other page sections (8, 16 or 24px instead of 16, 32 or 48px). The full distance is meant to separate two sections, and right under the top bar, where a hero almost always sits, it read as a gap. The bottom keeps the full distance. Set `padding-top` to place a hero elsewhere.
- **`nldd-image` shows where an image belongs.** Without an image (no `src`, `srcset`, `lqip` or slotted media) it used to leave an empty gap, or nothing at all without `aspect-ratio`. It now shows a neutral area with an image icon, in the box, shape and caption a real image would get, and 16/9 when there is no `aspect-ratio`, or the box its parent gives it, such as the media area of a hero. A prototype or a pattern gets the right composition before there are photos, and an image someone forgot stands out instead of leaving a silent hole. While the built-in image loads without an `lqip`, the same area shows without the icon, and it goes once the image is in. The `lqip` gradient is now called a loading preview in the docs, to keep it apart from this.
- **Twelve icons with letters or digits are redrawn**, in the typeface we are drawing for icons. `heading-1` through `heading-6` have a new H and new digits, `numbered-list` and `square-1` have new digits to match, and `bold`, `strikethrough`, `underlined` and `text-format-size` are drawn again. The names stay the same.
- **The `profile` icon is a contact card.** `profile` and `account` both pointed at the person in a circle, while an account and a profile are two things that often stand one above the other in the same menu. `profile` now gives the contact card (`person-text-rectangle`); `account` keeps the person in a circle. If you used `icon="profile"` for the account itself, use `account`.
- **`nldd-status-bar` says where it belongs.** The bar is the first thing on the screen, above `nldd-top-navigation-bar` or `nldd-top-title-bar` and across the whole app. Its docs say so now, and below a top bar it warns in development. A top bar in a sheet or dialog does not count.
- **The sidebar of `nldd-sidebar-section` no longer draws the eye.** Beside the main content it was a tinted box, which pulled attention away from the text it sits next to. It now takes the surface of the section around it, base on a plain page and tinted on a tinted section, and is edged by a divider line, as the panes of a split view are. It still reads as a block, which it needs to be because it can scroll, and a `current` row in a list inside it now stands out against it. The sheet on narrow screens is unchanged.
- **The content page pattern is now a home page, and the content page is a new one.** What used to be `content-page.md`, with a hero, cards and a call to action, is `home-page.md`. Its hero now holds the main goal as a button, and each card has a button that leads on. `content-page.md` now describes a page that explains one thing: the title as the heading, a table of contents in the sidebar of an `nldd-sidebar-section` that becomes a button under the title on narrow screens and marks the section you are reading, or, for a short page with fewer than three headings, no table of contents and the action beside the text, or no action at all, the text in a rich text with the action below it, and the breadcrumbs in the footer. The frame every page shares, with its header and footer, has its own pattern.

### Fixed

- **An `nldd-image` in the media slot of `nldd-hero` fills the image area.** It took the height of the photo instead, so a portrait photo showed only its top, and a lazy image that had not loaded yet had no height at all, never came into view and never loaded. The hero now tells the image to fill its area, and the photo is cropped from the center.
- **The package no longer ships our sample images.** The build copied the folder with the photos the Storybook stories use into `dist`, twice, along with a page of color palettes. Over 1 MB that no consumer uses is gone from the package.
- **A page scrolls when its shell is defined after it.** A page or split view that connected before `nldd-shell` was defined started out on its own, and nothing made it register once the shell was: in Chrome and Firefox the document did not scroll, in Safari a sidebar did not stick, until you resized the window. That happens whenever a section is imported before the shell, since `nldd-sidebar-section` defines `nldd-page`, and an app cannot control that order with code splitting and lazy routes. A page, a split view or a pane now waits for the shell, sheet or modal dialog above it to be defined and registers then.
- **A long word in a heading in `nldd-rich-text` no longer runs out of the column.** The safety net that breaks a word wider than the column was only on paragraphs and list items; headings have it too now. A heading still never gets a hyphen.
- **A chevron at the end of a row no longer touches the text.** The application and edit-in-a-sheet patterns put the chevron straight after the text cell; there is now an `nldd-spacer-cell` between them, as in the other patterns.
- **Link cards in the patterns have a name.** The page patterns said a card with `href` takes its accessible name from its content. It does not: the link lies over the card as an empty anchor, so it needs `accessible-label`. Every link card in the patterns now has one, set to the card's title.

## [0.8.96](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.95...v0.8.96) (2026-10-07)

### Highlights

- **Twelve new icons.** Seven file icons for a document's format: `file-pdf`, `file-markdown`, and `file-odt`, `file-ods`, `file-odp`, `file-odg` and `file-odf` for the OpenDocument formats, each also answering to `{format}-document`, such as `pdf-document`. And `microscope`, `share-network`, `power-plug-socket` (also `plug-connected`) for a plug in its socket, and `subscript` and `superscript` for text formatting.

- **`nldd-step-bar` and `nldd-step-cell`.** The step indicator and the timeline track cell are renamed after what they draw: steps, across and under each other. See Breaking.

- **The `--components-*` layer is gone.** A component's values now sit as local variables in its own stylesheet, and what several components share became a semantics token. Restyling one component through a public token was a quiet way to make it differ from the rest. If you want a component to change, ask in an issue. See Breaking.

### Breaking

- **`nldd-step-indicator` is now `nldd-step-bar`, and `nldd-timeline-track-cell` is now `nldd-step-cell`.** They are one family, the steps of a process across and under each other, as `nldd-progress-bar` and `nldd-progress-circle` are one family for how much is done. "Timeline" said less than the cell does: most of all it draws steps. Rename the tags, and the classes and imports if you use them:

  | Was | Now |
  |---|---|
  | `nldd-step-indicator`, `NLDDStepIndicator` | `nldd-step-bar`, `NLDDStepBar` |
  | `nldd-step-indicator-item`, `NLDDStepIndicatorItem` | `nldd-step-bar-item`, `NLDDStepBarItem` |
  | `nldd-timeline-track-cell`, `NLDDTimelineTrackCell` | `nldd-step-cell`, `NLDDStepCell` |
  | `@nldd/design-system/step-indicator` | `@nldd/design-system/step-bar` |
  | `@nldd/design-system/timeline-track-cell` | `@nldd/design-system/step-cell` |
  | translation keys `components.step-indicator.*` | `components.step-bar.*` |

  The attributes stay the same. An old tag is an unknown element now and renders nothing, without a warning, so search your markup.

- **The `--components-*` custom properties no longer exist.** If you set or read one, nothing happens now, without a warning. Most were never meant to be touched. The ones that more components share moved to semantics:

  | Was | Now |
  |---|---|
  | `--components-code-viewer-token-*-color` | `--semantics-code-syntax-*-color` |
  | `--components-list-item-is-*`, `--components-list-item-indicator-*` | `--semantics-list-items-is-*`, `--semantics-list-items-indicator-*` |
  | `--components-menu-bar-item-inline-padding` | `--semantics-menu-bar-items-inline-padding` |
  | `--components-menu-box-shadow` | `--semantics-overlays-box-shadow` |
  | `--components-menu-item-is-highlighted-background-color` / `-content-color` | `--semantics-controls-is-highlighted-indicator-color` / `-contrast-color` |

  Search your own CSS for `--components-` to find what this affects.

### Added

- **File icons** `file-pdf`, `file-markdown`, `file-odt`, `file-ods`, `file-odp`, `file-odg` and `file-odf`, with the aliases `pdf-document`, `markdown-document`, `odt-document`, `ods-document`, `odp-document`, `odg-document` and `odf-document`.

- **Icons** `microscope`, `share-network`, `power-plug-socket` (with the alias `plug-connected`), `subscript` and `superscript`.

- **`--semantics-brand-ribbon-color`**, next to the ribbon widths: the color of the Rijksoverheid ribbon, which `nldd-top-navigation-bar` and `nldd-page-footer` both draw. It does not follow a theme's accent color, since the ribbon does not either.

### Changed

- **Every local variable in a component carries the component's name**, such as `--_button-background-color` instead of `--_background-color`. A custom property inherits through shadow boundaries, and a generic name on one component reached the elements of another slotted inside it. Locals were never meant to be set from outside; if you did set one, it now has a different name.

### Fixed

- **A transparent `nldd-toggle-button` with `variant="text"` fills when it is on, also with a `selected-icon`.** A transparent toggle with a selected icon stays without a fill and lets the change of icon show that it is on. With `variant="text"` the icon does not render, so nothing changed at all when you switched it on.

- **`nldd-toolbar` no longer leaves an item in the overflow menu that fits.** When the toolbar measured while the web font was still loading, an item could take its width from the fallback font, go into the menu, and stay there once the font arrived: a hidden item has no width to watch. The toolbar now measures again when the fonts have loaded. In the toolbar-with-actions pattern at 375px the tab bar went into the menu in 7 of 10 page loads.

## [0.8.95](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.94...v0.8.95) (2026-10-06)

### Highlights

- **The plugin is now `nldd-design-system`, and it moved to the NLDD marketplace.** Install it from [`NederlandseDigitaleDienst/ai-plugins`](https://github.com/NederlandseDigitaleDienst/ai-plugins) as `nldd-design-system@nldd`. That marketplace is tool-independent, and the plugin now ships a Cursor manifest next to the Claude Code one. An existing `nldd@nldd-plugins` install keeps working and keeps updating until 1 March 2027, when the marketplace in this repository goes away. The README has the four commands to move over.

- **The current step in `nldd-step-indicator` is marked on the step itself**, with `status="current"` on the `nldd-step-indicator-item`, instead of a number on the parent. Move the attribute when you upgrade. See Breaking.

- **A title in `nldd-toolbar` keeps its width.** Buttons move into the overflow menu first, and the title only truncates once none is left.

### Breaking

- **The current step in `nldd-step-indicator` is `status="current"` on the step.** It was a number on the parent (`current="2"`), which pointed at the wrong step as soon as an app left one out. Now it is the same `status` a step already had, with the same three values as `nldd-timeline-track-cell`: `current` marks where you are and the parent derives the rest from it, while `past` and `future` stay an exception for one step. With no step marked, step 1 is current, and with more than one the last wins. Move the attribute: `<nldd-step-indicator current="2">` becomes `status="current"` on the second item. A leftover `current` on the parent no longer does anything, and a dev build says so in the console, also when a framework sets it later.

- **The long form of a skill name is `/nldd-design-system:nldd-design`**, no longer `/nldd:nldd-design`, because the prefix follows the plugin name. This holds for existing installs too, from their next update. A permission rule such as `Skill(nldd:nldd-design-build)` or a hook that matches on the long form stops matching, without an error. The short form (`/nldd-design`) is unchanged, and so is the skill an assistant picks by itself. The README has a search that finds the places to change.

### Added

- **`nldd-design-migrate` covers sites built by a static site generator** (MkDocs, Hugo, Eleventy). Leave the authors' Markdown alone and convert the rendered HTML in a build hook, take the bundle from the registry without a bundler and pin it with its integrity hash, and decide up front what is left without JavaScript and what loading the whole bundle on every page costs. The behavior check now also strips the base path a site runs under, because a pull request preview runs under a different one than production.

### Changed

- **A title in `nldd-toolbar` keeps its own width while items can still move into the overflow menu.** It used to shrink first: next to a few buttons a title like "Aanvraag A-1042" came down to "Aanvraag A-…", or to nothing at all, while every button stayed. Now the items go first, in `priority` order, and the title only truncates once none is left to move. `min-width` on `nldd-toolbar-title` defaults to the width of its text, up to `max-width`. Set `min-width="0"` for the old behavior.

- **Only the ribbon and the wordmark text in `nldd-top-navigation-bar` take a click.** The logo link spans the whole width beside the ribbon, which keeps the ribbon centered, and all of that space used to be clickable. It is still one link with one tab stop, named by the wordmark.

- **`nldd-blockquote` wraps with `text-wrap: pretty`**, the quote as well as the attribution, so neither ends on a single word on its last line.

### Fixed

- **Running text no longer grows when a phone turns to landscape.** iOS Safari enlarged the paragraphs in `nldd-rich-text` while the titles kept their size. `@nldd/design-system/styles` now sets `text-size-adjust: 100%` on `html`, in the reset layer, instead of on `nldd-rich-text`. If you load only the tokens, set it on your own root.

- **The stretching ribbon in `nldd-top-navigation-bar` is limited to Safari, and to every browser on iOS.** Chrome does not draw anything above the top of the page, so on a pull it showed only the piece that holds still at the top, and a hard pull opened a gap between that piece and the logo. Chrome and the other non-WebKit browsers now show the plain gap above the ribbon again, as they did before 0.8.94.

## [0.8.94](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.93...v0.8.94) (2026-10-05)

### Highlights

- **The package speaks more languages.** One call, `setTranslations(enUS)` at startup, turns every component English, including the ones another component builds out of your reach, such as the activity indicator in a loading button and the calendar in a date field. US English ships complete, with concept sets in Frisian and in Papiamento as written on Curaçao and Bonaire and on Aruba. Docs/Vertalingen in Storybook explains the layers.

- **`nldd-text-editor` checks the spelling and handles typeaheads better.** It checks the running text and leaves code, addresses and mentions alone. A typeahead query takes accents and a `+`, a list can decide what may follow its trigger, and an empty list says why instead of closing without a word.

- **`nldd-toggle-button` can be quiet.** It takes four appearances from `nldd-button`, the two transparent ones included, and with `selected-icon` a transparent toggle stays without a fill when on: a "Volgen" toggle goes from `plus` to `check-mark` and keeps its label.

- **The ribbon in `nldd-top-navigation-bar` stretches when the page is pulled down**, instead of opening a white gap above it.

- **Menus line up, and use fewer icons.** One checkbox or radio item gives the whole `nldd-menu` its check-mark column, so the text of every group starts at one line. A new design guideline says when an icon in a menu adds something, and when it is only filler.

- **Button bars and split buttons work on a colored surface.** `nldd-button-bar` and `nldd-split-button` take `inherit-tinted` and `inherit-filled`, like the buttons inside, instead of a gray block. The inherit buttons now keep one color through hover, press and expanded, so their label keeps the contrast the surface gives it.

- **Attributes say what they do.** `variant` is `appearance` on nine components where it was a designed style, `level` on `nldd-timeline-track-cell`, and `mode` is `variant` on `nldd-progress-bar` and `nldd-progress-circle`. The values stay the same; search your markup, since a leftover attribute is ignored without a warning. See Breaking.

### Breaking

- **`variant` is now `appearance` on `nldd-button`, `nldd-button-bar`, `nldd-icon-button`, `nldd-split-button`, `nldd-keyboard-shortcut`, `nldd-code-viewer`, `nldd-code-editor`, `nldd-text-editor` and `nldd-list`.** The values stay the same, so `variant="primary"` becomes `appearance="primary"`, and the property is `appearance` too. `variant` meant two different things across the system: how something is drawn, and what kind of thing it is. On these nine it was always the first, a designed style with its color included, so it now has a name of its own. `variant` stays on the components where it says what kind of thing it is and sets the icon and role with it, such as `nldd-banner`, `nldd-notification`, `nldd-status-bar` and `nldd-inline-dialog`. A `variant` left on one of the nine is ignored without a warning and the component falls back to its default style, so search your markup for it. The exported types follow: `CodeViewerVariant`, `CodeEditorVariant`, `TextEditorVariant`, `ListVariant` and the `Variant` of `nldd-icon-button` are now `CodeViewerAppearance`, `CodeEditorAppearance`, `TextEditorAppearance`, `ListAppearance` and `Appearance`.

- **`variant` on `nldd-timeline-track-cell` is now `level`.** `major`, `minor` and `none` say how far down the hierarchy a row sits: `minor` is a row that belongs under the one above it. The values stay the same, so `variant="minor"` becomes `level="minor"`.

- **`mode` on `nldd-progress-bar` and `nldd-progress-circle` is now `variant`.** `progress` and `distribution` are two kinds of indicator, progress toward a goal and the parts of a whole, and the screen reader hears something different for each, which is what `variant` stands for in this system. The values stay the same, so `mode="distribution"` becomes `variant="distribution"`. The types `ProgressBarMode` and `ProgressCircleMode` are now `ProgressBarVariant` and `ProgressCircleVariant`.

### Added

- **Storybook opens on an introduction.** Docs/Introductie says what the system is, how to install it and load the styles, where the components, patterns and design guidelines are, and how to add the Claude Code plugin. It used to open on Button, the first story in alphabetical order. Docs now sits at the top of the sidebar, with the introduction and the design guidelines first.

- **`setTranslations()` sets the texts for the whole package.** Import it from `@nldd/design-system/translations` and call it once at startup. A component now looks a text up in four layers: an attribute on the element, its `translations` property, the package-wide layer, and the Dutch default. Calling it again re-renders the components on the page, so a language switch at runtime works too. In development it warns about a key no component knows, which is what an override does after a key is renamed.

- **A complete US English set, `@nldd/design-system/translations/en-US`, and the Dutch defaults as a template, `@nldd/design-system/translations/nl`.** Spread the English set and add your own keys behind it to change a few texts: `setTranslations({ ...enUS, 'components.activity-indicator.loading-label': 'Please wait' })`.

- **Concept translations in Frisian (`translations/fy`) and Papiamento as written on Curaçao and Bonaire (`translations/pap-CW`) and on Aruba (`translations/pap-AW`).** Every text is translated, also where the wording is a guess, since correcting a text is easier than writing one. No native speaker has checked them yet: report a better wording as an issue and they improve with each release.

- **`no-filter` on `nldd-combo-box` and `nldd-token-field`** leaves the options as they are while typing, for a list your server already filtered per keystroke. Without it the field hides every option that does not contain the typed text, which also hides a server match on, say, an e-mail address. The part of an option that matches the typed text is still marked.

- **A typeahead in `nldd-text-editor` says why its list is empty.** It closed without a word, so whoever typed `@` could not tell "nobody matches" from "mentions do not work here". Where the list would be it now says "Typ om te zoeken" for an empty query and "Niets gevonden" for one without matches, both translatable. `emptyText` on a list, and `mentionEmptyText` for the built-in `@`, are called with the query and can say more, such as "Kies eerst een kanaal bij Aan"; return null to close without a word, as before. The message is a status a screen reader announces, not an option you can select.

- **A typeahead list in `nldd-text-editor` decides what may follow its trigger.** `query` on a list, and `mentionQuery` for the built-in `@`, take a regular expression for the text after the trigger. A list of people can allow one space, so `@sam jansen` finds the right Sam. Lists on one trigger share the query of the first that sets one.

- **`inherit-tinted` and `inherit-filled` on `nldd-button-bar` and `nldd-split-button`**, for a group of buttons on a colored surface. The buttons inside already had them, but the bar kept its gray surface behind them. Like a loose button, the group now takes its colors from the text color around it, and `inherit-tinted` draws its see-through surface once for the whole group, so the tint does not stack.

- **A design guideline on icons in menus.** Icons are often used as filler, but are usually not needed and then do not help: add one only where it recognizably belongs to the item and helps people find or understand it, use the same icon for the same action everywhere, and leave it out when no icon makes the action clear at a glance. See Docs/Ontwerprichtlijnen under "Visueel en layout".

- **`appearance` on `nldd-toggle-button` and `nldd-toggle-button-group`: `neutral-tinted` (the default), `neutral-base`, `neutral-transparent` and `accent-transparent`.** A toggle among transparent buttons, such as in a row of light actions under a message, stood out as a gray block. The transparent appearances have no surface at rest; when on, the toggle fills, so the state does not rest on a color alone. `neutral-base` is for a tinted surface. `nldd-toggle-button-group` forwards `appearance` to its buttons, as it does `size`. New tokens: `--semantics-buttons-neutral-transparent-is-selected-*` and `--semantics-buttons-accent-transparent-is-selected-*`.

- **`selected-icon` on `nldd-toggle-button`** shows another icon while the toggle is on, such as `plus` to `check-mark` on a "Volgen" toggle whose label stays the same. On the transparent appearances it replaces the fill: the toggle stays quiet when on, and the change of shape says it is on. On a surface, the surface fills as before.

- **`appearance="neutral-base"` on `nldd-segmented-control`**, for a segmented control on a tinted surface, as `nldd-button-bar` has it. The selected segment keeps its fill. For a quiet row without a track, use `nldd-toggle-button-group` with `type="radio"` and a transparent appearance.

- **The font files are exported as `@nldd/design-system/fonts/*`.** A site that serves the fonts itself without a bundler, such as a static site that only publishes its own folder, had to copy the woff2 files from `node_modules` into its own repository. A build step can now take them from the package, with `import.meta.resolve('@nldd/design-system/fonts/RijksSansWeb-Regular.woff2')`, so the copies and their separate license notes can go. The terms in `NOTICES.md` do not change: the path is only reachable.

- **A card that is one link or button reacts to hover and press.** With `href` or `button`, `nldd-card` steps its surface and its border one shade up on hover and one more while pressed, on `base` and `tinted` alike, as a `neutral-base` button does. A button lifted above the card in its footer does not set it off.

- **`loading-text` on `nldd-button` and `nldd-icon-button`** says what the screen reader announces while `loading` is on, for a button that does more than load: "Aan het bewaren". Without it the indicator says its translated "Laden".

- **The ribbon in `nldd-top-navigation-bar` stretches when the page is pulled down.** Pulling a page past its top used to open a white gap above the ribbon; the ribbon now carries on into it and only grows longer. A bar above the navigation bar, such as `nldd-status-bar`, stays clear: the ribbon starts at the top of the page, not right above the logo. It works in browsers that support scroll-driven animations; elsewhere the gap stays as it was.

### Changed

- **`nldd-text-editor` checks the spelling, like the other text fields, and `no-spellcheck` turns it off.** It never did: CodeMirror switches spellchecking off. Now it is on for the running text and off for what the editor knows is not: inline code and code blocks, the address of a link and a bare URL (the link text is checked), and mentions. Autocorrect and autocapitalize follow the user's own settings, as in the other fields, also with `no-spellcheck`. Deleting a character or a selected word keeps the underlines on the rest of the line, as it does in a plain text field. Two limits come from the browser: text that was already there is checked once you edit near it, not when the editor opens, and markup that changes how a line is built, such as starting a list item, hides the underlines on that line until you type on. An editor that should not be checked takes `no-spellcheck`.

- **The `inherit-tinted` and `inherit-filled` buttons keep one color through hover, press and expanded.** The label on these buttons has only the contrast the colored surface around it gives, and every state color moved the background toward the label: on a surface that just met 4.5:1, a hovered or pressed button fell below it. In a button bar the states did not show at all, since the bar's own surface lay underneath. This applies to `nldd-button`, `nldd-icon-button`, `nldd-button-bar` and `nldd-split-button`; the focus ring stays. The forty `--semantics-buttons-inherit-*-is-*` tokens for those states are gone, as nothing uses them any more.

- **One checkbox or radio item in an `nldd-menu` gives every item in that menu the check-mark column.** Only the checkable items had it, so a group of plain actions below a group of options started its text further left, and the menu could no longer be scanned from top to bottom. The text of the whole menu now starts at one line, as in a native menu. A plain item keeps the column empty and is announced as before. An icon gets no column of its own: it starts where the text of an item without an icon starts. A submenu decides for its own items.

- **`nldd-button-bar` warns in development about an `nldd-toggle-button` inside it.** The bar is one surface for actions, and it showed a toggle button half: its own size and border, a selected fill under the bar's ring. Use `nldd-toggle-button-group` for a row of toggles, or `nldd-segmented-control` for one choice out of a few options.

- **`NOTICES.md` covers the logo and the house style of the Rijksoverheid as well, not only the fonts.** The logo in `nldd-top-navigation-bar`, the favicon and the touch icon, the ribbon and the house style colors fall outside the EUPL: the Staat der Nederlanden reserved copyright on them, and they are for the Rijksoverheid and parties working on its behalf only. The coat of arms may only be used together with the ribbon. The README and the `nldd-design-build` skill point to it.

- **Running text wraps with `text-wrap: pretty`, headings in `nldd-rich-text` with `balance`.** `nldd-text`, and the paragraphs, list items, definitions and quotes in `nldd-rich-text`, no longer end on a single word on their last line, as the cells and the status components already did. Headings in `nldd-rich-text` had `pretty` and now break into lines of even length, the way `nldd-title` does. Browsers without support, Firefox for now, break lines as before.

- **`nldd-dropdown` fades a long option out instead of ending it with an ellipsis.** The field now shows its choice through the native `<select>`, and WebKit neither keeps that text out of the end padding nor draws an ellipsis there, so every browser fades the text before the icons. Two side effects: desktop Safari draws the options in its popup at the field's text size, 18px at `md` instead of 16px, and an `xs` dropdown shows 16px text on touch devices, because iOS zooms in on a smaller select when you tap it.

### Fixed

- **A typeahead query in `nldd-text-editor` takes accents and a `+`.** `@józef` stopped at the `ó` and `:+1:` at the `+`, so the source never saw the rest. What may follow a trigger is now letters in any script and with any accent, digits, `_`, `.`, `+` and `-`, for every list. A space still ends the query, as it ends a mention in most systems.

- **`nldd-combo-box` with `allow-custom` keeps a value chosen from the menu.** Leaving the field, or pressing Enter, committed the shown text as the value whenever it differed from the value. That is the normal state after every choice ("Nederland" for `nl`), so in a form the label went to the server instead of the value, usually on the click on the submit button. Only text the user typed is committed now, and typing an option's label in full picks that option. `nldd-token-field` did the same with a typed label: "België" became a token with the value "België" instead of `be`, on Enter, on a comma or when leaving the field. It now adds the option.

- **`nldd-combo-box` and `nldd-token-field` open when the options arrive after the keystroke.** A field that queries its server per keystroke slots the matches in a moment later. With `allow-custom`, and on the token field always, the keystroke found nothing to show and kept the menu shut, and nothing looked again when the options came in, so the list only appeared on the next letter. The options that arrive now open it, as long as the user is still in the field and did not press Escape. A menu whose options all go away closes again.

- **A component that another component builds can be translated.** The activity indicator in a loading `nldd-button`, `nldd-icon-button` and `nldd-inline-dialog`, the tokens of `nldd-token-field`, the overflow menus of `nldd-toolbar`, `nldd-menu-bar` and `nldd-document-tab-bar`, and the pickers of `nldd-date-field` and `nldd-time-field` sit in a shadow root, so the `translations` you set on the outer element never reached them and they stayed Dutch. They read `setTranslations()` now.

- **`nldd-dropdown` shows the value your app sets.** A value set with `select.value`, `selectedIndex` or `option.selected` kept the old label on screen until someone picked an option by hand, so a form that loaded saved data showed a different choice than it held. The label was a copy in the shadow DOM that only updated on `slotchange` and `change`. It is gone: the `<select>` now shows its own choice, so there is nothing left to go stale.

- **The changelog no longer repeats its introduction** under 0.8.93.

- **The `global` and `utility` slots of `nldd-top-navigation-bar` are documented.** The component has always rendered both, each taking an `nldd-menu-bar`, but neither had an `@slot` line. `custom-elements.json` and the reference in `nldd-design` therefore listed no slots for it, and a check that validates markup against the manifest rejected `<nldd-menu-bar slot="global">`. The default slot of `nldd-progress-circle`, where its segment indicators go, was missing the same way.

## [0.8.93](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.92...v0.8.93) (2026-09-30)

### Highlights

- **The patterns are live in Storybook**, with their examples running and a test on what each one promises. The pages in the skill are generated from that same markup, so what you copy is what you saw.

- **The skills are split and renamed, so the name says the task.** `nldd-design` holds the reference, the changelog and the design guidelines, and `nldd-design-build`, `nldd-design-migrate`, `nldd-design-upgrade` and `nldd-design-contribute` each cover one job. A skill named `nldd` stays behind to catch the old name until 1 March 2027. Update the references in your own instruction files first: a skill that is not found warns nobody, it just makes the answer worse.

- **Four design guidelines come with this release**, on where work that needs its context belongs, on a filtered list as a mode, on sticky headers, and on the two shapes a heading can take. They are in `nldd-design`, and Storybook has them under Docs.

### Breaking

- **The page sections no longer take `scheme`.** `nldd-simple-section`, `nldd-full-bleed-section`, `nldd-hero`, `nldd-sidebar-section` and the two- and three-column sections could pin `light`, `dark` or `inverted` on a band, which made one section decide the color scheme for everything inside it. A section still draws its surface with `background`, which is what the components inside read; light and dark stay a choice for the page, through `color-scheme` on a root element. `nldd-window` keeps its own `scheme`.

- **`nldd-button-group` follows its own width, and that is its default.** `orientation` was `horizontal` or `vertical`, with `vertical` as the default, so every group that did not say otherwise stacked its buttons at every width. It now takes `auto` as well, and that is the new default: a row, and stacked over the full width once the group itself is narrower than the sm breakpoint. The group is its own container query, so the same group is a row in a page and a stack in a sheet beside it, without a media query of yours. A group that wants to keep stacking everywhere says `orientation="vertical"`. A stacked group stretches the buttons through `--context-button-width`, which `nldd-button` now reads, so a button follows the parent that stacks it without anyone setting `width="full"`. The group used to write that attribute onto its children and take it off again; it no longer touches them, so CSS or a test of yours that keys on `[width="full"]` inside a group stops matching.

- **The skills are now `nldd-design`, `nldd-design-build`, `nldd-design-migrate`, `nldd-design-upgrade` and `nldd-design-contribute`.** `nldd` meant four things at once: the organization, the npm package, the plugin and the skill inside it, so the name said nothing about what the skill was for and its description had to carry an anti-trigger instead. The names now say the task. What is shared between them, the component reference, the changelog and the design guidelines, moves to `nldd-design`: that is reference material whether you are building something new or converting something old, and a migration needs it as much as a new app does.

  **Raising the version of an app that already runs on this system is its own skill**, `nldd-design-upgrade`. It sat as a section inside the build skill, which is the wrong place twice over: an upgrade is not building something new, and it is not a migration either, so whichever of the two you reached for, the guidance was in the other one. It matters here more than in most systems because this project releases everything as a patch, including a breaking change, so the version number tells you nothing about whether a jump is safe. That is a deliberate choice in `.releaserc.json`, not how semantic-release behaves by default, which makes it easy to assume the usual semver signal is there when it is not.

  **A skill named `nldd` stays behind to catch the old name**, and does nothing but point at the ones that replaced it. It is deliberately findable by the model and not just by `/nldd`, because the reference that breaks most quietly is a line in your own `CLAUDE.md` saying "use the nldd skill": nobody types anything there, so a slash command would not catch it. **It is removed after 1 March 2027**, so update your references rather than lean on it.

  **The plugin is still called `nldd`.** Installing it does not change, and `enabledPlugins` and `extraKnownMarketplaces` point at `nldd@nldd-plugins`, the plugin, so leave those alone.

  What to check, quietest first, because the first two give you no error at all:

  1. **The skill name in your own instruction files**: `CLAUDE.md`, `.claude/rules/*.md`, `AGENTS.md`, or the body of a skill of your own that says "use the nldd skill". Claude reads the instruction, does not find the skill, and carries on without it. Nothing warns; the output is just worse.
  2. **The skill name in subagent definitions** (`.claude/agents/*.md`) **and in hooks that match on it.** Equally silent.
  3. **`Skill(nldd)` in permission rules.** It stops matching, so you get a permission prompt where you had none.
  4. **Scripts or CI that call `claude -p "/nldd ..."`.** Since Claude Code 2.1.273 an unknown slash command is no longer a free deterministic rejection but a model call that answers with a "did you mean" text, so a script checking the exit code still sees 0 and now gets billed, variable output instead of a fixed error.
  5. **Typing `/nldd` interactively.** The loudest and least harmful.

  Invoke a skill either way: `/nldd-design-build` is the short form, and `/nldd:nldd-design-build` always resolves to ours even when a skill of your own carries the same name.

- **The `subtitle` slot of `nldd-title` is now `supporting-text`.** That is what the text under a title is called in every other component, including `nldd-top-title-bar`. Rename `slot="subtitle"` to `slot="supporting-text"`, or use the new `supporting-text` attribute for plain text. Content still in `slot="subtitle"` is not shown, and in development the console says once which rename it needs.

- **`nldd-form-section` calls its supporting text `supporting-text` throughout.** The span in the legend is now `.form-section__supporting-text` instead of `.form-section__subtitle`, and its token `--semantics-forms-section-supporting-text-font` instead of `--semantics-forms-section-subtitle-font`. The attribute already had that name. Rename the class in your CSS and the token where you override it: the old ones do nothing any more, without a warning.

- **`nldd-page` in a split-view pane no longer carries the document's landmarks.** A page carries them: its header is the banner, its content the main landmark, its footer the contentinfo. A document has one of each, so two pages beside each other were two of each, which is invalid HTML that nothing on screen gives away. A page in a pane of a navigation, side-by-side or stacked split view, or inside an overlay, now renders a section and a plain div instead, which drops all three at once: a header inside sectioning content is no longer a banner.

  **Set `landmarks="page"` on the page in the pane that holds your primary content**, because only the application knows which pane that is. Nothing warns when you do not: the app shell simply has no main landmark, and a screen reader user loses the jump to the content. Give the other panes an `accessible-label` and they are named regions instead, which is a landmark worth having. `landmarks` also takes `region` to step down anywhere else, and a second page that still renders a main says so in development.

- **`nldd-icon` takes `icon` instead of `name`.** Every other component that renders an icon already called it `icon`, so you had to remember the one exception. Rename `name="…"` to `icon="…"` on every `nldd-icon`. An icon that still has `name` draws the dashed placeholder circle, and in development the console says once which rename it needs.

- **The `--components-title-*` tokens are gone.** `--components-title-{sm,md,lg}-overline-font` and `--components-title-{sm,md,lg}-subtitle-font` stood in `variables.css`, but `nldd-title` never read them, so overriding one changed nothing. The overline and the supporting text take `--primitives-font-body-sm-regular-tight` and `--primitives-font-body-md-regular-tight`. The two names are removed rather than renamed, so a `var()` of your own that points at one resolves to nothing.

### Added

- **`nldd-list-item-segment` can be the button that opens a menu.** It takes `popup-type`, `popovertarget` and the popover-invoker properties the buttons already had, so a row can carry a "more" action that looks like part of the row instead of a button dropped on top of it. An `nldd-menu` anchored to the segment seeds its own type and keeps `aria-expanded` in step, the same as with `nldd-icon-button`.

- **`nldd-button` takes a `form` attribute.** A save button in a sticky footer sits outside the form it saves, and pointing it at that form did not work: the platform resolves `form` to a real `<form>` element, while `nldd-form` renders its own form without handing it the id you wrote. So the button found an element that was not a form, ended up with no form owner, and did nothing at all when clicked. It now resolves the id itself and takes the form an `nldd-form` renders, as well as a plain `<form>`. An id that finds nothing, or an `nldd-form` that has not rendered its form yet, says so in development instead of letting the click do nothing.

- **A skill for migrating an existing codebase** (`nldd-design-migrate`). What goes wrong when you convert an application that already exists, and how you notice before your users do. The system fails silently, so the skill is built around checks that make the silence audible: what to verify before you convert anything, how to measure what a page still *does* rather than how it looks, and what to do when the fault is ours rather than yours. Separate files cover coming from Tailwind and rendering HTML on the server with fragment swaps (htmx, Turbo, Unpoly, LiveView), where one rule explains most of the trouble: a swap does not run a component's lifecycle the way a page load does.

- **A skill for raising the version** (`nldd-design-upgrade`). Reading the changelog as an upgrade path: which entries to read first, what to search your own code for, and why renamed CSS variables are the trap that catches most people. Your own theme overrides then point at a name that no longer exists, with no error and no visible break, just a silent fall back to the default.

- **A skill for proposing a change** (`nldd-design-contribute`). Where a report goes first, which depends on who you are: inside NLDD it goes to the design system channel on Mattermost, which is shorter than an issue and where the maintainer reads along, and from outside NLDD it goes to a GitHub issue. Then how to write it so it gets somewhere: describe the problem in your interface rather than only the component you have in mind, because often something existing already does it, and when it does not, your context shapes the design. It also states plainly what to expect, that the maintainer decides and a rejection comes with a reason, and it carries the rule that keeps the pattern set small: a composition used by several teams is a pattern of the system, one that lives in a single app is that app's habit for now. `CONTRIBUTING.md` stays the source for maintainers; this is the consumer's half of it.

- **The patterns are live in Storybook.** Every pattern of `nldd-design-build` has a page under "Patronen", with its example running and a test on what the pattern promises: that the sheet closes once, that a confirmation puts the way out first, that a page has one `h1`. The pattern pages in the skill are generated from the same markup, so the example you copy from the skill is the one that is tested. Rules about a single component moved out of the patterns and into that component's documentation, and a design rule is stated once, in the design guidelines. The content page came along as a pattern of its own: it used to travel as a loose example, without a running example and without a test.

- **Four design guidelines, and a section that says what it holds.** Work that needs its context belongs in a sheet, not a modal or a page of its own, and a sheet buys you the full height of the screen. A filtered list is a mode as soon as you cannot see which filters are on. Avoid a sticky header: the content matters more than the bar above it, with the title bar that says what you are looking at as the one exception. And a heading is either a short summary written as a sentence or a label kept as short as it goes, which is a choice about what the reader is doing rather than about the kind of page. "Microcopy en toon" is now "Copywriting", because it covers headings as well as the small print.

- **`open` on `nldd-sheet`, `nldd-modal-dialog`, `nldd-window` and `nldd-popover`.** Bind it instead of calling `show()` and `hide()` from your own code, for example `<nldd-sheet :open="isOpen" @close="isOpen = false">` in Vue. The overlay clears it when it closes another way, by Escape, the backdrop or its close button. `show()` and `hide()` keep working and set it too. On `nldd-popover` it replaces the read-only `open` property, and opening still needs an anchor. The build skill, its Vue example and the patterns now bind `open` instead of calling `show()` and `hide()` from a watcher, and the migration skill tells a server-rendered app to put `open` in the markup, which needs no JavaScript at all.

- **`text`, `supporting-text`, `overline` and `heading-level` on `nldd-title`.** `size` sets how big the title looks, `heading-level` which heading it is, and you now see both side by side on the element. Without `heading-level` the text is a paragraph, for a title that is not a heading. Each text keeps a slot for content that is more than text, such as a link: the default slot, `overline` and `supporting-text`. A filled slot takes the place of its attribute.

- **`heading-level` on `nldd-top-title-bar`.** The title was always an `h1`. It still is by default, and you can lower it where the bar is not the top of the page.

### Changed

- **A stacked `nldd-button-group` leaves an icon button at its own size.** Everything in a stack fills the width, which turned an `nldd-icon-button` into a full-width bar with one glyph in the middle: wider, not a bigger target. Only `auto` is a container query now, so only `auto` has to take its width from its parent: a group pinned to `horizontal` or `vertical` sizes itself again, which it could not do in a parent that shrink-wraps (an inline-flex box, a float, a table cell, a flex item at `width: auto`). An `auto` group that ends up in such a parent measures zero and says so in development.

- **The edge of a surface is the same grey as a line inside it again.** `--semantics-surfaces-base-border-color` and `--semantics-surfaces-tinted-border-color` go back to `neutral-75` in light mode and `neutral-200` in dark, the values `--semantics-dividers-color` carries, which undoes the lighter edge of 0.8.89. Everything that draws its outline from these tokens is a step more present: `nldd-table`, `nldd-list`, `nldd-code-viewer`, `nldd-rich-text` and the boxes that follow them. Override the two tokens to keep the lighter edge.

- **`nldd-sheet` and `nldd-window` take their name from the title bar.** Without `accessible-label`, a screen reader called them "Venster" unless you repeated the title there. They now take the `text` of the `nldd-top-title-bar` inside them, and follow it when it changes. `accessible-label` still wins, for a name that has to differ from the title. The development warning only appears when neither is there.

- **`nldd-list-item` warns about anything in a row that is not a cell or a segment.** Bare text or a loose element gets none of the typography, size and alignment a cell brings, and in a clickable row bare text falls back to the browser's button font. The row now says so once in development. Wrap the content in a cell.

- **`nldd-list-item` warns about a control inside a row that is its own control.** An icon button or a segment in a row with `href`, `button`, `checkbox` or `radio` nests a control inside a control: invalid HTML, and a second tab stop. The documentation already said the row warned about this, but it did not. A `decorative` checkbox or radio button, which only shows the row's state, is fine.

- **`nldd-toolbar-item` warns when it has nothing in `slot="overflow"`.** On a narrow toolbar such an item moves into the overflow menu and its action is gone, which you never see on a wide screen. The item now says so once at load in development. A tab bar is no exception: its alternative is a menu group of `type="radio"` items.

- **`nldd-rich-text` looks through a single wrapper `div`.** The rhythm and the width zones apply to the direct children, so content wrapped in one `div` became a single block and its paragraphs sat against each other. A markdown renderer or the root of a framework component produces exactly that wrapper, and you cannot always remove it. A lone `div` without `class`, `style`, `role` or `data-width` is now passed through, and its children are laid out as if they were direct. A wrapper with any of those stays one block, since you gave it something of its own.

- **The element that holds the notifications is `nldd-notifications-area`.** It was `nldd-notification-region`, a singular name for the thing that owns every notification at once, and "region" named its ARIA role rather than its job. The id is the only part of it you can see, in the DOM; nothing about the notifications themselves changed. The three overlays that take it in, `nldd-sheet`, `nldd-window` and `nldd-modal-dialog`, now document their `notifications` slot, which the package fills itself.

- **The CSS variables are documented as internal.** They are the wiring of the components, not a public API: they get renamed, merged and removed whenever a component asks for it, and the changelog describes such a change from that component, not from your stylesheet. Steer a component through its attributes. Reach for a variable only for something that is not a component at all, and then at your own risk.

- **`nldd-token` names its buttons after itself.** The dismiss button was called "Verwijder" on every token, so a row of filters read as a row of identical buttons unless you composed a `dismiss-text` per token. Unset, it is now `Verwijder "{text}"`, and the menu button `Toon opties voor "{text}"`, with the token's own text in the quotes. A `dismiss-text` or `menu-text` you set still replaces the whole label. Both properties now default to an empty string instead of the bare word. The words themselves come from `translations`, like every other user-facing string in the package: `components.token.dismiss-action`, `components.token.open-menu-action` and `components.token.open-token-menu-action`. `nldd-token-field` names its tokens the same way, through its own translations, where `components.token-field.token-menu-action` reads "Toon acties voor" so the token's text can follow it.

### Fixed

- **`nldd-window` opens when `show()` comes before its first render.** Sheet and modal already waited for their dialog. The window did nothing and said nothing, so a window opened in the same tick it was created stayed shut.

- **The validation icon of `nldd-token-field` stays in the top corner.** It was centered over the whole field, so the moment the tokens wrapped to a second row it drifted down the side, away from the row it belongs to. It now sits where `nldd-multi-line-text-field` puts its own: at the top, level with the first row.

- **A tree row's divider no longer jumps when the branch opens.** The chevron turned by rotating the whole `nldd-icon-cell`, and a rotated element reports a turned box to `getBoundingClientRect()`. That box is what the row measures to place its divider, so the same row drew its line 12px further left while it was expanded. The cell now turns its glyph instead, through the `icon` part it exposes, and keeps its own box where it was.

- **`nldd-list-item` documents where a row's divider starts.** `divider-start` and `divider-end` go on a cell in the row and move the line off its default, the first text or title cell. The item has always read them, but only its prose said so, so neither the reference nor the markup validator knew they existed. An indented tree row could not get its line to start at the icon without guessing.

- **`nldd-bar-split-view` documents the order attributes of its panels.** The component reads `sm-order`, `md-order` and `lg-order` off its children to place a bar above or below the content per breakpoint, but only its prose said so, so the reference listed neither the attributes nor what they do. A bottom bar on a phone was there all along and nobody could find it.

- **`nldd-validation-item` has a description in the reference.** The component reference takes the prose above the first `@element` in a file. Two components that share a file write their own prose under their own `@element`, and that was thrown away, so the item shipped as a bare table of attributes and the rule about giving it an id that names its field reached nobody. `nldd-navigation-split-view` lost a line the same way. Both are back, and `nldd-form` now says when it marks a field as invalid.

- **`hidden` now hides every component.** Nine components stayed visible with `hidden` set, because their own `display` beat the browser's rule for the attribute. `nldd-list`, `nldd-sheet`, `nldd-navigation-split-view`, `nldd-menu`, `nldd-progress-bar-segment-indicator` and `nldd-form` never hid. `nldd-number-field` with `width="full"`, `nldd-pagination` with `centered` and an `nldd-activity-indicator` around content did not hide either.

## [0.8.92](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.91...v0.8.92) (2026-09-22)

### Highlights

- **The design system has a Dutch name: the NLDD Designsysteem.** Half the name was English while everything under it is Dutch, down to the color names. Nothing you type changes: the package, the tags and the class names stay as they are, and the repository keeps its name. What changes is what you read, in Storybook, in the docs and in the skill that ships with the plugin.

- **A typeahead in the text editor works in an overlay.** The `@`-mention list and your own typeaheads were invisible as soon as the editor stood in a sheet, a window or a modal dialog. They open in the top layer now, the way a menu does, so they show up under the cursor at their full height wherever the editor sits.

### Changed

- **The system is called the NLDD Designsysteem.** Half the name was English while everything under it is Dutch, down to the colors: `lintblauw`, `robijnrood`, `mosgroen`. The category is Dutch now and the organization keeps its name. Nothing you type changes: the package is still `@nldd/design-system`, the tags are still `nldd-button` and `NLDDButton`, and the repository keeps its name. In Dutch prose it is "het designsysteem", and there is no abbreviation.

- **A redrawn favicon and touch icon.** A simpler mark on a white field, with the blue tile behind it. Both ship in `dist` and are exported as `@nldd/design-system/favicon.svg` and `/touch-icon.png`, so a page that references them picks up the new drawing. The old favicon swapped its tile and mark under `prefers-color-scheme: dark`; this one keeps its colors.

### Fixed

- **A typeahead in the text editor appears where you are typing, inside an overlay too.** The `@`-mention list and your own typeaheads in `nldd-text-editor` worked, but you could not see them once the editor sat in an `nldd-sheet`, an `nldd-modal-dialog` or an `nldd-window`: the list landed beside the page, or was cut off at the edge of the overlay. CodeMirror hangs that list in the editor, so everything around the editor applied to it. An overlay hides its overflow and cut it off, and an ancestor with a transform became the frame a `position: fixed` list measures against, which counted the overlay's offset twice. The list opens in the top layer now, the way an `nldd-menu` does: nothing around the editor reaches it, and it has the whole window instead of the room left over in a short dialog. The overlays keep no transform once they are open either, where the animation that slides an `nldd-sheet` or an `nldd-modal-dialog` in used to leave the position it ended on behind, so anything else in an overlay that positions itself against the viewport lands right as well.

- **A page with `nldd-code-viewer` passes axe again, and the viewer says it holds code.** Its content carried `role="document"` together with CodeMirror's `aria-multiline` and `aria-readonly`, two attributes that belong to a text field and are allowed on no other role. axe reported that as a critical `aria-allowed-attr` violation on every page with a viewer. Both attributes are gone, and the role is `code`: the one that stands for the `<code>` element this would be if CodeMirror did not build its own markup. `document` said it held a document of its own, which was a roundabout way of saying it is not an input.

- **`nldd-skip-link` no longer makes every page scroll sideways.** It was hidden with `opacity: 0`, which keeps an element in the layout, and its label was held on one line. The browser counted that full width, so at 320 CSS px, the width WCAG asks a page to reflow to, a written-out label pushed the page wider than the screen, on every page at once and with nothing visible to explain it. At 200% text size a label as ordinary as "Direct naar de inhoud" was enough. Hidden, it now takes no room at all. Focused, it stays where it sits, wraps within the element it belongs to, and gets the line height that wrapping asks for.

- **`nldd-status-bar` keeps its line whole at 200% text size.** The bar was 24px tall while its text follows the reader's own size, so a bigger size cut the line off at the top and the bottom, accents and descenders first, even where the label was short enough to fit. The height is a minimum now: 24px as long as the text fits, taller when it does not. Text that is too long still ends in an ellipsis on one line, the way it did.

- **A radio no longer holds a second radio inside it.** Since 0.8.89 `nldd-radio-button`, `nldd-radio-button-field` and `nldd-toggle-button` in radio mode carry `role="radio"` themselves, and each still rendered a native radio inside to answer `required`. Out of sight and out of the tab order, but accessibility checkers read the nesting itself: axe reported `nested-interactive` once for every option, so a radio group of two failed twice. That radio is `hidden` now. It still answers `required` in the browser's own words, and an invalid submit puts the focus and the message on the radio itself. In `nldd-segmented-control` they land where Tab would: on the chosen option, or the first one that is enabled.

- **A `rel` of your own adds to `noopener noreferrer` instead of replacing it.** On a link that opens a new tab, `nldd-button`, `nldd-icon-button` and `nldd-status-bar` dropped their `noopener noreferrer` the moment you set a `rel` yourself, so `target="_blank" rel="external"` sent the page it opened the address you came from. `nldd-list-item` and `nldd-list-item-segment` never added it at all. Every component that renders a link now does what `nldd-link`, `nldd-card` and `nldd-avatar` already did: with `target="_blank"`, `noopener noreferrer` is added to the `rel` you set.

## [0.8.91](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.90...v0.8.91) (2026-09-20)

## [0.8.90](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.89...v0.8.90) (2026-09-19)

## [0.8.89](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.88...v0.8.89) (2026-09-18)

### Highlights

- **A notification reaches you wherever you are working.** Since 0.8.88 a notification moves into the topmost open overlay, and this release finishes that job. One raised in a sheet, a window or a modal dialog that was already open before the first notification arrived now finds it, where it used to sit behind the backdrop, dimmed and out of reach of a click. In an overlay notifications show in the browser's top layer, in the corner of the screen, instead of inside the sheet that slides them away or the dialog that cuts them off. Escape dismisses the notification and leaves the overlay open behind it. And in Chrome and Edge the open deck stays open while you work through it: dismissing one used to fold the rest away, so every next notification meant opening the list again.

- **A radio group is one group again, and a screen reader counts it as one.** VoiceOver announced every option as "1 of 1", in `nldd-segmented-control` and just as much in `nldd-radio-button-group`, `nldd-toggle-button-group type="radio"` and loose radio buttons. Each option rendered a native radio in a shadow root of its own, and the browser groups radios within one tree only, so every option was a group of one. `aria-setsize` does not fix that: VoiceOver counts the native group it sees and ignores the number. The option itself is the radio now, and a group is one tree again. The count is right, Tab stops once per group instead of once per option, the arrow keys move and choose the way they do for native radios, and a required group holds the form until something is chosen.

### Changed

- **The edge of a surface is lighter than a line inside it.** `--semantics-surfaces-base-border-color` and `--semantics-surfaces-tinted-border-color` followed `--semantics-dividers-color`, so the outline of a card, a table or a list was drawn in the same grey as a rule between two rows. That reads hard: the edge that holds a container together was as loud as a line that separates its content. Both are one step lighter on the grey ramp now, `neutral-50` in light mode and `neutral-150` in dark, which takes a third to a half off their contrast with the surface they sit on. Everything that draws its edge from these tokens follows: `nldd-table`, `nldd-list`, `nldd-code-viewer` and `nldd-rich-text`. Dividers keep the grey they had.

### Fixed

- **A typeahead popup in `nldd-text-editor` looks like the menu it says it is.** It carried a hairline where `nldd-menu` has none and leans on its shadow alone. CodeMirror gives every tooltip a border of its own, and the popup re-themed that one instead of taking it off. It is off now.

- **Typing a bare URL in `nldd-text-editor` keeps the whole address in the link.** A `www.` address parses as a finished link long before it is finished being typed: at `www.apple.c` the editor already had a link with a badge, put the caret on the far side of that badge, and wrote the rest of the address behind a space of its own. You ended up with `www.apple.c om`, and the link pointed at `https://www.apple.c`. The caret now stays on the link's side while the address grows, so every next letter joins it. What ends a URL is what ends one in Markdown: a space, a `<`, or the punctuation GFM leaves off the end. A `[text](url)` link is unaffected, because its `)` really does finish it.

- **A `type="listbox"` keeps its search field, whatever its rows do.** Since 0.8.84 a list with no rows at all takes its search field and its `[slot="toolbar"]` off the page along with them, on the reasoning that there is nothing left to search in. That is right for rows that are already on the page and get filtered by hiding them. It is wrong for a listbox, where the search field is where the rows come from in the first place. A consumer that queries its backend per keystroke and slots the matches back in, which is the only way to reach every entry in an index of thousands, has no rows before the first query and none after a query that matched nothing, so the field went missing in exactly the two states that need it: an opening popover showed a message and no way to type. The field, the toolbar and the list itself now stay in listbox mode. And because an untouched listbox has no question to answer yet, `[slot="empty"]` waits for a query the way `[slot="no-results"]` already did: an empty search is not an empty list.

- **`nldd-image` no longer warns about a missing `alt` when the slotted image has one.** The dev warning only read the `alt` on `nldd-image` itself. Slot your own `<img alt="…">`, the way Astro's `<Image>` renders it, and the warning went off anyway, once for every image on the page. It now judges what is slotted. An `<img>` passes with any `alt`, because an empty one is how a decorative image says so. A `<picture>` around such an `<img>` passes too, and so does an `<svg>` with `role="img"` and an `aria-label`, `aria-labelledby` or `<title>`. Media hidden with `aria-hidden="true"` needs no name. The check runs again whenever the slot content changes. And an image with neither a `src` nor slotted media has nothing to judge yet, so it stays quiet until one of them arrives.

- **`nldd-notification` no longer lands behind a sheet, window or modal dialog that was already open.** Since 0.8.88 a notification moves into the topmost open overlay, but the region only started to watch for overlays when the first notification arrived. An overlay that opened before that went unnoticed. The first notification raised in it stayed on the body, dimmed behind the backdrop and out of reach of a click or the keyboard. The region now watches from the moment the code loads. And when that code loads after an overlay opened, the region looks for the overlay instead of waiting to hear about it.

- **A notification in a sheet or a modal dialog sits in the corner of the screen, above the overlay.** Since 0.8.88 a notification moves into the topmost open overlay. A sheet and a modal dialog keep a transform after their opening animation, though, and that made the overlay the box the notification was placed in. In a sheet it sat inside the sheet and slid away with it. In a modal dialog it covered the content and was cut off at the edge of the dialog. In an overlay, notifications now show in the browser's top layer, in the corner of the screen and above the overlay. And a notification that is already on screen stays put when an overlay opens or closes, where it used to slide in from off the screen all over again.

- **Escape on a notification dismisses the notification and nothing else.** With focus on its action or its dismiss button inside a sheet or a dialog, Escape dismissed the notification and closed the overlay behind it too.

- **An open list of notifications stays open while you work through it.** In Chrome and Edge, dismissing one notification from the open list folded the deck up again, and so did a click on the text of another one. Every next notification meant opening the list first. Those browsers focus a button when you click it, and the region read focus leaving as the reader moving on. Focus now opens and closes the list for the keyboard only: tabbing into the deck opens it, and tabbing away closes it. With a pointer, a click outside the notifications closes it, and a click on a button in a closed deck no longer opens it.

- **A radio group says how many options it has, and Tab stops at it once.** `nldd-segmented-control`, `nldd-radio-button-group` and `nldd-toggle-button-group type="radio"` rendered a native radio in a shadow root of its own, and the browser groups radios within one tree only. Every option was a group of one: VoiceOver announced each of them as "1 of 1", and Tab stopped at every option instead of once. The option itself is the radio now, so a group sits in one tree again. A screen reader counts the options and says which one you are on, and only the chosen option is in the tab order, or the first enabled one when nothing is chosen. The arrow keys move between the options as before, and what a group submits has not changed.

- **`nldd-radio-button`s and `nldd-radio-button-field`s that share a name behave as one group.** Loose radio buttons and fields with the same name, the way the documentation shows them, could all be checked at once, because each was a group of its own. They now group the way native radios do, by name within the same form: checking one unchecks the others, the arrow keys move between them and check the one they land on, Tab stops at the group once, and each announces its place. A field inside an `nldd-radio-button-group` keeps taking its place from the group, and a button with `no-tab` leaves Tab and the arrow keys to the container that set it. Put the options of a group in a container with `role="radiogroup"`, or in an `nldd-radio-button-group`: a screen reader counts them from there, and a bare `<fieldset>` is a group rather than a radiogroup.

- **`required` on a radio group asks for one answer, not one per option.** A required `nldd-segmented-control` never reported anything, so the form submitted with nothing chosen. A required `nldd-toggle-button-group type="radio"` and required loose `nldd-radio-button`s reported it from every option at once, so the form refused to submit even after you chose one. A single required radio outside a group refused to submit at all, chosen or not. Each of them now answers the question a radio answers: is anything in this group chosen. The browser writes the message, in the user's language, and points it at the group.

## [0.8.88](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.87...v0.8.88) (2026-09-15)

### Fixed

- **`nldd-page` no longer runs its own measurements into a loop.** Chromium reported `ResizeObserver loop completed with undelivered notifications` every time a page mounted or its chrome resized, and an app with a global error listener surfaced that as a red error it could do nothing about. Nothing looked wrong, because the layout settled on the next frame, but the page never reached `document_idle`, which is what browser automation waits on, and the console filled with a message that buried the real ones. Two observers were measuring the same header and writing styles that resized what the other was watching: one set `padding-top` on the scroller, and because the scroller's outer height is fixed by the flex layout, that padding shrinks the content box the other observer was measuring. There is one observer now. The padding comes from the header height that was already being measured, and a published value is written only when it changed, so a measurement that has settled cannot feed the next notification. The padding still freezes once you scroll, so a top title bar that shrinks past its anchor does not drag the content up with it.

- **`nldd-notification` works from inside a sheet, a window and a modal dialog.** A notification raised while one of those was open was created, joined the deck, counted down and removed itself without ever being seen, and nothing was logged. A modal overlay paints in the browser's top layer, above the whole page and beyond the reach of any z-index, so the region sitting on the body was behind it. Promoting the region to the top layer would not have been enough either: while a modal is open everything outside it is inert, so the message would have been visible and every click on it would have gone through to whatever sat underneath. So the region travels instead. It moves into the topmost open overlay and sinks back as they close, a notification already on screen comes along rather than being left behind, and one raised from inside a sheet is readable and reachable where it was raised. Nothing changes for a page with no overlay open, and the position is still not settable.

- **`package-lock.json` travels with the release again.** The release bumps it along with `package.json`, but it was not in the list of files the release commit carries, so that bump was thrown away every time: the lockfile sat at 0.8.83 while the package ran on to 0.8.87. Anyone installing the repository from a release tag got a lockfile naming a version four releases old. Both files are committed together from now on, and they are back in step.

## [0.8.87](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.86...v0.8.87) (2026-09-09)

### Highlights

- **`nldd-text-editor` had a round of polish, and it shows in the small things.** Bold no longer flickers while you type it: a space before the closing markers used to drop the run to plain text on every word boundary, and now the styling holds until you leave, when the space moves outside the markers. Wrapping a selection leaves the space out too, and a toggle at the end of a run steps out of it instead of undoing it. The caret sits on one spot whichever way it arrived, is centered on the insertion point, and has room at the edges of a line. The open-link badge behaves like a character you cannot delete: the arrows step over it, Backspace and Delete stop at it, a click lands on the side you clicked, and text goes to the side it was typed on. The list commands take an empty line, keep an item you have not typed in yet, and put the caret after the marker, and `toggleTaskList()` makes a task list. An `@` inside a word, an e-mail address, is no longer a mention. And the typeahead grew into an API: `typeaheads` for lists of your own on any trigger, with `insert` deciding what a choice writes, avatars, icons and symbols on the rows, and `insertAtCursor()` for a button of your own. One rename to take along: a candidate says `text` and `supportingText` now.

- **A dialog that holds something reads left.** Everything in this system aligns left except dialog text, which was always centered. That is right for an empty state, where an icon sits above a short line in a container with nothing else in it. It is wrong the moment the dialog holds a task: a field you slot in starts at the left edge while the heading above it sits on a second axis, and the two fight. So the alignment now follows the default slot, in `nldd-inline-dialog` and in the `nldd-modal-dialog` that renders one. Nothing to set: an empty slot is a message and stays centered, anything in the slot is a task and aligns left.

- **An Erlenmeyer flask, in two weights.** `erlenmeyer-flask` draws the conical flask in outline, a rim at the top and a band of liquid filled in at the bottom. `erlenmeyer-flask-light` is the same flask with a thinner line, on the 32 view-box the other light weights use. The aliases are `lab` and `lab-light`, for what the flask stands for: a laboratory, an experiment, a test setup.

### Breaking

- **`label` and `detail` on a mention candidate are `text` and `supportingText`.** The words the rest of the system uses: `text` on a button, a menu item and a title cell, and `supporting-text` under it on a button and a title cell. `MentionCandidate` is `{ id, text, supportingText? }` now, and `nldd-text-editor-mention` carries `text` instead of `label`. The typeahead candidates use the same names.

- **`modeless` is gone from `nldd-sheet` and `nldd-window`.** Both are always modal now: they open with `showModal()`, draw a backdrop and hold focus. The attribute promised an overlay you could leave open while working behind it, and the native `<dialog>` gives you the shell for that but none of the things that make it usable. Nothing in this system set it on either one, and the sheet's own story warned in its text that it did not lay out correctly. Whatever it was reaching for wants solving on its own terms rather than as a flag on a component built to be modal. `nldd-window` is still the positionable overlay: `top`, `left`, `right`, `bottom`, `centered`, `width` and `height` are what set it apart from `nldd-modal-dialog`, not this.

- **`timing="default"` is now `timing="delay"`.** On `nldd-tooltip` (a 700ms show delay) and on `nldd-activity-indicator` (a 1000ms anti-flash delay), and on the `tooltip-timing` of `nldd-avatar` and `nldd-icon-button`, which forward it. A value named for its position in the list says nothing about what it does, and it breaks the day the default moves. Beside `instant` and `never`, `delay` is the only word that says when the thing appears, which is what those two already do. Which value is the default lives in the component, and an attribute equal to the default is dropped from the DOM anyway, so leaving it out and writing it are the same thing.

- **`color="default"` on `nldd-avatar` is now `color="neutral"`.** Same reason. Not `neutral-tinted`: that fill is neutral-100 in light and neutral-300 in dark, where the shared neutral-tinted family is 75/200 on buttons and 50/150 on categories, so the name would promise a scale it is not on.

- **`color` says `content` on `nldd-title`, `nldd-rich-text`, `nldd-text`, `nldd-text-cell`, `nldd-title-cell` and `nldd-icon-cell`.** On the first two the attribute had one value, `inherit`, and leaving it off meant the system's own text colors. Nameless, so the story control had to invent a word for the empty option and landed on `(auto)`, which sat in the same dropdown as `inherit` and read as a second way of saying "take it from somewhere else". They are opposites: `content` is the system's color, `inherit` is the surface's. Both are words now and there is nothing left to label. On `nldd-text` and the three cells that same color was called `default`, which said where it sat in the list rather than what it did, next to `secondary`, `accent`, `success`, `warning` and `critical` that all say what they are. They share one color scale and are read side by side in a row, so they move together. `content` is the word the tokens already use, as in `--semantics-content-color` and the `primary-content` of `nldd-icon`.

- **`size` on `nldd-link` defaults to `inherit`.** Leaving it off already behaved as `inherit`: the CSS gives `:host(:not([size]))` and `:host([size="inherit"])` the same rules, and the story had a row saying so out loud. But the property held no value at all, so the control offered `(geen)` and `inherit` as two entries for one behavior, and reading `size` back gave `undefined`. Now it says what it does. Nothing renders differently.

- **`size` on `nldd-avatar` and `nldd-icon` defaults to `full` instead of an empty string.** `full` was already implemented on both, already in the type and already documented as the default. Only the property disagreed. Nothing renders differently. Read `size` back and you now get `full` where you got `''`.

### Added

- **Icons.** `erlenmeyer-flask` (alias `lab`) and `erlenmeyer-flask-light` (alias `lab-light`).

- **`typeaheads` on `nldd-text-editor`: your own lists next to the `@`-mention.** Each entry is a trigger character (`#`, `:`, `/`), a `source` that returns candidates for what was typed after it, and an optional `insert` that decides what a choice writes. Without one it writes the trigger, the text and a space; return the id for an emoji, or `@username ` for a system that wants a plain mention for its notifications. Lists on one trigger are merged, in order. A choice fires `nldd-text-editor-typeahead` with the trigger, the candidate and where the text sits. This is what a second trigger needed: an `autocompletion()` of your own collided with the editor's, and the workaround was a subclass reaching into the CodeMirror view. That view is not API, and with this it does not have to be. (#200, #204)

- **`avatar`, `icon` and `symbol` on a typeahead candidate.** A person or organization shows as an `nldd-avatar` (an image, or initials from the text; `avatar: {}` is enough), and its row takes two lines, its `supportingText` under the text. A channel shows as an `nldd-icon` at the size of a menu item's, an emoji as itself (`symbol`), in front of the label, so a list is scannable at a glance. The built-in mention takes them too. (#204)

- **`replaceRange(from, to, text)` on `nldd-text-editor`.** Writes at the same clean offsets `getSelection()` and the annotations read, so a consumer can act on what it found there. Both offsets are clamped into the text.

- **`setList('task')`, and a `runCommand` that reaches every method.** The list setter had bullet and ordered but no task, so an exclusive list picker could not offer one. `runCommand` now also takes `codeBlock`, `setHeading`, `setList`, `indent`, `outdent`, `undo` and `redo`; our own toolbar story needed a wrapper around it for exactly those. A name that is not a command warns instead of doing nothing, so a typo in a toolbar shows up.

- **`insertAtCursor(text)` on `nldd-text-editor`.** Puts text at the caret, in place of a selection, and leaves the caret after it with focus kept. Setting `value` replaced the whole document and reset the caret, and `paste()` reads the clipboard, so there was no way to insert a piece of text from a button of your own. (#200)

- **`toggleTaskList()` on `nldd-text-editor`, and `taskList` in its state.** The parser already read GFM task items; there was no command to make one. It turns the selected lines into `- [ ] ` items, keeping a bullet's or numbered item's indent, and back into bullets once they all are tasks, so only the box goes and the list stays. Checking a box is not a command. `runCommand('taskList')` reaches it too, and `getState().active.taskList` reports it for a toolbar.

### Changed

- **`nldd-text-editor` does a lot less work per keystroke.** Every typed character used to read the whole document out and walk it about ten times: the annotation overlay maintained its sentinels (four passes, even in an editor that never turned annotations on and had none), the ordered lists were renumbered from top to bottom, and the mention chips were rebuilt from the whole syntax tree, that last one on every arrow key too. Now the annotation work is skipped while there is nothing to anchor, the renumbering runs only when an edit can have disturbed a number (a line break came or went, or a numbered line was touched), and the mention chips are rebuilt when the selection actually covers a different mention. The sentinel bookkeeping no longer rebuilds a copy of the document to compare against, and the hanging indent walks the lines once instead of looking up each one. Nothing changes in what you see; a long document just keeps up with your typing.

- **`nldd-text-editor-state` only fires when the state changed.** It fired on every cursor move, so a toolbar re-rendered its toggles on every arrow key while none of them changed. It now carries the same `TextEditorState` as before, only when one of its values differs from the last one handed out.

- **The typeahead list of `nldd-text-editor` is at least as wide as an `nldd-menu`, 280px.** It sized itself to its longest row, so a short list of names was a narrow strip that changed width as you typed.

- **`from` and `to` in `nldd-text-editor-mention` are clean offsets.** Like `getSelection()` and the annotations: the document carries sentinels for annotations that the value never shows, and the event counted them. Without annotations nothing changes.

- **A toggle at the end of a run in `nldd-text-editor` steps out of it.** With the caret right before the closing markers, `toggleBold()` (and Cmd/Ctrl+B) stripped both markers, so bold, type, bold ended with the bold undone. It now puts the caret after the run, past a space that follows it, where the next word starts. A caret inside the word still unwraps the run, and so does a selection. Same for italic, strikethrough and inline code.

- **The favicon turns itself around in dark mode: white tile, blue arms.** Measured against a dark tab strip, the `#154273` tile sits at 1.14:1 in Firefox, 1.18:1 in Chrome and 1.35:1 in Safari. That is not a tile any more, it is the strip with white arms floating on it. The swap puts it at 11.7 to 13.8:1, and white with the arms in lintblauw is a variant the house style already has, so nothing is invented. In light mode nothing changes: there it is 7.78:1 and works as drawn. The rule travels inside the SVG, because a favicon is drawn against the browser's own chrome and no stylesheet of yours can reach it. Two things follow from that. It reads the operating system rather than your site's own light/dark toggle, so a page you have forced to dark keeps the light icon. And a browser that ignores the `<style>` falls back to the `fill` attributes, which are still the light values, so it keeps exactly the icon it had. Point your `<link rel="icon" type="image/svg+xml" sizes="any">` at it; `sizes="any"` is what keeps Chrome from preferring a `favicon.ico` you may also be serving. Recoloring the file for your own background now means two values rather than one. `touch-icon.png` is a bitmap and cannot follow, which costs nothing: it sits on a home screen, not in a tab strip.

- **`nldd-inline-dialog` and `nldd-modal-dialog` take their alignment from their slot.** Content in the default slot aligns the text, the icon and the actions left, and lays those actions out in a row at their own width instead of stacked full-width. An empty slot keeps the centered empty state exactly as it was. Both are derived rather than defaulted, so an empty state needs no attribute and a form dialog stops needing a workaround. `horizontal-alignment` overrides it in both directions, for a long message that reads badly centered or for slotted content that is symmetric on its own. `nldd-modal-dialog` forwards it. Two things the slotted case exposed along the way, neither reachable before: content in the slot now keeps its distance from the text above it, and in the centered mode it is genuinely centered rather than merely full-width.

- **`size="inherit"` on `nldd-icon` is reachable at last, and sits on the text's own line.** It sizes the icon to the text around it (`1em`), which is what you want for an icon set in a line of running text: a fixed size in px falls out of step the moment the text grows, and the first reader who zooms is the one who finds out. It rode visibly high, though, because an inline box sits with its bottom edge on the baseline while the text itself hangs below that line. A `vertical-align: -0.15em` drops it back onto the line. The value has been in the component from the start, but the story control offered neither it nor `full`, and labeled the empty option `(inherit)` while an empty size in fact fills the container. That one word said the opposite of what it did. There is a story for it now, with five different icons in a sentence at three text sizes, because how heavy an icon reads in a line comes from its drawing rather than its size: a check mark fills half its box in height where a lock or a clock nearly fills it.

### Fixed

- **Switching a task list to another list type takes the checkbox along.** `setList('bullet')` on `- [x] klaar` stripped the bullet and wrote a new one, leaving `- [x] klaar` unchanged; ordered gave `1. [x] klaar`. The box belongs to the marker, so it goes with it, on a line that was a list item. A paragraph that happens to start with `[x]` is text and stays as it is.

- **Wrapping a selection in `nldd-text-editor` leaves the space out.** A drag or a double-click usually takes the space after a word along, and `toggleBold()`, `toggleItalic()` and `toggleStrikethrough()` wrapped it as it was: `**woord **`, which is not bold, since a closing run may not follow whitespace. The markers now go around the text and the whitespace stays where it was, `**woord** `. A selection of nothing but whitespace is left alone. (#212)

- **Bold in `nldd-text-editor` no longer flickers while you type it.** Every space before the closing markers turned `**dit is **` back into plain text (the weight, the size of the markers, the line height) until the next letter arrived. The emphasis the caret is in is now held: its styling stays, whatever the parser says, as long as the caret is between the markers. When the caret leaves, or the editor blurs, the space that broke it is moved outside the markers, `**dit is** `, which is what wrapping a selection produces too. Enter twice at the end of a bold word closes the bold after the word. Italic and strikethrough the same. (#213)

- **The caret in `nldd-text-editor` lands on the same spot whichever way it arrives.** CodeMirror draws the caret on the side it came from: arriving from the left it measures the right edge of the letter before the position, from the right the left edge of the letter after it. On upright text those are one place. On italics they are not, because a slanted glyph overhangs its own advance, and Safari rounds each edge to a whole pixel on top of that, so arrow left and arrow right onto the same spot in a blockquote drew the caret a pixel apart. The editor now draws its own caret and uses one side unless the two are genuinely apart, which is what a link badge, an annotation count or a line wrap look like. Those keep the direction, since there the sides are different places.

- **The open-link badge in `nldd-text-editor` behaves like a character you cannot delete.** It stands at the link's end, and the caret there had two places to be: against the URL or after the badge. It was always drawn after the badge, whatever you were doing, so deleting the last character of a URL looked like editing outside the link while the next Backspace ate the URL again, and an arrow key skipped one of the two places. Now the arrows step from one side of the badge to the other before moving on, Backspace and Delete step over it instead of eating past it, a click lands on the side you clicked (CodeMirror read the side of a click from the line, not from the pointer, and put a click right of the badge on its left), deleting the character after a link leaves the caret where that character was, on the badge's right, and text goes to the side of the badge it was typed on: against the URL while you type it, after the badge once you are past it. Markdown has no boundary after a bare URL, `www.apple.comx` is one URL, so text typed right of the badge gets the space that is the boundary written in front of it; punctuation that ends a URL by itself (a period, a comma) needs none. The same two stops for a bare URL and for a `[text](url)` link; there, text typed on the link's side of the badge lands after the `)`, so after the link and its badge. (#214)

- **The caret at the end of an annotation in `nldd-text-editor` no longer jumps by the tint's padding.** Measured from the badge it stopped at the badge's edge, measured from the text after the annotation it started where that text does, and the tint's inline padding sat between the two. The badge's outside edge is the tint's edge now.

- **The caret in `nldd-text-editor` is centered on the insertion point.** CodeMirror centers its own 1.2px caret with a fixed -0.6px margin. Ours is 2px, and kept that margin, which left it 0.4px to the right of where the text breaks. It is centered from its own width now. This finishes what the earlier padding change started.

- **The line commands of `nldd-text-editor` no longer skip an empty line, drop an unfinished item, or leave the caret in front of the marker.** `setList('bullet')` on an empty document did nothing, because a blank line is treated as the gap between items and gets no marker. That rule is right in a selection and wrong when the blank line is the only one there, which is the case that matters: the empty document you start in. Switching an item that had a marker but no text yet, `- ` to numbered, produced an empty line instead of `1. `, for the same reason. And after any of these the caret stayed where it was, before the marker, so the next keystroke landed in front of it. A single blank line now takes the marker, an item stays an item across a type switch, a bare `-` counts as an item, and the caret is carried past whatever was written at it. Headings and quotes get the same caret treatment.

- **Cmd/Ctrl+] in `nldd-text-editor` nests a list item instead of making a code block.** The generic keymap bound it to a four-space indent, and four spaces at the start of a line are markdown's indented code block, so pressing it twice on plain text switched the paragraph to monospace. It now runs the editor's own list indent, and Cmd/Ctrl+[ its outdent. Off a list item both do nothing, which beats a code block nobody asked for.

- **The mention list in `nldd-text-editor` no longer opens inside a word.** The trigger looked for an `@` followed by name characters and never at what came before it, so typing an e-mail address opened the list the moment the domain matched a name: `piet@sam` offered Sam. An `@` now only counts at the start of a line or after whitespace, and not inside a backtick span or a code block, where it is quoted text. The same rule drives the reopen after a backspace, so the two cannot disagree. Two of the points raised alongside it are left for a change of their own, since they alter what your source receives: the name class is still ASCII, so an accented name is cut at the accent, and a space still ends the query, so a surname cannot be found by typing it after the first name.

- **The caret in `nldd-text-editor` stands on the insertion point instead of beside it.** It was nudged 0.6px right, to stop the first caret of a line from being clipped: the `simple` variant has no inline padding, so a caret that CodeMirror draws slightly left of the text position overhung the scroller's edge and came out thinner there than mid-line. The nudge fixed that one spot and skewed every other caret, which shows against a narrow letter. The editor now keeps room for the caret's own ink instead, its width plus the halo, so the nudge is gone and the caret sits where the text does. Measured at the first position of a line: the ink starts 1.41px inside the edge where it used to hang 1.6px over it. The text moves 3px inward in the `simple` variant, which is the visible cost.

- **`box` on `nldd-icon` stays square in a container that is not.** The filled panel took its height from the parent while its width came from the same parent's width, so in any box that was not itself square the panel stretched and the glyph with it. It holds its own ratio now, the way the icon without `box` always did: the width follows the container and the height follows the width. Only `size="full"` could hit this. A fixed size in px was square on both axes already.

- **The warning about a list that says nothing no longer fires for a list that has rows.** It read the rows off the slot, and a slot has nothing assigned until it has rendered, so the first pass called every list empty. It only warns once, so that first verdict stuck: a console with a line per list on the page teaches people to scroll past it. The rows are read from the children before that first render, where they already are, and the warning names the state the list is actually in: rows that are all hidden ask for `[slot="no-results"]` rather than for `[slot="empty"]`, and a slot that covers the state answers the question.

## [0.8.86](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.85...v0.8.86) (2026-09-03)

### Highlights

- **No `'unsafe-inline'` in your `style-src` for our components.** Two of them wrote styling into the page itself, which is exactly what a Content-Security-Policy stops: under a strict policy a cell hid at no width at all, and a progress circle lost the color of its ring, both without a word. The rules travel through the CSSOM now, which a policy leaves alone. What each one did is in Fixed below.

- **A favicon, as `@nldd/design-system/favicon.svg`.** The package shipped the logo, the fonts, the reset and the tokens, and left the tab strip to every site to redraw. They drifted, down to two shades of the same blue. This is the arms filling the tile on the lintje `#154273`, the pattern logius.nl and MijnOverheid Zakelijk already use, and the one that survives 16 pixels where the ribbon turns to mush. Copy it into whatever you serve statically and point a `<link rel="icon">` at it. A browser loads a favicon apart from the page, so your CSS cannot reach it: another background is a copy of the file with one `fill` changed, which is what the sites that put their own house color around it are doing anyway. There is a PNG of the same tile beside it, `@nldd/design-system/touch-icon.png`, because Safari will not take an SVG for the icon on the home screen. It is 180 square, the size Apple asks for, and it is one file rather than a ladder of sizes. This Storybook now wears both.

- **On a narrow screen the wordmark beside the ribbon is centred against it.** It started at the ribbon's midpoint and grew down from there, so a one-line wordmark hung against the bottom half of the mark with the space above it empty. It is centred now, and only what does not fit grows downward: centring a taller wordmark would push its first line off the top of the page, which is where the ribbon starts. Once it does grow it keeps 12px from that edge, and nothing under the last line, so the bar is no taller than the text in it. An auto margin does the work, so there is no height to guess and no breakpoint to keep in step with the text. Above sm nothing changes.

### Breaking

- **A CSS length in `gap` on `nldd-collection` no longer applies.** It was the only component that took one. Use the step with the same number: `gap="16px"` becomes `gap="16"`. A gap that has to change with the viewport is `sm-gap` / `md-gap` / `lg-gap` rather than a length.

- **`--context-layer-top` and `--context-layer-bottom` are now `--context-inset-top` and `--context-inset-bottom`.** The value says how much of the edge is taken by chrome that a sticky element has to clear, and layer reads as stacking order, which is what `z-index` and `@layer` are for. Inset is the word the platform already uses for this, as in `env(safe-area-inset-top)` and Android's window insets, and the same number is what `scroll-padding-top` wants, which has nothing sticky about it. Rename it wherever your app publishes or reads it. A CSS variable that no longer exists fails without a word, so nothing warns: sticky content lands against the top edge instead of below your bar. `nldd-app-view`, `nldd-page`, `nldd-sheet`, `nldd-bar-split-view` and `nldd-modal-dialog` all speak the new name.

### Added

- **`gap` is a step of the spacing scale in both components, and so is `padding` in `nldd-container`.** `nldd-collection` read `gap` as a CSS length and `nldd-container` read it as a scale step, so `gap="16"` was right in one and wrote `--_gap: 16` in the other, which is not a length: the declaration fell away and the space between the items became nothing at all, without a word. One meaning now, behind one resolver. Spacing is rhythm, so a value beside the scale is not a finer choice but a break in the pattern, and a length is refused like any other value that cannot be placed: nothing is written, the default stands, and dev names the value rather than leaving you to spot the collapse. `nldd-collection` gains `sm-gap`, `md-gap` and `lg-gap` on the way, which `nldd-container` already had and which is where a gap that has to vary belongs.

- **`layout="lanes"` on `nldd-collection`.** Items of unequal height packed into columns, the masonry `nldd-container` has had for a while, now on the component that pages. `item-width` is the minimum column width, the same as it is in `grid`. Where the browser has `grid-lanes` it uses it; where it does not it falls back to that grid rather than to the multicol `nldd-container` falls back to. That is the whole reason the two differ: multicol fills column by column and redistributes every item each time `show-load-more` adds to the set, so what you had already read moves. Grid fills row by row, like native lanes, and grows at the bottom. What you give up in the fallback is the ragged edge, which is a look rather than a behaviour.

- **A row can be a radio: `radio` on `nldd-list-item`, `type="radiogroup"` on `nldd-list`.** A choice out of a handful used to mean an `nldd-radio-button-group`, which gives every option a label and nothing else. As rows the options can carry what a filter list wants beside them, a count that lines up on the right and reads as secondary, and the whole row is the target instead of the dot. The row is the control, the way `checkbox` already was: the action becomes a `role="radio"` button with `aria-checked`, activation sets `checked` and never clears it, and `change` fires once, the way a native radio stays put when you pick what was already picked. Slot an `nldd-radio-button decorative` for the shape. The group is the parent: `type="radiogroup"` makes the items region a `role="radiogroup"` and the rows step out of the tree with `role="none"`, so the radios are the group's own children rather than list items wrapped around them.

### Changed

- **A sticky fade is 24px, and a sidebar keeps 24px from the edges.** The fade under `nldd-page`'s sticky header and above its sticky footer was 32px, and the default sticky inset of `nldd-sidebar-section` was 16px, so a box that cleared the header still began inside its fade. Both are 24px now, which is what lets the sidebar start where the fade ends. Nothing to set for it, and `sticky-top` / `sticky-bottom` still override.

### Fixed

- **An empty list and a list that found nothing are two states now, and `[slot="no-results"]` is the second one.** They used to be one: `[slot="empty"]` said the same sentence to someone who has no assets yet and to someone whose search matched none of their twenty. The list can tell them apart, because it knows both how many rows it has and how many are `[hidden]`, so it now picks the one that fits and falls back to `empty` when `no-results` is not given.

  What changes with it is the chrome. Rows that are only filtered away keep the search field and the `[slot="toolbar"]`, because those are the way back to the rows: since 0.8.84 a query that matched nothing took the whole list off the page, search field and filters included, leaving no way back at all. No rows at all hides them instead, since there is nothing to search or filter, and with nothing in `[slot="empty"]` the list still leaves the page entirely. A list that fetches its rows is in that state until they arrive: put an `nldd-inline-dialog variant="loading"` in `empty` to hold the place, rather than have the controls appear a moment later. And a slot with nothing in it draws no box any more, where an empty surface read as a skeleton that never loaded.

- **A long word in the wordmark no longer shoves the ribbon off centre.** A grid item is at least as wide as its longest word unless it is told otherwise, and the wordmark sits in one of the two tracks that hold the ribbon in the middle. One unbreakable name pushed the ribbon 137px to the left and the page 43px past the screen, so a phone got a horizontal scrollbar on the bar alone. The name wraps mid-word now, with `overflow-wrap: anywhere` rather than `break-word`, because only that one counts the break when the track is measured. Wrapped and not truncated: a name cut off by an ellipsis cannot be read at all.

- **The wordmark measures itself against the ribbon of the breakpoint it is in.** `--_logo-width` was declared per breakpoint inside the logo element itself, so everything outside it kept reading the small value: on lg the wordmark reserved 80px beside a 96px ribbon and the spacer that places it was 8px short. The declaration sits on the bar now, where the ribbon and the wordmark both read it.

- **Sticky content inside a page clears the page's own bars.** `nldd-page` said nothing about its sticky header, so an `nldd-sidebar-section` in one stuck to the top of the viewport and slid under it: the top of the sidebar sat behind the bar, and the height cap was a whole viewport where a viewport minus the bars was left, which ran the bottom of the box off the screen. The page now adds its sticky header and footer to `--context-inset-top` and `--context-inset-bottom` for its content, the same variables the shell already uses to tell the page where it may stick. `nldd-sidebar-section` reads them, so its box lands 24px below whatever is above it and ends 24px above whatever is below, the depth of the fade a sticky header casts, so it starts where that fade ends, and `sticky-top` / `sticky-bottom` go back to being for chrome the page cannot know about. The heights are measured rather than assumed, because a top title bar shrinks as you scroll past its anchor. While the page owns the scroller the bars outside it do not count, since a sticky offset there is measured against the scroller rather than the viewport. The page publishes what it is scrolling too, as `--context-scroller-height`, and the sidebar caps its height on that instead of on `100dvh`: with the page as the scroller a viewport-tall cap hung out the bottom by exactly the height of the chrome around it.

- **A named `hide-below` or `hide-above` no longer costs you `'unsafe-inline'` in your `style-src`.** The `@container` rule arrived as a `<style>` element written into the shadow root, and a Content-Security-Policy counts that as an inline stylesheet wherever it sits. On a strict `style-src 'self'` the browser dropped it without a word and the cell showed at every width, so a timeline drew its mobile and its desktop variant on top of each other. The four named breakpoints are static CSS now; nothing changes in how you write them. A custom length (`hide-below="320px"`) is the one threshold that cannot be static, so its rule is still written while the element runs. It goes into a stylesheet the shadow root adopts rather than a `<style>` element, and a policy judges the element rather than the CSSOM, so that path needs no `'unsafe-inline'` either. No component writes a `<style>` element into its own shadow root any more.

- **`nldd-progress-circle` keeps its ring color under a strict `style-src`.** The border on the track and on each segment is an SVG filter that floods the edge with a color, and that color went in as a literal `style="flood-color: …"`. A policy judges an inline style attribute the same way it judges an inline stylesheet, so on `style-src 'self'` the browser dropped it and the filter fell back to its default, which is black. The two fixed colors are ordinary rules in the component's stylesheet now, and the one that varies per segment is set through the CSSOM, which a policy leaves alone.

## [0.8.85](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.84...v0.8.85) (2026-08-31)

### Highlights

- **`box` on `nldd-icon`, for an icon on a filled square.** A feature card with a tinted tile, a menu with a colored category icon: common enough that consumers build it themselves out of a box and an icon, and then pick the two colors by eye. This turns the color question around instead. `color` and `custom-color` paint the box, and the glyph takes whatever contrasts with it, white or black, chosen on luminance by the same token the badge uses. That pair is the reason this is an option on the icon rather than a composition: it is the part nobody can check by looking. `size` then measures the box, so the same size renders a smaller glyph with `box` than without: four fifths of it, with a corner radius of a fifth. Both are ratios, so a decision about how a glyph sits in its box is one number in one place rather than a shape every consumer redraws.

- **A tulip, in two weights.** `tulip` draws the flower as an outline: three petals, the outer two curling up beside a pointed middle one, over a short stem. `tulip-light` is the same flower with a thinner line, drawn on a 32 view-box like the other light weights, so its line stays 2 pixels at the size it is meant for. In this set `-light` names a weight rather than a state, the way `circle-light` reads beside `circle`.

### Added

- **Icons** — `tulip` and `tulip-light`. No aliases: the name is the flower, and it says what the icon draws.

### Changed

- **A line of `nldd-text` stops at 40em.** It had no maximum at all, so in a wide column one sentence ran the full width and became a ruler. 40em is the measure the rest of the system already holds: `nldd-rich-text` caps its main column at 720px and a blockquote at the same, both against a body-md of 18. In ems rather than pixels, so the line holds the same number of characters at every size and a size added later is covered without anyone remembering to. New token, `--semantics-text-max-width`; override it, or `max-width` on the element, where a line is meant to run the full width, such as a label in a table cell.

- **`viewfinder` has the corners of `viewfinder-line`.** Each of its four arms is a pixel longer, so a corner now reaches 6 pixels out instead of 5. The two are one pair, `fit-to-view` and `scan`, and `viewfinder-line` already had the longer arms. Side by side the shorter ones read as a smaller icon rather than the same frame with a line through it.

### Fixed

- **A slotted icon in `nldd-button` gets the size the button gives its own.** The button measures the icon it renders from `start-icon` in a span of `--_icon-size`, but anything you slot into `start-icon` or `end-icon` landed in a bare slot and kept whatever size it arrived with. That slot is where a mark that is not one of our icons goes, a third-party logo for instance, and every consumer had to size it by hand against a token they first had to find. The size now applies to the slotted element itself rather than to a wrapper around the slot, so a button with no icon at all still reserves no room for one.

## [0.8.84](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.83...v0.8.84) (2026-08-30)

### Highlights

- **`nldd-validation-list`, everything a value has to satisfy in one list.** A requirement you can state up front is an item with a rule (`minlength`, `maxlength`, `match` or `required`) and it checks itself while you type. One only a server can decide is an item without a rule, and the app names it in `unmet` on the control. `judging` switches the two modes: before a verdict the list states what the field wants, after one those hints are gone for good and what is left is whatever the value fails. What turns red is `invalid` on the control and nothing else, so a line never goes critical under a field that looks fine. Hints are off by default: a phone number does not need its format spelled out before anyone has typed, and a password does.

- **A timeline row can leave out its dot and stay part of the track.** `variant="none"` keeps the lane the row stands in and the status of the track running through it, so a group of rows under one step reads as one stretch instead of breaking the line. Each attribute answers one question now: `size` is the lane, `variant` what stands in it, `status` how far along you are. On the row that closes a track, `position="only"` leaves the line out altogether. See Breaking for the mapping.

- **The track lines carry the same ring as the dot, on their sides only.** The dot already read over the line running under it while the line ran straight into whatever sat beside it. A spread would have banded the top and bottom too and cut the track at every row, so two offset copies of the line paint the sides and nothing else.

- **Two icons.** `note` for what you scribble beside the work, where the `file-text` family is a document you file. `screwdriver-wrench`, aliased as `tools`, for the work itself rather than for a setting, which is what `gear` is and stays.

### Breaking

- **`error-message` on an input is now `unmet`, and there is no fallback.** It names the ids of the items a value does not satisfy, which is what an `nldd-validation-list` reads. Consumers replace the attribute wherever they set it, bound forms included: Angular's `[attr.error-message]` becomes `[attr.unmet]`. Nothing warns. `nldd-form-field` reads an attribute that is not there, so every message on the page silently stops appearing. One search and replace on `error-message`, minding that `error-message-ids` is a different, internal thing and keeps its name.

- **`nldd-form-field-error-text` is gone.** An error you have to fix is a requirement the value does not meet, so it belongs in an `nldd-validation-list` beside the requirements that state themselves. Migration is per field and the ids travel with the texts: `<nldd-form-field-error-text id="password-length">Must be at least 8 characters.</nldd-form-field-error-text>` becomes `<nldd-validation-item id="password-length" minlength="8">At least 8 characters</nldd-validation-item>`, and anything only a server can decide becomes an item without a rule, still named in `unmet`. Leaving the old element in place is worse than a blank: an undefined custom element has no shadow styles, so every message renders permanently. Search for the tag; nothing warns.

- **Validation texts are the requirement, not the instruction.** The same line does two jobs, a requirement up front and, once the field is judged, what is still wrong. So "Use at least 8 characters" becomes "At least 8 characters", "Pick at least one option" becomes "At least one option", and "Enter a valid company number (8 digits)" becomes "A company number of 8 digits". This touches every message a consumer has written; the examples are in `skills/nldd/SKILL.md`.

- **An empty `nldd-list` or `nldd-table` says nothing of its own.** `empty-text` and `empty-supporting-text` are gone from both, and with them the default `nldd-inline-dialog` they fed. What an empty list means is the app's to write: "no assets yet" and "nothing matched that search" are different sentences with different next moves. Measured in the two applications that lean on this system hardest: 324 of their 330 lists set neither the attributes nor the slot, so all of them fell back on the same Dutch "Geen items" in an English interface, while 62 inline dialogs stood beside those lists in the consumer's own markup because the slot was never found. Put an `nldd-inline-dialog` in `[slot="empty"]`, which already worked and is now the only way. Empty with that slot unfilled, both take themselves off the page rather than drawing an empty surface: on a boxed list that was a tinted bar with nothing in it, which reads as a skeleton that never loaded, and it made "nothing" look different per variant. They warn once in development instead, so a blank area becomes a question to whoever is building rather than a silence for whoever is reading. `nldd-menu` keeps its default: a filter that matches nothing is a state of the control, not content of the app.

- **`nldd-timeline-track-cell` splits `variant`, `minor` and `status` into `size`, `variant` and `status`.** `variant="dot|step"` set the dot and the lane at once, `minor` sat beside it, and `status="none"` took the dot away from a list of values that is otherwise about progress, so a row without a dot lost the lane it had to stand in. Map `variant="step"` to `size="md"`, `minor` to `variant="minor"`, and `status="none"` to `variant="none"` plus the status that fits. `size` is `sm` (16px) or `md` (24px), and a number fits in `md`.

- **`selected` on `nldd-tab-bar-item` is now `current`.** The name every other navigation component uses: `nldd-menu-bar-item`, `nldd-breadcrumbs` and, since 0.8.83, `nldd-list-item`. A bar that switches content still renders `aria-selected` and a `navigation` bar `aria-current="page"`, and it was that second mode where the old name was wrong. Rename one attribute per bar. The old one does nothing, and warns in dev. `nldd-document-tab-bar-item` keeps `selected`, because those are tabs over documents rather than routes.

### Added

- **A semi-bold row in the body type scale.** The weight primitive was already there, 550, between medium at 475 and bold at 600, but the composed `font` tokens stopped at three weights. All five body sizes carry `semi-bold` in all four line heights now, twenty tokens, so the scale has no gap to step around.

- **`--semantics-surfaces-ring-thickness`, one token for the gap around something that overlaps.** A badge over its anchor, an avatar over its neighbor, a timeline dot over its line, a step marker over its track: four components draw the same ring in the surrounding background so the shape in front stays readable. They took the value from two different primitives and called it two different things. The color stays in the components on purpose: it has to be the background actually behind the element, which they read from `--context-parent-background-color`, and a `var()` at token level would freeze against `:root`.

- **`invalid` is declared on every input.** Seventeen of the twenty-six did not have it, while the message was already appearing: `nldd-form` writes the attribute and an `nldd-validation-list` reads it straight off the control. It worked because something else reached in for it, which is the problem `error-message` had. It is deliberately not drawn on a checkbox, a radio button or a switch: a red ring around one box says that option is wrong, while the question is simply unanswered. Not drawing it is no reason to stay silent, so `aria-invalid` goes on the element assistive software meets, the same one `describedTarget()` already picks.

- **`nldd-form` marks a field invalid the moment the platform says so.** Without something joining `setValidity` and the attribute, a control whose validation list refused a value blocked the submit while nothing on screen said why. The browser already picks the moment, firing `invalid` on every failing control on submit, so the form listens in the capture phase. From that first verdict the mark follows the value both ways, and every field is judged at once rather than only the ones that failed. The native bubble goes with it: Safari put its own tooltip above the field carrying the text that already stood under it. Cancelling that event also cancels the browser's move to the first failing field, so the form makes it itself, once per round: without it a failed submit leaves focus where it was, which for anyone not looking at the screen is indistinguishable from nothing having happened. A reset takes the marks off again along with the values, because a reset fires no `input` and a field would otherwise keep a mark over a value the user just cleared.

- **`required` where it was missing.** `nldd-dropdown`, `nldd-search-field`, `nldd-combo-box`, `nldd-checkbox`, `nldd-switch`, `nldd-checkbox-field`, `nldd-switch-field`, `nldd-segmented-control` and `nldd-toggle-button-group` did not have it. On a choice group it goes to the items, where the platform reads it: one required radio makes the whole group required and the browser writes its own message in the user's language. Radio mode only, because the same attribute on a checkbox means that box has to be ticked and HTML has no way to say "at least one of these"; `aria-required` goes on regardless and DEV says that nothing enforces it. `nldd-number-field` and `nldd-stepper` stay without: their value defaults to 0, so an empty one does not exist there.

- **`pattern`, `minlength` and `maxlength` on the text fields.** No input had them, so consumers fell back on their own JavaScript for something HTML has done for fifteen years, blocking the submit included. They are on `nldd-text-field`, `nldd-password-field`, `nldd-search-field` and `nldd-combo-box`. The multi-line field gets the two lengths only, because HTML has no `pattern` on a textarea.

- **`width="fit-content"` on `nldd-date-field` and `nldd-time-field`.** Both hold room at their end for a validation icon, so the field does not resize the moment it turns valid or invalid. Where a field is never validated that room is a visible gap. `fit-content` keeps only the air the text needs and takes the full slot back the moment a validation state does arrive, growing at the trailing edge so the date stays where it was. Opt-in, because only the consumer knows whether a field is ever validated.

- **`type="form"` on `nldd-list`, for rows you fill in rather than walk through.** A row of a label and a field, a switch, a menu button, or a value you cannot change. Semantically the same as `list` and visually unchanged; what falls away is the keyboard of a list you walk through. No arrow navigation and no tab stop on the row: Tab goes straight to the controls, in source order. Rows that ARE actions contradict the type and warn in development. SwiftUI draws the same line between `List` and `Form`.

- **Escape, from a control back onto its row.** One level up, where Shift+Tab is one step back. It works wherever you are in the row and puts the arrow keys back in reach. It claims the key at exactly that one level: on the row it claims nothing, so Escape carries on to whatever holds the list, and a control showing a menu keeps the first press for closing that menu.

- **`line` on `nldd-timeline-track-cell`, for a step that opens a group.** A row that opens a group of its own is not the end of the going, so it drew an open track downward while there was progress below it. `line` names the halves you have covered; the other half is track still ahead, and `none` covers neither. It is about fill, not place: which halves are drawn stays with `position`, except that calling a half covered draws it.

- **An inline `svg` in the slot of `nldd-image`.** Only an `img` and a `picture` were styled to fill the media box, so a drawing landed there at whatever size it brought along. It gets the same reset now, without `object-fit`, which does nothing on an svg because its own `viewBox` does the fitting. A drawing gets the box, the ratio and the caption a photo gets, and keeps its own colors.

- **`no-tab` on six more components.** `nldd-link`, `nldd-checkbox`, `nldd-radio-button`, `nldd-switch`, `nldd-toggle-button` and `nldd-avatar` carry the property `nldd-button` and `nldd-icon-button` already had: `tabindex="-1"` on the control in the shadow root, so a container that runs its own focus can take it out of the tab order.

### Changed

- **The title of `nldd-toolbar-title` and `nldd-top-title-bar` is semi-bold instead of medium.** Both sizes of the toolbar title, and in the title bar both the plain title and the one step smaller title that carries a subtitle. The subtitles stay regular.

### Fixed

- **`required`, `pattern`, `minlength` and `maxlength` now stop a submit.** They are handed to a control inside the shadow root, and that control is not a member of the form around the component: the form sees the host, the host sees the control, and nothing joined the two. The form-associated mixin reports the control's verdict as the host's own now, which fixes every input that renders one. A group (`nldd-segmented-control`, `nldd-toggle-button-group`) and the editors have no such control and are unchanged. Two consequences: a form that used to go through with an empty required field now stops, and outside an `nldd-form` the browser shows its own bubble, the way it does for any form control.

- **A validation list and a native constraint no longer erase each other.** `setValidity` writes the whole set of flags at once, so whoever wrote last won: a list reporting its failing rule cleared the field's `required`, and the next render cleared the rule. Both go through `setCustomValidity` now, which the mixin keeps beside the native flags rather than in place of them. A plain native input answers to the same method, so a list outside this system's inputs still works.

- **A validation list keeps listening after its field is moved.** Taking the element out of the DOM and putting it back, which is what a consumer portalling a sheet to `document.body` does, takes the input listener with it. Reconnecting found the same control as before and concluded there was nothing to wire up, leaving the list reacting to nothing. It now also checks whether it still has an observer.

- **An empty `name` or `width` no longer reaches the DOM.** Every input carried `name=""` and half of them `width=""`, on every instance in every consumer app. Twenty-two components reflect them only when they hold something now.

- **The input of `nldd-number-field` keeps its minimum width.** Three rules hung on `:host([width])`, and that selector always matched, because an empty `width` reflected to the DOM. Underneath sat a real bug: the base rule gives the input a `min-width` and the always-matching rule overwrote it with 0, taking `hide-spin-buttons` down with it, which sets 80 pixels and got 0.

- **The description of a field reaches the screen reader.** It arrived at 3 of the 26 inputs, measured against the accessibility tree: the field wrote `aria-describedby` on the input in its own shadow root while the ids it named stood in the document, and an IDREF is looked up in the tree of the element that carries it. The elements themselves go through now, via `ariaDescribedByElements`, and a mixin hands the question down through a wrapper to the component that knows which element inside itself is the control.

- **The website title in `nldd-top-navigation-bar` is a 24 by 24 target.** WCAG 2.5.8 asks that of anything you click, and this one was 20 high on a phone and 23 at medium. The row around it was 24, but that came from padding on the bar, which does nothing for the target inside it. The title carries its own minimum now, in both directions and whether or not it links anywhere.

- **Avatars in a group overlap by a fifth of their diameter, whatever that diameter is.** The overlap was a flat 8 pixels: 29% of the avatar at size 28 and 8% at size 96, so the same component read as a tight stack at one size and a row of separate circles at another. A fifth is what 8 was at the default size of 40, so a group at that size looks exactly as it did.

- **A form section stands 24 pixels from its neighbors on both sides.** It carried padding, and padding does not collapse, so it added itself to the 16 the form already puts under the preceding child. It is a margin now: 16 and 24 beside each other are 24. On both sides rather than only above, because with a top margin alone the distance under a section depended on what happened to follow it.

- **The buttons of a form stand 24 pixels below it.** Also in a form without sections, where the actions used to be one more gap like everything else. The end of a form is the end, not one more question.

- **A section heading sits 8 pixels above its fields instead of 16.** It belongs to what is under it, and the same distance on both sides left it floating between the group above and the group below.

- **A form section spaces whatever you put in it.** Its children leaned on a rule that only recognized one field followed by another, so a button or a paragraph inside a section got no room and every caller added it themselves. The section uses the same rhythm as the form around it now, and asks whether something visible follows rather than what the thing is.

- **A field label sits four pixels above its control instead of three, in the flat type rather than the tight one.** Three was close enough to read as attached and far enough to look like a mistake, and the tight leading pulled a wrapping label onto itself.

- **One gap between everything in a form.** Two fields in a row used to sit ten pixels apart instead of sixteen, and it took two container queries and four `:not()`s to say so. It bought six pixels per pair, while a toggle group or a combo box stood ten pixels from the next label. A field, a section, a button, a paragraph: whatever follows another thing stands the same distance from it now, and a section or the buttons of a form stand a step further off. The three gap tokens are two, named after what they separate: `--semantics-forms-fields-gap` and `--semantics-forms-sections-gap`. `--semantics-forms-gap` and `--semantics-forms-gap-tight` are gone; nothing outside this package used either.

- **`nldd-form-section` no longer draws lines around itself.** A section carries a heading, and a rule above and below says the same thing a second time. What gave it away was the suppressing: no line on the first child, none between two adjacent sections, none on the last, and that last exception did not work, so every form with a submit button had a rule drawn right above that button. The padding stays and is what groups.

- **A `close` from an overlay stays with the overlay it came from.** `nldd-sheet`, `nldd-window`, `nldd-modal-dialog` and `nldd-popover` fired `close` with `bubbles: true`, so an overlay inside another one reached the listener on the one around it. A consumer binding `(close)` on the outer overlay got the inner one's close as well and tore down what was still open. The event no longer bubbles. Anyone checking `event.target` to work around this can stop.

- **Escape closes what is on top, and nothing behind it.** A combo box, a token field and anything on `nldd-popover` closed on Escape and let the same press travel on, so a sheet or window behind them went too. They stop the press the way `nldd-menu` already did. With nothing open they claim nothing, so Escape still reaches the sheet.

- **A list no longer takes the arrow keys out of a control in one of its rows.** The keys were claimed by whichever list they bubbled through. A combo box in a row lost its menu on ArrowDown, and a text field lost its caret on Home. The list stands down now while the key comes from a control the row holds; what the row IS keeps answering, since a link, button or segment is not a control it holds.

- **A list is one tab stop from the outside again.** The current row hands its controls a place in the tab order, and those places stayed handed out after focus left the list, so tabbing back in dropped you into the control you had left rather than on the row. Leaving the list parks them again.

- **The clear and picker buttons of a combo box sit in the middle again.** Both are wrapped in a plain block, so the wrapper took the height of the line box it inherited and the button hung at the top of it: centered in a story, high in an app whose body sets a taller line-height. They are flex now, like the file, time and date fields.

- **A row let go outside itself no longer stays lit.** `nldd-list-item` and `nldd-list-item-segment` showed the press on `pointerdown` and cleared it on a `pointerup` on the row, which is not where the event lands when you release off the row. The release is watched on the window now, for as long as a press is running.

- **`nldd-box` and `nldd-card` take the width they are given.** An `nldd-cell` lines its content up on the left rather than stretching it, so a box or a card inside one shrank to its content: in a narrow cell that came down to a single letter with the title running vertically. As a block that already happened, as a flex item it did not.

- **The scroll mode follows a split view that arrives late.** A consumer that renders its split view behind a condition, such as a loading state or an empty state, takes it away and puts it back. While it was gone the derivation said `root`, and the split view that comes back measures itself as what it already was, so it announces nothing: every pane kept scrolling as one document until a reload. A layer arriving or leaving now re-runs the derivation.

- **A bar in a sheet keeps its back button.** A split view hides the back button of a bar inside a pane, because the menu beside you is the way back. That hiding traveled down the whole pane, so a sheet standing in one lost the back button of its own bar. A sheet starts that context over.

- **The warning about a control a row cannot reach now fires, and names the control.** It ran while the list rendered, and a slotted custom element has its shadow root by then but has not rendered into it, so the check found nothing. It waits for the control to have rendered, runs again for rows added later, and reports once. It stays quiet where nothing is wrong: a segment, a disabled or negatively-tabindexed control, and anything the component hides itself.

- **Lit no longer reports an update scheduled after an update completed.** `nldd-list`, `nldd-list-item`, `nldd-collection`, `nldd-menu`, `nldd-menu-item` and `nldd-navigation-split-view` set state from `firstUpdated`, from the first `slotchange` or from `updated`, which is a dev-mode warning on every page holding a list or a menu. What the first render needs is read from the light DOM before it now, and what can only be read afterwards is set out of the update cycle.

- **A branch row that starts collapsed no longer warns.** The row reads an absent `expanded` as collapsed and emits `aria-expanded="false"`, so the warning asked for something that was already there. The warning about `slot="children"` outside a `type="tree"` list stays, and reports once per row instead of on every change.

## [0.8.83](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.82...v0.8.83) (2026-08-20)

### Highlights

- **`nldd-text`, a component for body text.** New, and the one piece of typography that had no component: every line that is not a heading and not a block of prose. It offers `size` (xxs through lg), `weight`, `line-height`, `color` and `horizontal-alignment`, all of them names for what the token scale already holds, so it cannot invent typography. Color follows the content channel a row, menu or table sets, so a line travels with the row it sits in. Reach for `nldd-title` for a heading, `nldd-rich-text` for prose with its own rhythm.

- **Every list answers to the arrow keys, and a row may hold more than one control.** One list now behaves like the next: ArrowUp and ArrowDown walk the rows there is something to do with, Home and End jump to the ends, and the list as a whole is one tab stop. Within the current row Tab walks its segments and the controls in its cells, while those same controls in the other rows stay out of the tab order. Two types mean something else by the same keys, and you can see which before you touch one: a `listbox` runs its keyboard from its search field, and a `reorderable` list moves rows.

- **`current` beside `selected` in a list row.** `current` is the row you are on, `selected` a row you picked, and a list can show both. At rest they look the same, so existing lists do not change. The difference shows when focus is in the row: only the current row takes the accent fill, and it does so from a nested `nldd-list-item-segment` too. Row states now sit on the same ladder as button states, with a rest, hover and press step for each, under the names the buttons already use. Seven tokens more.

- **A color the system does not know, on a badge and an icon.** Some colors are not a category but a fact: the jacket of a cable is blue whatever the house style does. `custom-color` on `nldd-badge` and `nldd-icon` takes any CSS color value and wins over `color`, so the vocabulary of `color` stays closed and one search shows where an app steps outside the palette. On the badge, what sits on the color turns white or black, whichever contrasts better.

- **Thirty icons added, three redrawn.** Added: `cpu`, `gpu`, `memory-chip`, `psu`, `pci-card`, `transceiver-module`, `rack-server`, `rack-servers`, `external-hard-drives`, `ssd-hard-drive`, `external-hard-drive`, `network-switch`, `kvm-switch`, `power-plug`, `lightning`, `snowflake`, `boxes-3`, `clipboard-bullet-list`, `kanban-columns`, `printer`, `shield-arrow-right-arrow-left`, `waving-crossing-lines`, `circle`, `circle-circle`, `minus-circle`, `circle-light`, `circle-circle-light`, `check-mark-circle-light`, `clock-light` and `slash-circle-light`. Redrawn: `shield`, `shield-check-mark` and `shield-lock`.

### Breaking

- **`database-disabled` and `database-unavailable` are now `disabled-database` and `unavailable-database`.** The set puts the state in front everywhere else: `new-namespace`, `no-priority`, `checked-small`. Those two trailed it, and were the only aliases that did apart from the `-light` weights, which name the drawing rather than a state. Both still point at `cylinder-split-slash`. Consumers on an old name change one string.

- **`nldd-list-item-action` is now `nldd-list-item-segment`.** The component was not always an action: without `href`, `button` or `checkbox`, and inside a listbox, it renders as a plain container. What it always is, is a piece of the row with its own hit area and its own fill, which is what the docs had been calling it all along. Consumers rename the element and the import path, and the attributes stay the same. The host classes follow: `has-leading-segment` and `has-trailing-segment`.

- **Every list answers to the arrow keys, and `arrow-navigation` is gone.** Whether the arrow keys work is what a reader may assume about every list, not a setting per list, and as a setting it was unknowable from the outside. Consumers drop the attribute. Leaving it in does nothing, and warns in dev.

- **`nldd-box` paints with `background`, like every other surface.** The attribute was `variant`, which in this system is the word for what a component is, not for which surface it draws. `nldd-app-view`, `nldd-page`, `nldd-split-view-pane` and `nldd-card` all call that `background`. So `variant="base|tinted|critical"` is now `background="base|tinted|critical"`. One thing to know: a box starts on `tinted` where a card starts on `base`, because a box stands out from the page and a card sits on it. Consumers change one string per box.

- **The plus badges are named after what they make.** `add-namespace` is now `new-namespace`, `add-k8s` and `add-kubernetes` are `new-k8s` and `new-kubernetes`, and `add-text-document` is gone in favor of `new-text-document`. A namespace, a cluster and a document are made, not added. `add` stays for putting something that exists into something else, which is why `add-plugin`, `add-user`, `add-location` and `add-emoji` are unchanged. Consumers on an old name change one string.

### Added

- **Eighteen icons for a data center: the hardware and the network.** `cpu`, `gpu`, `memory-chip`, `psu`, `pci-card`, `transceiver-module`, `rack-server`, `rack-servers`, `external-hard-drives`, `ssd-hard-drive`, `external-hard-drive`, `network-switch`, `kvm-switch`, `power-plug`, `lightning`, `snowflake`, `waving-crossing-lines` (`network-patch-mapping`) and `shield-arrow-right-arrow-left` (`firewall`), with the aliases `server`, `servers`, `memory`, `ram`, `processor`, `power`, `cooling`, `airco`, `hard-drive`, `nic`, `network-interface-card`, `sfp` and `energy`. Two are named after what they draw rather than what they came in for: `network-switch`, because `switch` on its own is the verb, and `snowflake`. `arrow-left-right` gets that verb as an alias: `switch` and `swap`, for moving between two things. There are two racks: `rack-servers` drawn flat on for a diagram, and `rack-server` at an angle for a row, where three stacked bays turn into three stripes. `server` points at the angled one, `servers` at the flat one. `waving-crossing-lines` draws the runs themselves, sweeping from one side to the other and crossing on the way, rather than the nodes they connect, which is what a patch panel looks like from the front. Two of them are a pair: `external-hard-drive` is one unit, `external-hard-drives` the stack of three, aliased `storage`. The firewall shield carries the traffic it filters, two arrows passing each other, so it says what it does instead of only saying "safe".

- **Eight icons for getting things done.** The three task states read as one series: `circle` for to do and `circle-circle` for doing, beside the `check-mark-circle` the set already had, aliased as `to-do`, `doing` and `done`. `minus-circle` is in the set as well: the same ring with a bar across it. `kanban-columns` draws a board of work in columns (`kanban`), and `circle-grid-2x2-top-left-check-mark` gets the alias `all-tasks`. `circle` doubles as `no-priority`: the same ring as `low-priority` through `high-priority` with nothing in it, so that column keeps reading as a count from zero up. Four of the state icons come in a light weight drawn for 32 pixels: `circle-light`, `circle-circle-light`, `check-mark-circle-light` and `clock-light` keep the 2-pixel line on a 32 view-box instead of a 24 one, so the line stays 2 pixels at the size they are drawn for rather than growing to 2.7. Use them where a state icon leads a row at 32, and reach for the regular set below that. Aliased as `to-do-light`, `doing-light` and `done-light`.

- **Four icons outside those two groups, and one alias.** `boxes-3` for a stock of things you own (`inventory`), `clipboard-bullet-list` for that same list read as a checklist (`inventory-alt`), `printer` for printing (`print`), and `slash-circle-light` in the same light weight as the state icons (`blocked-light`). `brackets-ellipsis` gets the alias `namespace`, the meaning the brackets with the ellipsis carry wherever the console uses them.

- **`color="inherit"` on `nldd-badge`.** Fill with the content color around it (`--context-content-color`, otherwise `currentColor`), the meaning it already has on `nldd-avatar`, so a badge travels with the line it sits in.

- **`disabled` works on a row and on a link.** A segment could be switched off and a row could not, while a row can just as well be the button or the checkbox. A `button` or `checkbox` row takes the real off state and dims. A link gets `aria-disabled` and a blocked click, because an anchor cannot be switched off the way a button can, and that goes for a link segment as well: there `disabled` used to do nothing at all. Hover and press do nothing there, and the arrow keys skip it: a disabled control is not focusable, so a stop there would swallow the key. That already applied to a disabled segment, so a row whose only segment is off is no longer a stop either.

- **A `current` segment makes its whole row current.** A row built from segments has no link of its own, so `aria-current="page"` belongs on the segment that holds the link. The row reads it off its own segments and paints itself, so it is written once. Reading, not writing: the attributes stay the consumer's. `current` also appears in the controls of `nldd-list-item` and `nldd-list-item-segment` now.

- **A ticked row is painted, the same as a ticked segment.** A row that is the checkbox itself took no fill, so the same list looked different depending on where the tick sat. A ticked row is a row you picked, so it paints what `selected` paints, with the same hover and press steps. Only together with `checkbox`.

- **A segment stays lit while what it opened is on screen.** `expanded` on a segment set `aria-expanded` and turned a chevron, but left the segment looking untouched, so a menu hanging off one row floated over the list without saying which row it belonged to. It now paints the same fill as a picked row (`--components-list-item-is-expanded-background-color`, two steps above hover), and after the hover rule, so the pointer cannot dim it while the menu is open.

- **`no-tab` on `nldd-button`.** The same property `nldd-icon-button` already had: take the button out of the tab order (`tabindex="-1"` on the button in the shadow root) because a container around it manages focus itself. An `nldd-list` sets it on the buttons in the rows that are not the current one. Mouse and script still reach the button.

- **Enter follows the row in a tree.** It activates the row's own link or button, or on a branch built from segments the first one that is not the chevron. Space folds, the same as Left and Right. Enter used to fold, so a branch you could reach with the arrow keys could not be opened without hunting for a segment with Tab.

- **`readonly` on `nldd-combo-box`.** The value stays readable and submits with the form, and the control that would change it is gone rather than dimmed.

- **`keyboard` and `enter-key` on the text fields.** They set `inputmode` and `enterkeyhint`, so a phone shows the right keys and the right label on the return key.

### Changed

- **`inbox` is now `tray`, and a set of aliases moved with the way the set names things.** The file says what it draws, a tray with a slot, and `inbox` stays as the alias for what it is used for. New aliases: `time-light` on `clock-light`, `locked-database` on `cylinder-split-badge-lock`, `checked-text-document` on `file-text-badge-check-mark`, `companies` on `apartment-building-2`, `add-extension` and `add-module` on `puzzle-piece-badge-plus` (the plain piece already answered to all three words, the plus badge only to `plugin`), and the directory vocabulary is carried through the folders it was missing from: `new-directory`, `folders`, `directories`, `open-folder` and `open-directory`.

- **The three shields are redrawn on one silhouette.** `shield`, `shield-check-mark` and `shield-lock` shared a pointed crest built from arcs, and now stand on the same flat-topped, rolled-edge shield as `shield-arrow-right-arrow-left`. That shield is wider at the top and flatter, and that is the reason for it: more fits on it. A check mark, a lock or two arrows passing each other need room, and on a pointed crest such a figure runs into the slanted edges. Four shields that differ only in what they carry, rather than a family that splits the moment a fourth arrives.

- **A read-only field takes its controls away instead of dimming them.** A dimmed control invites a click that does nothing. The field keeps its value and its label, and drops the spinner, the picker and the clear button.

- **A subtitle in `nldd-title` is one step larger.** It sat two steps under the title, which read as a caption rather than as the line that belongs to it.

### Fixed

- **The text on a colored fill is picked on luminance now, and clears 4.5:1.** `--semantics-content-contrast-color` decided between black and white on OKLCH lightness, which is perceptual and parts ways with the luminance WCAG measures, so a saturated mid blue got white text at 3.68:1. The threshold is now the relative luminance where black and white give the same contrast, Y = (sqrt(21) - 1) / 20, which makes the picked color at least 4.58:1 whatever it lands on. Where the browser has `contrast-color()`, that answers instead. This reaches every component that puts content on a fill it was handed: `nldd-badge`, `nldd-avatar`, `nldd-step-indicator`, `nldd-keyboard-shortcut` and the timeline cell.

- **Switching a row off now moves the tab stop with it.** A row that carried the list's single tab stop kept it after `disabled` landed on it, so Tab reached a row that answers to nothing. The arrow keys already skipped it, and an unrelated change happened to repair it, which is the worst kind of bug: it fixes itself while you look at it. The row re-runs the roving when its own `disabled` changes, and the list watches the attribute too.

- **A read-only combo box no longer announces a list it cannot open.** The picker button and the menu were already gone, but the input kept `role="combobox"` with `aria-haspopup="listbox"`, `aria-autocomplete` and `aria-expanded`. It is a text field with a value in it, and it now says so.

- **`color="inherit"` on a badge or an avatar could paint white on white.** The fill came from the content channel around it, while the contrast flip that decides between black and white text read the inherited `color`. Those are the same value in most places, so it went unnoticed until a row set the channel to white over dark text: the badge then took a white fill and, from the dark inherited color, white text as well. Both components now set their own `color` to the fill first, the way `custom-color` already did, so the flip is computed against what is actually painted.

- **An overlay is where the app's layout context ends.** A sheet or dialog inherited the app's scroll mode, so a short page inside an overlay could float its sticky footer mid-screen. An overlay now starts its own context.

## [0.8.82](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.81...v0.8.82) (2026-08-11)

## [0.8.81](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.80...v0.8.81) (2026-08-11)

### Highlights

- **Three things a form did by itself, given back.** Enter in a single-line field submits the form again, a click on a field's label moves focus into the control, and the field's label arrives there as its accessible name. Plain HTML gives you all three for nothing, and all three stop at a shadow boundary: `<label for>` does not cross it, an IDREF does not resolve across it, and neither does form ownership. So the control has to be handed what the platform can no longer reach it with, which is what `nldd-button type="submit"` already did from the other side. What made it worse was the compensating: `nldd-form-field` recognized an input by an implementation detail that 8 of the 24 happened to have, so for the rest the name reached nobody and a screen reader announced an unnamed field. It now asks instead, and an input says `static isFormInput = true`.
- **A toolbar that had stopped watching.** Rename something and the control showing that name gets narrower, but the space stayed reserved and an item pushed into the overflow menu stayed there. It guessed which attribute meant "wider" and watched only its own width, not its children's. It now watches what the children actually take.
- **Eight new icons for version control.** `git-branch`, `git-commit`, `git-compare`, `git-fork`, `git-merge`, `git-pull-request`, `git-pull-request-closed` and `git-pull-request-draft` draw the commit graph the way a code forge already draws it: dots on a line, a line that splits off, a line that joins back. The closed request carries a cross and the draft one a dashed stem, so three states of the same request stay one family. Their names say what the icon means rather than what it shows, which is the exception in this set. A dot on a line says nothing outside a repository. The prefix is not decoration either: it keeps `branch`, `fork` and `merge` free for the branch, the cutlery and the junction that may still turn up.

### Added

- **Icons** — `git-branch`, `git-commit`, `git-compare`, `git-fork`, `git-merge`, `git-pull-request`, `git-pull-request-closed` and `git-pull-request-draft`. No aliases: these names are the functional ones.

### Changed

- **`point-bottom-left-to-point-top-right-s-curve-path` is redrawn.** Its two end points are a size smaller: the disc goes from 8 to 7 pixels across and the dot inside it from 4 to 3, with the ring around it still 2. That is the node the new `git-*` icons draw, so a route and a commit graph now sit at the same weight.

### Fixed

- **A click on the label of `nldd-form-field` now reaches every input.** It reached about half of them. The label focuses the slotted element by hand, because a `<label for>` cannot cross a shadow boundary, and that only lands somewhere when the element is a native control or carries a `focus()` of its own. Ten did not: `nldd-dropdown`, `nldd-checkbox`, `nldd-checkbox-field`, `nldd-radio-button`, `nldd-radio-button-field`, `nldd-radio-button-group`, `nldd-segmented-control`, `nldd-stepper`, `nldd-toggle-button` and `nldd-toggle-button-group`. Each of them now delegates focus to the control it wraps, so `el.focus()` also works on its own, without reaching into shadow DOM. A group sends focus to the chosen option and falls back to the first one that is enabled, which is where the keyboard puts you when you tab in. Nothing gained a `tabindex`, so no component became an extra tab stop. Reported in [#188](https://github.com/NederlandseDigitaleDienst/design-system/issues/188).
- **The label of `nldd-form-field` reaches the control as its accessible name.** It reached 8 of the 24 inputs. A label in a shadow root cannot point at a control in the consumer's light DOM, because `for` and `aria-labelledby` are IDREFs and an IDREF only resolves inside its own tree, so the name has to be handed over. Which channel to hand it through is a question about the control, and the field was answering a question about the element kind instead: it looked for `inputId`, an implementation detail of 8 of them, and put `aria-label` on the host of all the rest. A host is not the control, so for 10 inputs the name reached nobody and a screen reader announced an unnamed field. It now asks whether the control accepts `accessible-label`, the naming channel of this system, and hands it there. `nldd-dropdown`, `nldd-radio-button-group` and `nldd-stepper` gained that attribute, so the whole set has it. A stepper without one keeps its generic "adjust the value" fallback. `nldd-radio-button-group` also warns in DEV when it has neither `accessible-label` nor `accessible-labeled-by`, which its two sibling groups already did. A group inside a labeled `nldd-form-field` is named by the field, so the warning is left for the case that really has no name.
- **A name you set closer to the control wins.** The rule that fell out of the fixes above, now in one place: an `aria-label` on a slotted `<select>` beats the `accessible-label` on the `nldd-dropdown` around it, which beats the caption of the `nldd-form-field` above that. Every layer fills a gap and takes back only what it wrote itself. Without that second half a component read "I have no name to give" as "remove the name that is there", which is how naming a `<select>` directly, the way `nldd-dropdown` documents it, quietly stopped working. The same slip sat in `nldd-radio-button-group`, `nldd-toggle-button-group` and `nldd-segmented-control`: an `aria-label` you put on the group was stripped on the first update.
- **A field without a label of its own no longer wipes the name you set.** `<nldd-form-field><nldd-text-field accessible-label="Zoeken"></nldd-form-field>` came out nameless: the field removed `accessible-label` and `aria-label` whenever it had no label to put there, including the one you wrote. It now takes back only a name it wrote itself.
- **`nldd-checkbox-field`, `nldd-radio-button-field` and `nldd-switch-field` keep their own label.** They carry a visible label that already names their control, so the caption above them is not their name and never overwrites it. A caption over a group could not say which box it meant anyway.
- **Enter in a single-line field submits the form again.** The browser does this by itself and calls it implicit submission, but only for a control that has a form owner. The real `<input>` of an nldd field sits in a shadow root, and form ownership does not cross that boundary, so there was no form to submit and pressing Enter did nothing. The field is form-associated through ElementInternals, which does know the form, and the behavior is handed back over that connection. It is what `nldd-button type="submit"` already did from the other side, so pressing the button worked and pressing Enter did not. `nldd-text-field`, `nldd-password-field`, `nldd-number-field`, `nldd-date-field` and `nldd-time-field` submit; `nldd-multi-line-text-field`, `nldd-text-editor` and `nldd-code-editor` do not, because there Enter makes a line. A field that uses Enter for something keeps it: an open date picker chooses a date, `nldd-token-field` commits a token, `nldd-search-field` searches, and only an Enter none of them acted on reaches the form. The rule the specification puts around this is reproduced too, so without a submit button a form with more than one such field stays put. An Enter that behaves differently inside this design system than outside it is worse than one that does nothing.
- **`nldd-toolbar` measures again when a control changes width.** Rename something and the control showing that name gets narrower, and the toolbar kept the old width reserved: space stayed empty and an item that had been pushed into the overflow menu stayed there until you resized the window. It watched for the wrong thing. Its mutation observer saw the `text` change and filed it under "a visible control changed, no toolbar work needed", which holds for a `selected` on a segmented control and not for the label of a button. Its resize observer watched only the toolbar itself, so a child that shrank while the toolbar stayed the same width told it nothing. It now watches how wide the children actually are, which also covers the reasons no attribute filter catches: a font that finishes loading, or your own CSS.
- **The handle of `trash` is a loop again.** It went solid black in 0.8.80, when `fill-rule="evenodd"` was optimized away and the drawing stayed as it was. Rather than putting the attribute back, the hole is now drawn against the outline instead of along with it, which is what the icon style guide asks for and what makes it hold under the default fill rule. It survives the optimizer either way now, and that is the point: the attribute was a promise the drawing did not keep on its own. `flag` and `exclamation-2-circle` lost the same attribute in that release and render identically with or without it, so those were left as they are.
- **An `nldd-menu-item` carries a menu role only inside a menu.** `menuitem` is a promise about what surrounds you, and an item on its own cannot make it true. It said it anyway, which matters in the one place the package puts a menu item outside a menu: the declaration in the `overflow` slot of an `nldd-toolbar-item`, which the toolbar clones into the real overflow menu when it collapses. The declaration stays behind in the light DOM, hidden, and rendered a full `role="menuitem"` with no menu around it. axe-core reports that as `aria-required-parent`, so a consumer following the toolbar documentation got a critical finding in their own accessibility run. Nobody met that item, since it is not rendered, but semantics that are only accidentally invisible are still wrong. The item now waits to be claimed by a menu, and `aria-checked` waits with it. The clone in the real menu is claimed there, including when it arrives while the menu is already open. Reported in [#190](https://github.com/NederlandseDigitaleDienst/design-system/issues/190).
- **`nldd-form-field` asks which of its children is the input, and looks inside a wrapper.** It took the first child that was not a help or error text and treated that as the field, so wrapping your input in a `div` or an `nldd-container` for layout sent the id, the accessible name and the error wiring to the wrapper. The field itself was left unnamed, and nothing about that was visible on screen. Every input now carries `static isFormInput = true` and the field goes looking for the first child that says so, through a wrapper if it has to. Asked rather than guessed, because half the package accepts `accessible-label` and reading that as the signal would let an `nldd-tag` beside your field be mistaken for the field. Finding nothing is a real answer: it wires up nothing and says so in DEV, naming the field by its label. A field that holds more than one input is untouched, so a radio group whose last option is "Anders" plus the text field that appears with it stays one question: the first input carries the caption and the ones after it name themselves. A consumer with an input of their own sets the same static, or names the control themselves.
- **The label of `nldd-form-field` no longer pretends to be a control label.** `_focusInput` carried an exception that skipped `preventDefault` for checkboxes and radios, to protect a native toggle. There is no such toggle to protect: the label has no `for` and does not wrap the control, so the platform sees it as labeling nothing. The exception did nothing and the comment described a relationship this component deliberately does not have. A field caption moves focus, and never ticks a box, because every checkbox carries its own label and a caption over a group could not say which one it meant.

## [0.8.80](https://github.com/NederlandseDigitaleDienst/design-system/compare/v0.8.79...v0.8.80) (2026-08-10)

### Highlights

- **`nldd-notification`, a new component.** A short message that arrives over the interface and leaves on its own, where `nldd-banner` stands in the page and stays. It places itself: write it where it belongs in your code and it moves to one shared region, top right from md and full width across the top below that. Nothing about the position is settable, so notifications from anywhere in an application land in the same place and stack in the same order. The surface stays neutral and only the icon carries the color, because four colored panes floating over an interface shout. More than one is a deck rather than a list: the newest is in front and readable, the older ones peek out below it, and a burst of messages takes the room of roughly one. Pointing at the deck spreads it a little, the only hint that there is more there; clicking it or tabbing into it lays the whole deck out, and clicking or tabbing away puts it back. Only the front counts down, and only while the deck is closed, so nothing disappears from under the message you are reading, and each one that leaves brings the one behind it forward. A `critical` one never leaves on its own, which is also what keeps this inside WCAG 2.2.1. The clock pauses while you point at it or while focus is inside, and resumes where it left off. At most 2 actions, under the text rather than beside it, so they do not fight the dismiss button for the same corner.
- **`nldd-file-field`, a new component.** A file picker that reads as one control: a button flush in the corner of a tinted surface, the chosen file beside it, and a cross to clear it again. The surface deliberately does not look like an input field, because a border with field semantics promises you can type into it and here you can only press a button. Several files are summarized rather than listed, with one cross that clears all of them: every pick replaces the whole FileList, so a cross per file would promise an edit the platform does not support. A page that does want to show them renders its own list from the `File[]` in the change event. There is no `value`: browsers forbid setting a file input's value, so a file cannot be preselected.
- **`nldd-avatar-group`, a new component.** Several avatars as one group: overlapping, each with a ring in the surface color so they stay apart where they meet. The size applies to the whole group and is imposed on the avatars, a slotted `img` included, so the row stays on one line whatever a consumer hands it. The row is stacked from the left, so the first avatar is the whole one. With `max` only that many are shown and the rest go behind a `+N` button that opens the names it hides — exactly those, because that is what the number promises. The button is lighter than an avatar, because it is the one disc holding no face.
- **`nldd-avatar` can show its name as a tooltip.** An avatar shows no text, so without one the name is readable by assistive software and by nobody else. On by default, mirroring `nldd-icon-button`; `tooltip-timing="never"` turns it off, and a `decorative` avatar shows none at all, because there the name already stands beside it as text.
- **`nldd-badge` can pulse.** A ring grows out of the badge and fades, for something happening right now: a live connection, an outage in progress. It borrows the badge's own shape and color, so it works on a dot as well as on a counter, and it sits behind the content without touching layout or hit area. Motion turned off means no ring.
- **Four new icons.** `ship-wheel-badge-plus`, `puzzle-piece-badge-plus` and `brackets-ellipsis-badge-plus` are the ship's wheel, the puzzle piece and the brackets with a plus in the corner: adding a cluster, installing a plugin, making a namespace. The badge sits where a badge sits on every other icon in the set, so the thing itself stays recognizable and the plus only says what you are about to do with it. `seal-star` is that same seal as `seal-check-mark` with a star in it: where the check mark says something was verified, the star says something is the organization's own. Also reachable as `add-kubernetes` / `add-k8s`, `add-plugin`, `add-namespace` and `brand`.

### Breaking

- **`nldd-box` draws its surface from one attribute.** `background="tinted|base"` and `variant="default|critical"` were two attributes for three states, and `critical` silently overruled `background`, so `background="base" variant="critical"` was a spelling whose first half did nothing. It is now `variant="tinted" | "base" | "critical"`, with `tinted` the default. Rename `background="base"` to `variant="base"`, drop `background="tinted"` (it is the default), and leave `variant="critical"` as it is. `variant="default"` becomes `variant="tinted"`.
- **`nldd-list` does the same.** `background` only ever applied to `variant="box"` and did nothing under `simple`, which the documentation had to say out loud. The three states are now values of one attribute: `variant="simple" | "box-tinted" | "box-base"`. Rename `variant="box"` to `variant="box-tinted"` and `variant="box" background="base"` to `variant="box-base"`. Each value says what you get, so nobody has to know which fill `box` defaulted to.
- **`no-dividers` is now `dividers`, and it can also say `on-touch`.** A pointer has the hover highlight to tell one row from the next, and a finger has nothing, so the line earns its place in the one case and is clutter in the other. That is a third state, and a second boolean beside `no-dividers` would have been the same two-attributes-for-three-states knot as above. It is now `dividers="always" | "on-touch" | "never"`, with `always` the default. Rename `no-dividers` to `dividers="never"`. `on-touch` hides the lines and brings them back under `(pointer: coarse)`, so a consumer no longer routes a viewport signal of its own into the list for this. Width was the wrong signal anyway: a narrow window on a laptop is still a mouse.
- **`nldd-code-viewer` merges its two as well.** Same split as the two above: `background` applied only to `variant="box"` and the controls panel had to hide it the rest of the time. It is now `variant="box-tinted" | "box-base" | "simple"`, with `box-tinted` the default. Drop `variant="box"` (it is the default), rename `variant="box" background="base"` to `variant="box-base"`, and leave `variant="simple"` as it is.
- **The `actions` slot of `nldd-title` is now `end`.** A title's trailing slot is a place, not a kind of content: a button fits there, and so do a menu, a status badge and a version number. Naming it after actions made every non-action in it read as a mistake. Rename `slot="actions"` to `slot="end"` on whatever you put beside a title. The `actions` slot of `nldd-banner`, `nldd-inline-dialog` and `nldd-modal-dialog` keeps its name: those really are action areas.
- **The transport icons carry a `media-` prefix.** `play`, `play-filled`, `pause`, `pause-filled`, `stop`, `stop-filled`, `play-pause` and `play-pause-filled` are now `media-play` and so on, joining `media-backward` and `media-forward` which already had it. The old names keep working as aliases, so nothing breaks; they are simply not where the family lives any more.
- **`nldd-byline` is now `nldd-identity`.** Same component, a name that says what it shows: a person or a group of people with their name and a supporting line, wherever that is useful, rather than only under an article. Rename the tag, the class (`NLDDByline` becomes `NLDDIdentity`) and the import path (`content/byline/byline.js` becomes `content/identity/identity.js`).
- **`nldd-identity` hands more than one avatar to `nldd-avatar-group`.** One avatar can still be slotted bare and gets its size from identity; from two on, wrap them: `<nldd-avatar-group slot="avatars">…</nldd-avatar-group>`. The group owns the overlap and the ring, which identity used to draw itself, so both components say one thing each.
- **`nldd-box` no longer has padding of its own.** It draws the surface and nothing else, exactly as `nldd-card` already did, so one component owns the inset wherever it is used. Wrap what is inside in an `nldd-container` and let that set it: `<nldd-box><nldd-container padding="16">…</nldd-container></nldd-box>` reproduces the old look. Without it, content now sits against the border. The token that held the old value, `--components-box-padding`, is still there as the reference for what "16" means here.

### Added

- **`nldd-timeline-track-cell` knows a track of one.** `position="only"` leaves out the line on both sides, where `first` and `last` each leave a stub sticking out of a dot that connects to nothing. A history that holds a single event is a normal thing to draw, and it should look like one event rather than like the top of a list that never came.
- **`nldd-toolbar-title` can be a link.** `href` (with an optional `target`) turns the mark and the name into one link, for the place this window belongs to: in an application toolbar that is usually its own start page. It keeps the text color and draws no underline, because the name of the window you are in is not somewhere you send people away to; the focus ring is the only state it carries. The `action` slot stays outside the link — a control inside a link is a control you cannot reach without following the link.
- **`nldd-toolbar-title` has a `media` slot.** A leading image before the title: a logo, a product mark, a file-type icon that says what kind of document this is before you read which one. The mirror of the `action` slot at the other end, named after the place rather than after one kind of content. Its height is capped to the title group so nothing a consumer hands over can stretch the row; which size to draw within that is theirs, since a file icon and a logo do not want the same one. Without `text` the media stands alone and is the only thing naming the window, so give it a name of its own — an `alt` on an image. An `nldd-icon` will not do there: an icon is decoration and says nothing. The space around media and action is a gap on the title itself rather than a margin on what you slot in, so a consumer's own margin reset cannot quietly close it.
- **`nldd-badge` can be decorative.** A dot beside the word it stands for used to announce itself as "Notificatie", because a badge without text falls back to that label. With `decorative` it leaves the accessibility tree, the way `nldd-avatar` already could, so the color speaks with one voice instead of two. Use it whenever the text next to the badge already says what the color says.

### Changed

- **`nldd-badge`, `nldd-tag` and `nldd-token` now each say what they are for and point at the other two.** The tag documentation used to offer itself for "categories, statuses or metadata", which is how statuses ended up as tags. The line between them is who decides what it says: a badge is a state or a count the system keeps, a tag is a trait someone assigned, and a token is self-contained data the user handles, the only one of the three you can operate. Worth holding your tags against it.
- **The divider of `nldd-list-item` starts at the first text or title cell by default.** It used to do that only when the row opened with an icon or something else of glyph size; a row that opened with spacers, a leaf in a tree for instance, got a line across the full width. The line now lands on the words rather than on whatever came before them, so rows of different shapes line their dividers up with each other and the dividers of a tree indent along with it. Text inside an `nldd-list-item-action` counts. A row without a text or title cell keeps the full content width, and `divider-start` on an earlier cell gives that back too.

### Fixed

- **`nldd-banner` breaks a word that does not fit.** A banner carries text it did not write: a server message, an identifier, a URL. One token longer than the banner is wide ran past the edge and was clipped, taking the rest of the sentence with it. A word that cannot fit on a line of its own is now broken instead of lost.
- **`nldd-title-cell` balances its title over the lines.** It held `text-wrap: pretty`, which only keeps a single word off the last line. A title is a handful of words, and there `balance` is the rule that matters: a two-line title becomes two halves instead of a full line plus one word. `nldd-text-cell` keeps `pretty`, because a cell of running text is exactly what that rule is for.
- **An anchored `nldd-top-title-bar` hides its own title from assistive technology.** `collapse-anchor` points at the heading the bar's title swaps in for, so the two carry the same words on purpose: sighted readers see one at a time, but once you scrolled past the heading a screen reader found the title twice. The title group is now `aria-hidden` whenever the bar is anchored. Without an anchor nothing changes, because there the bar's title is the only one there is. So anchor at the heading itself, not at some other element that happens to sit at the right height.
- **`nldd-popover` says no to a content-based width instead of collapsing.** `width="fit-content"` (and `auto`, `min-content`, `max-content`) produced a popover of exactly zero pixels: the popover is an inline-size query container so slotted components can adapt to it, and containment is precisely the rule that forbids a box from taking its width from its own content. Such a value is now ignored, the popover keeps its default width, and in DEV it says so.
- **The time and date pickers no longer show a hover state on touch.** Touch reports a hover after a tap and holds it until you touch something else, so a time or a day stayed lit long after you picked it, and a finger dragging the time list lit whatever it passed. The hover now applies only to pointers that can really hover.
- **`nldd-badge` no longer writes `max="99"` on every instance.** The default was reflected to the attribute, so every badge in the DOM carried a number nobody had set. Only a `max` you set yourself shows up now.
- **The confirm button in `nldd-time-field` uses the default button style.** It stood on `neutral-base`, which made the one button in the time picker look unlike the same button everywhere else.
- **An annotation that opens the document no longer keeps a CPU core busy.** `nldd-text-editor` marks each annotation edge with an invisible widget and asks CodeMirror for the caret rectangle of the text right before it, so the caret beside a widget keeps the height of the line it sits on. At the very start of the document there is no such text, and the editor ended up asking that widget for its own position: the measure loop never settled and spun a core for as long as the editor lived. The annotation itself rendered fine, which is why this stayed invisible. It now falls back to the widget's own rectangle, the same fallback the caret already used at guarded edges.
- **`nldd-top-title-bar` now waits for a `collapse-anchor` that renders late.** A page that only draws its title once its data has arrived had no anchor when the bar connected, and the bar gave up looking: it never collapsed, so a `text` meant to appear on scroll never did. It now watches for the id and connects the moment it shows up.

## <small>0.8.79 (2026-08-07)</small>

* chore(deps-dev): bump @semantic-release/changelog from 6.0.3 to 7.0.0 (#178) ([b4f7bec](https://github.com/NederlandseDigitaleDienst/design-system/commit/b4f7bec)), closes [#178](https://github.com/NederlandseDigitaleDienst/design-system/issues/178)
* build(deps): bump the npm-minor-patch group across 1 directory with 20 updates (#177) ([5808fb9](https://github.com/NederlandseDigitaleDienst/design-system/commit/5808fb9)), closes [#177](https://github.com/NederlandseDigitaleDienst/design-system/issues/177)
* ci(deps): bump actions/checkout from 6 to 7 (#176) ([2ff8f89](https://github.com/NederlandseDigitaleDienst/design-system/commit/2ff8f89)), closes [#176](https://github.com/NederlandseDigitaleDienst/design-system/issues/176)
* ci(deps): bump actions/configure-pages from 5 to 6 (#175) ([c8528b6](https://github.com/NederlandseDigitaleDienst/design-system/commit/c8528b6)), closes [#175](https://github.com/NederlandseDigitaleDienst/design-system/issues/175)
* ci(deps): bump actions/deploy-pages from 4 to 5 (#172) ([b4f6465](https://github.com/NederlandseDigitaleDienst/design-system/commit/b4f6465)), closes [#172](https://github.com/NederlandseDigitaleDienst/design-system/issues/172)
* ci(deps): bump actions/setup-node from 6 to 7 (#174) ([8600ae4](https://github.com/NederlandseDigitaleDienst/design-system/commit/8600ae4)), closes [#174](https://github.com/NederlandseDigitaleDienst/design-system/issues/174)
* ci(deps): bump actions/upload-pages-artifact from 3 to 5 (#173) ([acfa518](https://github.com/NederlandseDigitaleDienst/design-system/commit/acfa518)), closes [#173](https://github.com/NederlandseDigitaleDienst/design-system/issues/173)

## <small>0.8.78 (2026-08-05)</small>

* feat: a time field and a time picker, plus a standalone browser bundle (#187) ([e2a94fd](https://github.com/NederlandseDigitaleDienst/design-system/commit/e2a94fd)), closes [#187](https://github.com/NederlandseDigitaleDienst/design-system/issues/187)
* ci: geef CI en Validate een read-only token en persist het niet op schijf (#170) ([65bf797](https://github.com/NederlandseDigitaleDienst/design-system/commit/65bf797)), closes [#170](https://github.com/NederlandseDigitaleDienst/design-system/issues/170) [#167](https://github.com/NederlandseDigitaleDienst/design-system/issues/167)
* ci: install dependencies with --ignore-scripts (#167) ([9f46021](https://github.com/NederlandseDigitaleDienst/design-system/commit/9f46021)), closes [#167](https://github.com/NederlandseDigitaleDienst/design-system/issues/167)
* ci: laat actions/checkout het VERSION_BUMP_TOKEN niet op schijf achter (#168) ([ecd6dc0](https://github.com/NederlandseDigitaleDienst/design-system/commit/ecd6dc0)), closes [#168](https://github.com/NederlandseDigitaleDienst/design-system/issues/168) [#167](https://github.com/NederlandseDigitaleDienst/design-system/issues/167)
* ci: publiceer vanuit een aparte job zonder dependency-code (#169) ([68964fb](https://github.com/NederlandseDigitaleDienst/design-system/commit/68964fb)), closes [#169](https://github.com/NederlandseDigitaleDienst/design-system/issues/169) [#167](https://github.com/NederlandseDigitaleDienst/design-system/issues/167)
* ci: voeg Dependabot toe met een cooldown van vijf dagen (#171) ([1c852e4](https://github.com/NederlandseDigitaleDienst/design-system/commit/1c852e4)), closes [#171](https://github.com/NederlandseDigitaleDienst/design-system/issues/171)

### Highlights

- **A time field and a time picker.** `nldd-time-field` is the counterpart of `nldd-date-field`, with the same API, so a date-and-time form no longer needs a hand-styled native input beside it. Its picker is a wheel: two columns sliding past the selection in the middle, where scrolling is choosing and CSS snapping does the work. `step` decides which minutes exist at all, `rows` how tall the wheel stands, and a row is 44px under a finger and 32px under a mouse. Nothing lands until you leave: the field previews the time as you scroll, "Klaar" keeps it, and Annuleer or Escape puts the old one back. An empty field opens on the current time rather than on midnight. On the keyboard the selection is the control: opening the picker puts focus on the hour, hour and minute are each a spinbutton, up and down set the value, left and right move between them. `nldd-time-picker` also stands on its own, inline on a page.

### Breaking

- **`nldd-banner`** — the two size-dependent custom properties carry their size in the name: `--components-banner-padding` becomes `--components-banner-md-padding` and `--components-banner-icon-size` becomes `--components-banner-md-icon-size`. Without the size segment they read as "the padding of every banner" while `sm` has its own value, and every other component names them this way. `--components-banner-corner-radius` and `--components-banner-content-color` are unchanged, because they do not differ per size. Override one of the two renamed properties and the override stops applying, silently.

### Added

- **A standalone browser bundle.** `dist/nldd.min.js` is every component in one minified file, with lit, Floating UI and CodeMirror inlined: drop it on a page with a plain `<script src>` and the elements upgrade, no build step at the other end. Reachable as `@nldd/design-system/bundle` and through the `unpkg` / `jsdelivr` fields, so a CDN URL resolves to it without a path. Building it yourself? Keep using the package root; that entry leaves the dependencies external and splits into chunks, which is what a bundler wants. The file is 2 MB, 540 KB over the wire, and the npm tarball grows by that much for everyone.
- **Design guideline: viewing and editing are different tasks, so design separate screens for them.** Reading wants density and calm; editing wants labels, help text, validation, and sometimes fields that have no place in the read-only view. Pressing both into one screen, usually through inline editing, gives up something on either side. The counter-argument that the view supplies context while editing is a requirement to design for, not a reason to keep the reading layout. In `Docs/Ontwerprichtlijnen`, and in the `design-guidelines.md` that ships with the plugin.
- **Design guideline: in a modal dialog for a destructive action, "keep" gets the primary variant and goes on top.** Give the non-destructive way out (for example "Behoud document") `variant="primary"` and put the destructive action below it with `variant="destructive"`. The primary button is where a user goes on autopilot, and that should be the safe way out, not the irreversible action. It also means the way out is the first thing you meet, instead of having to pass the button you are trying to avoid. In `Docs/Ontwerprichtlijnen`, and in the `design-guidelines.md` that ships with the plugin.
- **`nldd-time-field` and `nldd-time-picker`** — a text field for a time, with an optional picker in a popover. The value is 24-hour `HH:mm`; typing is read generously (`9`, `930`, `9u30`) and normalised when you leave the field. `min`, `max`, form participation and the rest of the API mirror `nldd-date-field`. `step` sets the minute step, counted from `min`, and typed input rounds to it. The picker is a wheel where scrolling is choosing; picking a value does not close the popover, because an hour is half an answer. What you scroll past is a preview: the value is recorded when the picker closes on a route that keeps it ("Klaar", Enter on a value in the selection, or a click beside it once you have chosen), and Annuleer and Escape restore the time that was there. `no-picker` drops the button, a `picker` slot takes your own.
- **`nldd-banner`** — a `size` attribute: `md` (default) or `sm`. The small banner takes 8px of padding and a 24px icon, for a notice that has to sit inside a pane or above a toolbar without taking a block of the layout. The dismiss button follows the size and aligns with the first line.

### Changed

- **`nldd-top-navigation-bar`** — the wordmark title, subtitle and supporting text balance their lines instead of filling each one in turn. A long organization name breaks in the middle rather than leaving a single word on the second line.
- **Icons** — `viewfinder` has shorter corner brackets. The arms ran to a third of each side, which closed the shape up at small sizes and read more as a frame than as a finder.
- **`nldd-banner`, `nldd-just-in-time-education`** — the dismiss button is labelled "Verberg" instead of "Sluit". Both put the notice out of sight without resolving anything, and "Sluit" claims more than that. `nldd-document-tab-bar` and `nldd-top-navigation-bar` keep "Sluit", where it really does close something.

### Fixed

- **`nldd-banner`** — the icon meets contrast on every variant. The icon took the variant's reference color, which is tuned to sit against a filled surface, not against the tinted one a banner actually draws. In dark mode the accent icon landed at 1.72:1 against its own background, well under the 3:1 that WCAG 1.4.11 asks of a graphical object; neutral and warning failed too. All five now take the tinted content color, which is the pair that was measured for this surface.
- **`nldd-navigation-split-view`** — the sidebar and inspector sheets no longer collapse to zero height below 641px. The `flex-basis: 0` on slotted panes now applies only where the sheet has a definite height; a content-sized sheet gets a content-sized pane. The dialog's `max-height` still caps a long sheet, and the pane's own scroll container takes it from there. A consumer restoring the basis from application CSS can drop that rule.
- **`nldd-search-field`** — one `input` event per keystroke, and one `change` per commit. The native events are composed, so without stopping them they escaped the shadow root and arrived at the host right behind ours. On the native one `detail` is the UIEvent number `0`, so a handler reading `event.detail.value` got `undefined` from it; a controlled input writing that back emptied the field as you typed. `nldd-text-field` and `nldd-password-field` already worked this way.
- **`nldd-menu`** — a menu with long items wraps at its maximum width instead of scrolling sideways. `overflow-y: auto` computes `overflow-x` to `auto` unless you say otherwise, so the menu scrolled horizontally on content that was meant to wrap.
- **A focus ring at the bottom of a sticky header no longer disappears under the fade.** The gradient that `nldd-page` draws below a `sticky-header` painted after the header's own content, so anything reaching past the header's bottom edge went under it. It now sits behind that content: same fade over the scrolling page, ring intact.

## <small>0.8.77 (2026-08-02)</small>

* fix(popover): clear a stale centering transform when the override goes (#166) ([81ee9e8](https://github.com/NederlandseDigitaleDienst/design-system/commit/81ee9e8)), closes [#166](https://github.com/NederlandseDigitaleDienst/design-system/issues/166)

### Fixed

- **`nldd-popover`** — a popover that loses its `centered` (or edge) override at runtime no longer keeps the centering transform. The override branch cleared `transform` only while it was still being taken, so a responsive popover switching from centered to anchored on a breakpoint change kept `translate(-50%, …)` on top of Floating UI's coordinates and landed half its width off its anchor, partly off screen. Floating UI positions purely through `left`/`top`, so the transform is now cleared whenever no override applies.

## <small>0.8.76 (2026-08-02)</small>

* fix(menu): set aria-haspopup on the anchor from first render (#165) ([2486d28](https://github.com/NederlandseDigitaleDienst/design-system/commit/2486d28)), closes [#165](https://github.com/NederlandseDigitaleDienst/design-system/issues/165)

### Fixed

- **`nldd-menu`** — a button that opens a menu now carries `aria-haspopup` from the first render instead of from its first open. `aria-haspopup` describes the trigger ("this button opens a menu"), not a state, and deferring it left a screen reader tabbing a row of identical "more" buttons hearing plain "button" — precisely when the type matters, since nothing has been opened yet. Because `popup-type` also decides whether `aria-expanded` is rendered at all, a button without `expandable` had neither attribute until first use. `nldd-popover` already worked this way; the two now agree. Setting `popup-type` yourself still wins, so no markup has to change.

## <small>0.8.75 (2026-08-01)</small>

* feat: font-free stylesheet entry, month picker, markdown code blocks and open-source docs (#164) ([263ffd6](https://github.com/NederlandseDigitaleDienst/design-system/commit/263ffd6)), closes [#164](https://github.com/NederlandseDigitaleDienst/design-system/issues/164)

### Highlights

- **Month and year each have their own menu.** The heading showed both with one chevron and opened a list of years only. Changing the month went by arrow, one step at a time, so a month on the other side of the year took up to six clicks. Both menus offer only what `min` and `max` allow. "Vandaag" moved out of the heading to the bottom left, which is what makes room for a month written out in full. The calendar in `nldd-date-field` opens under the input as well, instead of running off to the right of it ([#156](https://github.com/NederlandseDigitaleDienst/design-system/issues/156)).
- **Open-source documentation expanded.** A code of conduct, a route for reporting vulnerabilities, a support page, a description of who decides what, and a `publiccode.yml` for the catalogue on developer.overheid.nl. The contributing guide grew from a page of changelog conventions into an actual guide ([#149](https://github.com/NederlandseDigitaleDienst/design-system/issues/149)).
- **Host styling now survives a consuming app's CSS reset.** A universal rule like `* { margin: 0; padding: 0; border: 0 }` in a consuming app silently beat every normal `:host` declaration (CSS Scoping cascade order, [#160](https://github.com/NederlandseDigitaleDienst/design-system/issues/160)), stripping padding, dividers, and spacing from components that styled their shadow host. Banner, container, menu groups and dividers, table rows, cells, and interactive list rows now keep their layout under any reset, including Tailwind Preflight. Styling remains a CSS-variables affair — direct element styling such as `nldd-banner { padding: … }` was never a supported API and now consistently has no effect.
- **New icons.** `viewfinder-line` (alias `scan`) is the existing `viewfinder` with a scan line through it, for scanning a document or a code. `display` and `paintbrush` landed in the same batch.

### Breaking

- **`@nldd/design-system/tokens` is gone.** It only ever re-exported `breakpoints`, so import from `@nldd/design-system/breakpoints` instead. Same values, same names.
- **The four `--primitives-font-family-*-fallback` variables are gone.** Nothing read them, so overriding one to drop RijksSans changed nothing while looking like the switch you were after. To use a different font, override `--primitives-font-family-sans-serif` and `--primitives-font-family-monospace` — or import `/styles/system-font` and skip the `@font-face` rules entirely.

### Added

- **Icons** — `viewfinder-line` (alias `scan`), `display`, `paintbrush`.
- **`nldd-card`** — a `background` attribute: `base` (default) or `tinted`, for a card that has to lift off a base surface. Customize with `--components-card-tinted-*`.
- **`@nldd/design-system/styles/system-font`** — the same stylesheet as `/styles`, without the `@font-face` rules. Both family stacks end in a system font, so they fall through on their own; nothing needs overriding. For products that may not use the Rijksoverheid house fonts (see `NOTICES.md`).
- **`@nldd/design-system/styles/variables`** — only the CSS custom properties, for a build that composes the stylesheets itself.
- **`@nldd/design-system/breakpoints`** — the breakpoints for `matchMedia` and layout logic, previously behind `/tokens`.

### Changed

- **`nldd-date-picker`** — the heading read "September 2026" with a chevron, promising both, and opened a list of years only ([#156](https://github.com/NederlandseDigitaleDienst/design-system/issues/156)). Month and year are now each their own button with their own menu, so a month on the other side of the year is two clicks instead of up to six on an arrow. "Vandaag" moves out of the heading to the bottom left, where the stacked layout already had it; that is what makes room for a month written out in full. The heading no longer wraps between month and year. The month and year buttons stand as tall as the paging controls beside them (32px, 44px stacked) instead of bare 22px text, which also satisfies the WCAG 2.5.8 target size. Both menus offer only what `min` and `max` allow, and a part with a single reachable value drops its chevron and its menu rather than opening to confirm what you already see.
- **`nldd-date-picker`** — the day numbers carry medium weight. Weight was doing no work in the calendar (today is a ring, selected is a fill), so it was free to separate the dates from the chrome around them: the weekday headers and the week numbers now recede together ([#156](https://github.com/NederlandseDigitaleDienst/design-system/issues/156)).
- **`nldd-title`** — a slotted heading is capped at a 40ch measure and balances its lines, so a title on a wide section no longer runs the full width with a lonely last word.
- **`nldd-list-item`** — a row that opens with an icon now starts its divider at the first text or title cell, so the line aligns with the words instead of the icon. Consumers no longer need a `divider-start` marker for this; an explicit marker still wins, and putting one on the icon cell restores the full-width line.
- **Document typography** — the stylesheet now gives the `body` the document font and content color as soon as an `nldd-app-view` is on the page. Apps no longer need their own `body { font: … }`. The rule sits in `@layer reset`, so any consumer rule beats it without effort; a page without an app-view is untouched.

### Fixed

- **`nldd-date-field`** — the calendar hangs off the trigger, which sits at the end of the field, and opened rightward from there: on a 192px field it ran 302px past the field's right edge and barely overlapped the input it belonged to. It now opens leftward, landing under the input; against the left edge of the screen Floating UI falls back to the old direction on its own ([#156](https://github.com/NederlandseDigitaleDienst/design-system/issues/156)).
- **`nldd-rich-text`** — a markdown renderer emits a fenced code block as `<pre><code>`, and the tinted chip meant for inline code painted once per rendered line, so a three-line block showed three separate boxes ([#158](https://github.com/NederlandseDigitaleDienst/design-system/issues/158)). The frame now sits on the `pre`, where the block is, and the `code` inside hands the chip back. It carries the same inset ring as `nldd-box` and `nldd-code-viewer`, so the block stays readable on a tinted surface instead of dissolving into it.
- **`nldd-rich-text`** — a `pre` had no `overflow-x`, so a single long code line escaped the element and stretched every ancestor with it. In a narrow card that read as rich-text ignoring the card width. Long lines now scroll inside the block, as a table already did.
- **`nldd-date-picker`** — activating a paging arrow or "Vandaag" pulled focus into the day grid, so paging twice meant finding the arrow again. Focus now stays on the control that was activated; only the roving tabindex moves along, so tabbing into the grid still lands on the equivalent day.
- **`nldd-date-field` and `nldd-password-field`** — the embedded button's focus ring carries a 6px halo meant to land exactly on the field's border, but the field's `overflow: hidden` clipped it at the padding box, leaving the border to cut through the ring. The clip is gone: nothing in either field can escape without it (the input clips its own text, and the autofill background is overridden inside the input), so the ring now paints over the field the way it does over any other neighbour.
- **`nldd-popover`** — after any mouse interaction, tabbing through the popover showed no focus rings. The popover intercepted every Tab and moved focus itself (a Safari workaround), but a script-moved focus only inherits the ring state of the element it left, where a browser-moved one gets a ring unconditionally — so one ringless start poisoned every stop after it. The popover now intercepts only the hop off the container (the one Safari cannot make) and the boundary that closes it; every Tab in between is the browser's. That entry hop also serves a click on the popover's dead chrome: Tab then starts at the top of the popover instead of resuming from wherever focus happened to be.
- **`nldd-tooltip`** — activating the trigger now dismisses the tooltip. It sat in the top layer above the popover that very click had opened, because manual popovers paint over auto ones that enter later.
- **`nldd-collection`** — the previous/next arrows in `layout="horizontal-scroll"` stepped by a fixed distance, so from the end of the strip (never a whole number of items) every item stayed clipped. The arrows now snap to the nearest item edge.
- **`nldd-collection`** — reaching an end with the keyboard disabled the arrow you were standing on, and a disabled control cannot hold focus, so focus fell to the body and the next Tab restarted at the top of the page. Focus now moves to the sibling arrow.
- **`nldd-container`** — `layout="lanes"` and `layout="columns"` ignored `sm-gap`, `md-gap` and `lg-gap` and always used the base `gap`. Every layout now reads one resolved gap, so the per-breakpoint values apply to multicol too.
- **`nldd-banner`** — the visual frame (background, inset border, corner radius, padding, grid) moved from the host to a wrapper inside the shadow root, out of reach of document CSS. Use `--components-banner-*` to customize.
- **`nldd-container`** — the padding and the query container moved to a wrapper inside the shadow root (host > `.container` > `.container__inner`), out of reach of document CSS; size queries still measure the same padded interior width.
- **`nldd-menu-group` and `nldd-menu-divider`** — dividers, spacing, and padding moved to elements inside the shadow root, out of reach of document CSS; their `flow-root` hosts keep that spacing interior, so menus keep their grouping and rhythm under a reset.
- **`nldd-table-row`, the cell family, and interactive `nldd-list-item` rows** — row dividers, row padding (`--context-cell-padding-block`), and the widened inset of interactive rows shield their host declarations, since subgrid participation and negative margins cannot move into the shadow tree.

## <small>0.8.74 (2026-08-01)</small>

* docs: add EUPL-1.2 LICENSE file and ship third-party notices (#148) ([e7791ea](https://github.com/NederlandseDigitaleDienst/design-system/commit/e7791ea)), closes [#148](https://github.com/NederlandseDigitaleDienst/design-system/issues/148) [#132](https://github.com/NederlandseDigitaleDienst/design-system/issues/132)

## <small>0.8.73 (2026-07-30)</small>

* feat: 32 nieuwe iconen, icon-gallery met statusfilter en fine-tuning (#163) ([0425e4d](https://github.com/NederlandseDigitaleDienst/design-system/commit/0425e4d)), closes [#163](https://github.com/NederlandseDigitaleDienst/design-system/issues/163)

### Highlights

- **37 new icons.** Sound and image (`microphone`, `speaker` and its volume steps, `photo-camera`, `video-camera`, `photo-on-photo-angled` for a gallery, `photo-stack`), maps and wayfinding (`map`, `map-pin` and its badge variants, `map-pin-oval` for your current location, `signpost` for directions), a fuller file and folder family (`file-badge-*`, `file-on-file`, `folder-open`, `folder-badge-plus`), `arrow-clockwise` for refresh, a pair of expand and collapse arrows, `clipboard-pencil` for a form, `hand-thumbs-up` and `hand-thumbs-down` for a like and a dislike, `person-badge-minus`, `link-badge-lock` for a secure link, `slider-horizontal-3` for local settings, `text-format-size`, and `square-grid-2x2` with a pencil variant. The full list is under Added.
- **11 icons are redrawn.** The file and folder family (`file`, `file-text` and its badge and pencil variants, `file-text-on-file-text`, `folder`), the stack icons (`rectangle-stack`, `rectangle-stack-text`, `rectangle-stack-chevron-left-forward-slash-chevron-right`) and `house-apartment-building` got new artwork, so the set draws with one pen again now that it has grown.

### Breaking

- **Three icons renamed**, because `-stack` is reserved for 3 or more and these draw 2: `file-text-stack` is now `file-text-on-file-text` (with new artwork), `folder-stack` is now `folder-on-folder`, and `tag-stack` is now `tag-on-tag`. The old names are gone. The aliases `text-documents`, `directories`, `tags` and `labels` moved along and keep working.
- **`stack-text` is now `rectangle-stack-text`** (with new artwork), naming the shape it draws the way `rectangle-stack` already does.
- **`house-and-appartment-building` is now `house-apartment-building`** (with new artwork) — the spelling fixed to match `apartment-building`, and the "and" dropped from the compound.
- **`square-and-arrow-down` is now `square-arrow-down`**, dropping the "and" the way `square-arrow-up` and `square-arrow-right-top` already read. The aliases `save` and `import` moved along and keep working.
- **The media-transport icons carry a `media-` prefix**: `backward`, `forward` and their `-filled`, `-end`, `-end-filled`, `-frame` and `-frame-filled` variants are now `media-backward`, `media-forward` and so on (12 renames). The bare names were ambiguous — "forward" reads as navigation more often than as media transport — and the icon `forward` was unreachable outright, shadowed by the alias `forward` → `chevron-right` (aliases win on resolution). That alias stays, as the counterpart of `back` → `chevron-left`. `play`, `pause`, `stop` and `play-pause` keep their names: they collide with nothing and are clear as they are.

### Added

- **Icons** — `apartment-building-2` (aliases `buildings` and `offices`), `arrow-clockwise` (aliases `refresh` and `reload`), `arrow-down-left-arrow-up-right` (aliases `expand` and `full-screen`), `arrow-up-right-arrow-down-left` (aliases `collapse` and `exit-full-screen`), `clipboard-pencil` (alias `form`), `file-badge-arrow-down` (alias `download-document`), `file-badge-arrow-up` (alias `upload-document`), `file-badge-minus` (alias `remove-document`), `file-badge-plus` (alias `new-document`), `file-on-file` (alias `documents`), `folder-badge-plus` (alias `new-folder`), `folder-open`, `hand-thumbs-up` (alias `like`), `hand-thumbs-down` (alias `dislike`), `link-badge-lock` (aliases `secure-link` and `secure-url`), `map`, `map-pin` (alias `location`), `map-pin-badge-plus` (alias `add-location`), `map-pin-badge-minus` (alias `remove-location`), `map-pin-oval` (alias `current-location`), `microphone` (alias `microphone-on`), `microphone-slash` (alias `microphone-off`), `person-badge-minus` (alias `remove-user`), `photo-camera` (alias `camera`), `photo-on-photo-angled` (alias `gallery`), `photo-stack` (aliases `image-stack` and `images`), `signpost` (alias `directions`), `slider-horizontal-3` (alias `local-settings`), `speaker`, `speaker-slash` (alias `mute`), `speaker-volume-low` (alias `low-volume`), `speaker-volume-medium` (alias `medium-volume`), `speaker-volume-high` (alias `high-volume`), `square-grid-2x2`, `square-grid-2x2-pencil`, `text-format-size` and `video-camera`.

### Changed

- **Step indicator and timeline track cell, fine-tuned.** The current step's fill is one step lighter, the number in the marker is one weight heavier (medium), and a minor dot on the plain track grew from 8px to 10px (a minor step marker stays 12px).
- **The icon gallery shows what changed.** The tiles of the latest icon batch carry a "Nieuw" or "Bijgewerkt" tag, and a segmented control next to the search field filters on "Alles", "Nieuw" and "Bijgewerkt".
- **The `refresh` and `reload` aliases point at the new `arrow-clockwise`.** They sat on `arrow-2-counter-clockwise`, which keeps `sync` — two arrows chasing each other read as synchronization, one clockwise arrow as a refresh.
- **`file-text-pencil` gains the `edit-text-document` alias**, next to `new-text-document` and `add-text-document` on its check-plus sibling.
- **The dismiss icons gain `close` aliases**: `close` for `dismiss`, and `close-circle`, `close-circle-filled`, `close-small` and `close-extra-small` for their variants.
- **`rectangle-stack` is redrawn and gains the `library` alias**, next to the existing `stack`.
- **`stack-code` is now the alias of `rectangle-stack-chevron-left-forward-slash-chevron-right`.** The icon is renamed (and redrawn) after the shape-first pattern of `chevron-left-forward-slash-chevron-right`; the old name keeps working as its functional alias.
- **The `documents` alias points at `file-on-file`.** It sat on the icon now called `file-text-on-file-text`, which keeps `text-documents` — the plain pair is the generic plural, the way `document` already sat on plain `file`.

## <small>0.8.72 (2026-07-29)</small>

* fix(timeline-track-cell): laat het spoor over de rijgrens doorlopen (#162) ([950d6c1](https://github.com/NederlandseDigitaleDienst/design-system/commit/950d6c1)), closes [#162](https://github.com/NederlandseDigitaleDienst/design-system/issues/162)

### Fixed

- **The timeline track broke at every row.** An `nldd-list-item` reserves a divider's worth of space below itself, and the lines of `nldd-timeline-track-cell` stopped at the cell's edge — leaving a hairline gap between one row's track and the next. The lines that run on downward now bridge that band.

## <small>0.8.71 (2026-07-29)</small>

* feat: step indicator, tree lists and a reworked list-item (#161) ([2c87577](https://github.com/NederlandseDigitaleDienst/design-system/commit/2c87577)), closes [#161](https://github.com/NederlandseDigitaleDienst/design-system/issues/161)

### Highlights

- **New `nldd-step-indicator` for a process of several steps.** A row of markers carrying a number (or a check mark once a step is done), a label below each and a track in between. `current` on the parent derives every step's status (`past`, `current`, `future`); a step can override it. A finished step is filled with a check mark, the current one is an accent outline on a light accent field around its number, and what is still to come is a quiet grey field. With `href` or `button` a step becomes a control, so you can page back — also in a flow without a URL per step. Below the sm breakpoint (measured on the container) it collapses to one line of text plus a segmented bar, with the full list of steps still in the DOM for assistive technology. Horizontal only: steps below one another are a list of `nldd-timeline-track-cell`.
- **A list can be a tree.** `nldd-list type="tree"` makes the list a `role="tree"` of `treeitem` rows; a branch's child rows go in that row's `children` slot, which the item renders as a `role="group"` and hides while `expanded` is off. The nesting *is* the hierarchy, so level, position and set size are derived rather than authored. Disclosure works two ways: a chevron of its own (`nldd-list-item-action[disclosure]`) or the row itself as the control (`button` plus `expanded`), where an `nldd-icon-cell` marked `disclosure` turns along. Indentation stays the consumer's: repeat a spacer-cell per level. A tree brings its own keyboard, see below.
- **`nldd-timeline-track-cell` is now the vertical counterpart of the step indicator.** With `variant="step"` the marker carries a number or icon and you have a step list below one another; by default it stays the bare track for a timeline of events.
- **A tree comes with its own keyboard.** `type="tree"` is a composite widget, so it no longer waits for `arrow-navigation`: up and down move between the rows in the order they appear on screen (the rows of an open branch included), Home and End jump to the ends, Right opens a closed branch and steps into an open one, Left closes an open branch and steps out of a leaf, and Enter and Space open and close from the row itself. Opening and closing runs through the row's own disclosure control, so `expanded` keeps being written in one place — your handler; a row that is a link is never activated that way. The tree is one tab stop: focus lands on the row (that is where `treeitem` sits, so the row gets announced rather than a button inside it), wearing the system's own focus ring around the row rather than the browser's outline around the whole open branch, and Tab then walks the controls of that row, a chevron beside a checkbox included. Deliberately between two patterns: a row with several controls is strictly a `treegrid`, and we keep the tree semantics while borrowing Tab-within-the-row from the grid.
- **New icons.** `bug`, `square`, `square-1` (alias `primary`), `triangle-square-circle` (alias `categories`), `book-badge-plus` (alias `new-book`), `tag-stack` (aliases `tags` and `labels`, for a set of labels where `tag` is one) and `person-text-rectangle` (alias `contact-card`), plus the aliases `add-text-document` for `file-text-badge-check-plus`, `announcement` for `megaphone` and `company` for `apartment-building`. The alias `category` for `tag` is gone: a label is not a category, and beside the new `categories` (`triangle-square-circle`) the two read as the same thing. Use `tag` or `label`.
- **Surfaces carry their boundary with a border, from one family of tokens.** The border color of base and tinted surfaces is the divider color (one step lighter in light mode than before), its thickness is `--semantics-surfaces-border-width` and the corner radius `--semantics-surfaces-corner-radius` (10px). Cards, boxes, boxed lists, tables, the code viewer and the sidebar box all follow from that one place, and `nldd-card` loses its drop shadow to become an ordinary base surface. In dark mode the card used to be a lighter field that happened to stand out; now the border carries it in both schemes.

### Breaking

- `nldd-list-item` — the `start` and `end` slots are gone. Put the cells that sat there (avatars, spacers, icons) in the row itself, in the same place. The divider spans the full content width by default; if you used the slots to start it later or stop it earlier (after an avatar, say), mark the cell where it should begin or end with `divider-start` or `divider-end`. Without `divider-start` it starts at the front, without `divider-end` it runs to the end. The `children` slot for nested rows stays. The hover and selection fill of an interactive row is now genuinely clickable across the full painted width.
- `nldd-list-item-action` — a **segmented action**: an action covering part of the row, as opposed to the row-wide action `nldd-list-item` renders itself with `href` or `button`. Segmented actions now own a fixed inline padding and are at least as wide as the row's control size (md 44px, sm 32px), so the hit area is a square at minimum. Remove spacer cells you added inside one for room or hit area — the action handles that itself now, and leaving them in doubles the space. Icon-only actions (a chevron in a tree) get slightly wider. An action at a row edge shifts 8px towards that edge, so its outer edge lands exactly where a row-wide action's hit area begins and its contents sit on the same grid as the text of an ordinary row. It shifts, it does not grow: the width stays the control size. If you reserve the chevron zone on leaf rows in a tree, watch rows without an indent spacer in front — there a branch row's action shifts along and the zone sits 8px further out. An action mid-row is unaffected.
- `nldd-timeline-track-cell` — the attributes have new names. `step` is `status` (same values, the same vocabulary as `nldd-step-indicator-item`), `child` is `position` (it is about the place in the sequence, not a DOM relation), and the size is no longer picked in pixels but through `variant`: `dot` (default, a bare track) or `step` (a 24px marker with a number or icon in it).
- **The serif tokens are gone.** `--primitives-font-family-serif` and `-serif-fallback` pointed at `RijksoverheidSerif`, a font the system does not ship and no component used. If you referenced them, set your own stack.
- **Three corner-radius tokens are gone**, because all three said the same thing in three places: `--components-box-corner-radius`, `--components-list-corner-radius` and `--components-sidebar-section-sidebar-box-corner-radius`. Every surface now takes its radius from `--semantics-surfaces-corner-radius`; that is the only place to round them off, or square them off. New alongside it is `--semantics-surfaces-border-width`, so border and divider move together in thickness as well. Both sit at family level, because base and tinted share them (the border colors stay per variant).
- **Two icons renamed.** `rectangle-chevron-left-forward-slash-chevron-right` is now `chevron-left-forward-slash-chevron-right-rectangle`, so the shape it sits in comes last, the way the other names read. And `square-corner-4` is now `viewfinder` — four loose corners describe the drawing, not what it does. Their aliases `code-block` and `fit-to-view` are unchanged and remain the names to reach for.
- **The icon alias `category` is gone.** It pointed at `tag`, and next to the new `categories` alias (which points at `triangle-square-circle`) the pair suggested two views of one thing while they are different concepts. `icon="category"` no longer resolves; use `tag` or `label`.
- **`nldd-radio-button-field._commitFormValue()` is `commitFormValue()`.** The method was meant for `nldd-radio-button-group` (which calls it on the siblings it unchecks) but was public; it now comes from the shared mixin and therefore drops the underscore.
- **`accessible-labelled-by` is now `accessible-labeled-by`** on `nldd-segmented-control`, `nldd-radio-button-group` and `nldd-toggle-button-group`; the property is `accessibleLabeledBy`. The system writes US English, also where the HTML spec does not: the forwarded `aria-labelledby` keeps its own spelling, because that one belongs to the spec.
- **Translation keys for aria labels now end in `-label`.** `-label-text` said it twice, since the type already says it is a label. Renamed: `list.items-label-text` → `list.items-accessible-label`, `list.navigation-label-text` → `list.navigation-accessible-label`, `list.search-placeholder-text` → `list.search-placeholder-label`, `drag-handle-cell.label-text` → `drag-handle-cell.accessible-label`, `progress-bar.label-text` and `progress-circle.label-text` → `accessible-label`, their `loading-text` → `loading-label`, `activity-indicator.loading-text` → `loading-label`, `badge.notification-text` → `notification-label`, `token-field.removable-hint` → `removable-lowercase-label`, and `opens-in-new-tab-text` → `opens-in-new-tab-label` on `nldd-list-item`, `nldd-card`, `nldd-link`, `nldd-avatar`, `nldd-button` and `nldd-icon-button`. `pagination.accessibility-label` is now `pagination.accessible-label`, as everywhere else. The texts themselves are unchanged; if you override a key through `translations`, update the name.
- **Two translation keys turned US English:** `components.list.reorder-cancelled-text` and `components.document-tab-bar.reorder-cancelled-text` are now `reorder-canceled-text`. Update the key if you override it through `translations`; the Dutch default text is unchanged.
- **Every token that feeds a `border-width` is now named that way.** `--semantics-input-fields-border-thickness`, `--components-checkbox-border-thickness`, `--components-radio-button-border-thickness`, `--components-radio-button-is-selected-inner-shape-border-thickness`, `--components-switch-border-thickness`, `--components-switch-thumb-border-thickness` and `--components-keyboard-shortcut-border-thickness` end in `-border-width`. The value comes from `--primitives-border-width-*` and goes into a `border-width`, so renaming it halfway only bought a word to remember. A line that is not a border keeps `thickness`: `--semantics-dividers-thickness` feeds a `height`, and `--semantics-dividers-width` would read as how wide a divider is.
- The internal context variable `--context-list-item-min-size` is now `--context-list-item-size`. Only relevant if you hooked into it yourself.

### Added

- **`nldd-step-indicator` and `nldd-step-indicator-item`** (status & feedback) — new. On the parent: `current` (1-based), `accessible-label` and `translations`. On a step: `text`, `icon`, `status` (overrides what the parent derives), `href` or `button`.
- **`nldd-list`** — `type="tree"`, plus the `children` slot and `expanded` on `nldd-list-item` for branch rows. `disclosure` on an `nldd-icon-cell` turns the chevron along with `expanded`.
- **`divider-start` and `divider-end` on cells** — let the row divider begin or end at a cell (after the avatar, say). Several markers together span from the first start to the last end.
- **`nldd-timeline-track-cell`** — `variant` (`dot` / `step`), `minor` for a row that belongs under the one above it (a smaller marker in the same lane, so the track runs straight and nothing indents), `text` and `icon` for what the marker carries, and `direction="up"` for a timeline with the newest at the top.
- **`nldd-avatar`** — `href`, `target`, `rel`, `button` and `accessible-label`: the disc itself becomes the control, so hit area and focus ring follow the round shape instead of a square overlay, and the initials get no underline. The name comes from `accessible-label`, or else from `name`; `href` wins over `button`, as with `nldd-card`.
- **`nldd-button`** — `max-width`: caps the button at a CSS length, also alongside `width="full"` (follow the container, but no wider than this). A label that doesn't fit is truncated with an ellipsis, because a cap the content ignores isn't a cap.
- **`nldd-window`** — `no-light-dismiss`: a click beside the window no longer closes it, while Escape and the dismiss button keep working. For windows where dismissing by accident costs work, such as a wizard or a filled-in form.
- **`nldd-icon`** — `size="full"` names the existing behavior (fill whatever sizes you) and `size="inherit"` makes the icon follow the surrounding text (1em), for an icon set in a sentence. Reach for the latter rather than your own `nldd-icon { width: 1em }` rule: such a rule wins over the component and also shrinks the icons a cell or button was already sizing correctly.
- **`nldd-date-picker`** — `width`: `full` or a CSS length, next to the intrinsic seven-cell width.
- **`nldd-menu`** — the `anchorElement` property positions the menu against an element without turning it into a toggle. For a menu you open yourself (a type-ahead under a text field), where the `anchor` attribute would swallow the click on the anchor.

### Changed

- **`nldd-card` has no drop shadow and is an ordinary base surface.** Field, border and corner radius come from the same `--semantics-surfaces-base-*` family as a boxed `nldd-list` or `nldd-table`. `--components-card-box-shadow` is `none`; set it back if you want the shadow.
- **The boundary between two rows is real space now, not paint a row withholds.** An `nldd-list-item` has a 1px bottom margin and the divider hangs in it, so a hover or selection fill runs to the row's own edge. That retires the internal context variable `--context-list-item-boundary-inset`, which existed only so a slotted `nldd-list-item-action` could withhold the same pixel. A list grows 1px per row; if you measure row positions yourself, count the margin in. While dragging, the divider of the lifted row and of its drag clone is hidden.
- **Boxed lists: fills sit 4px clear of the frame, and the frame no longer clips.** The rows sit far enough inside the frame that their fills never reach its corners, so the `overflow: hidden` that rounded them off against it could go — a focus ring inside a box now paints outward like every other control instead of being cut off 4px away. The row fill follows suit and rounds off a step more tightly (6px), concentric with the 10px frame around it. Content and dividers do not move; no action needed.
- **A row can be its own disclosure control and still turn its chevron.** Mark the chevron's `nldd-icon-cell` with `disclosure` and `nldd-list-item` rotates it with `expanded`, the same affordance `nldd-list-item-action[disclosure]` already gave. Until now a tree had to choose: a chevron that turns (only the chevron clickable) or a fully clickable row (a chevron that never moves).
- **`nldd-checkbox-field` and `nldd-radio-button-field` are form-associated.** They submit `value` under `name`, exactly like `nldd-checkbox` and `nldd-radio-button`; previously the inner control sat unreachable in the field's shadow root and the value never made it into the form. `nldd-radio-button-group` keeps exactly one value in the form while the `change` event is still propagating, so a consumer serialising in its own listener (htmx, `new FormData(form)`) never sees two. Both support `form.reset()` and reflect `name`.
- **All eighteen form-associated inputs share one `FormAssociated` mixin.** `formAssociated`, the `ElementInternals`, `formDisabledCallback` and the moment of committing sat in eighteen files, each with its own `_syncFormValue`. A component now supplies only what is its own: `formValue()`, and `formState()` where the value alone cannot rebuild the control. The timing rule lives in one place: the value is committed on every render *and* has to be committed again from the handler itself with `commitFormValue()`, because a render is a task later than the event. Nothing changes on the outside, except that `internals`, `formValue()` and `commitFormValue()` now exist on each of those components.
- **`nldd-table` hands its row padding to the cells**, through the same `--context-cell-padding-block` the list uses. The inline padding stays on the row, so the full-bleed divider does not move.
- **`nldd-code-viewer` and the sidebar box follow the surface tokens.** Both took a hard-coded 1px border, and the viewer its own `corner-radius-lg`; border width and corner radius now come from `--semantics-surfaces-border-width` and `--semantics-surfaces-corner-radius`, so they move along with every other surface instead of drifting on their own.
- **`nldd-box` takes its border width from a token.** The 1px was hard-coded in the `box-shadow`; there is now `--components-box-border-width` (defaulting to `--semantics-surfaces-border-width`), and the border is painted from one composed variable, as in `nldd-card`.
- **`nldd-collection` decides its gap on container width**, not only on the viewport, and grid children get `min-width: 0`. One long unbreakable string in a card used to stretch its whole column, and every consumer had to catch that themselves.
- **`nldd-avatar`: the initials are a step smaller and lighter**, and optically centred. Capitals do not use the space below the baseline, so centring on the em box left them sitting visibly high.
- **`nldd-form-field`: more room above help and error text**, equal to the space between label and control.
- **The monospace stack has real fallbacks.** Behind `JetBrains Mono` stood the generic `monospace` alone, which on many systems is Courier New: thinner, narrower and with a smaller x-height, so code looked entirely different while the web font had not loaded (or never arrived). `ui-monospace`, `Menlo`, `Consolas` and `DejaVu Sans Mono` now come first.
- **`nldd-top-navigation-bar`: wordmark, title space and focus ring.** The wordmark text wraps within the logo instead of running on as a sentence, the website title next to the menu bar gets the same padding on its right as the menu items (so the hover state no longer bumps into it), and the focus ring of the logo link sits around the ribbon instead of the whole block.

### Fixed

- **The component reference was missing eight components.** `nldd-menu`, `nldd-menu-item`, `nldd-menu-divider`, `nldd-menu-group`, `nldd-breadcrumbs-item`, `nldd-button-bar-divider`, `nldd-page-footer-legal-bar` and `-legal-bar-item` did not appear in `skills/nldd/reference.md`: their documentation sits above their own class rather than at the top of the file, and the generator only read the first block. It now reads every block that names its element with `@element`.
- **A label of `nldd-form-field` slid over a sticky header.** The field's header deliberately sits above its own input (`z-index: 1`), but without a stacking context of its own that z-index competed in the page's nearest context and beat the sticky title bar the field scrolls under. The field now isolates itself.
- **`nldd-form` let hidden fields take up space.** The gap hung as `margin-top` on every following child, so an `<input type="hidden">` (formset bookkeeping, framework plumbing) pushed the first visible field down. The gap now hangs below the preceding child, and hidden children render no box.
- **An `nldd-button` in a flex or grid parent had an invisible full-width box.** The host stretched with the column while the button inside stayed content-sized, so the element was several times wider than what you see — surprising when you inspect it, and it swallows clicks that look like they land beside the button. The host now has a definite width and only stretches with `width="full"`.
- **A focused `nldd-card` lost the halo around its focus ring.** The ring was drawn on the card itself, combining the card's own box-shadow token with the ring's in one declaration — and that token is `none`, which cannot sit in a comma-separated shadow list, so the whole declaration was dropped. The outline still showed, the white halo that separates it from the background did not. The ring now sits in its own layer beside the card, where the card's overflow can't clip it either.
- **`nldd-card` with `href` showed the hand cursor.** The overlay link now follows `--semantics-controls-link-cursor`, like `nldd-link` and an `nldd-list-item` with `href`.
- **`nldd-collection` used the small gap at large widths** when it sat inside a container-query ancestor (a card, a page, a window, a sheet). The viewport rule was right, its container-query twin read the sm token.
- **`nldd-window` emitted `close` for a `close` from its own contents.** A nested overlay (the popover of a date field, say) fires a composed, bubbling `close` that reaches the window's own listener: consumers tore the window down while it stayed open, and the real close was then swallowed. `nldd-sheet` already guarded against this; the window now does too.
- **A radio `nldd-toggle-button-group` briefly had two values in the form.** Deselecting the other buttons waited for their next render, so a consumer serialising the form in its own `change` listener (htmx, `new FormData(form)`) saw both the old and the new value. The group now commits the deselected buttons from the handler itself, as `nldd-radio-button-group` already did.
- **Arrow navigation skipped the rows inside an open branch.** `arrow-navigation` on a `type="tree"` list walked only the top-level rows, so ArrowDown jumped over a branch's children to the next branch. It now follows the rows in the order they appear on screen.
- **A row divider ran through the focus ring of a segmented action.** The divider is rendered after the row's content, so it painted over a ring that reaches past its own box. A focused action now sits above it.
- **The first focus ring after loading a page could stay away.** The input-modality tracker only started listening once a component asked it something, which is at the first focus — so someone tabbing straight into a freshly loaded page had already pressed Tab by then, the modality still read "mouse", and the control suppressed its ring. It now listens from the moment the module loads.
- **An app without a split view scrolled its page instead of the document.** `nldd-app-view` derived the scroll mode from the outermost horizontal split view and left it unset when there was none, so those apps fell back to nested scrolling — and on iOS that costs the rubber-band and the collapsing browser toolbar. A bare-page app is a single column at every width, so it now scrolls the document. Set `--context-scroll-mode` on the `nldd-app-view` itself if you want it otherwise.
- **A tree row inside a branch could not be reached with Shift+Tab.** The rows that are not the current one carried `tabindex="-1"`, and a shadow host with a tabindex is a focus scope of its own: Chromium walks straight past such a scope when tabbing backwards if the host itself isn't tabbable. So once you had tabbed out of the tree from a nested row, the whole list was skipped on the way back, while forward navigation still found it. Rows that are not current now carry no tabindex at all.
- **A focus ring inside a branch was cut off by its own children.** A row paints its children group right after the row, in the same stacking context, so on an open branch the bottom of the ring disappeared under the first child. The focused row now sits above its group — and with focus in a child, the child still wins.
- **The last row of a tree drew a divider against the frame.** A boxed list withholds the divider of its last row, but "last" was read from the list's own rows only, so an open branch's last child kept its line — a stray divider hard against the bottom of the box. The list now walks into open branches to find the row that really paints last, and follows along as branches open and close.
- **A branch's own divider overlapped its first child.** The line under a row hangs in a 1px margin, but on a branch that margin sat after the whole subtree: the divider under the branch fell on top of the first child, and an extra line's worth of space ended up under the last one. The margin now sits under the row itself, where the divider is.
- **A nested row no longer shows the press state of the rows above it.** A branch's child rows are light-DOM children, so their pointer events travel through every ancestor row: pressing a leaf lit up its whole ancestry for a moment. A row now ignores presses that started in a row nested inside it.
- **`nldd-menu` scrolls the highlighted item into view.** During keyboard navigation the consumer sometimes keeps focus (the combo box leaves it in the input), so the browser does not scroll along. The menu now scrolls the minimum: nothing when the item is already visible, one row when stepping past an edge, and all the way back on wrap-around.
- **`nldd-sheet` and `nldd-window` report closing through every route, and ignore closes that are not theirs.** The public `close` event came only from `hide()`, but Escape on a `modeless` overlay closes through the browser's CloseWatcher, which the `cancel` handler cannot reliably stop — a modeless sheet closed silently. In the other direction, a nested component (a date field's popover, say) dispatches its `close` with `composed` and `bubbles`, and that reached the same listener: the sheet emitted its own `close` while it stayed open, and consumers tore down content on an event that was not theirs. Both now emit from whichever route actually closed, once per open cycle, and only from their own dialog.
- **`nldd-window` and `nldd-modal-dialog` no longer close on a drag that ends on the backdrop.** Selecting text or dragging a control inside the overlay and releasing outside counted as a backdrop click. Light dismiss now requires the press and the release to both land on the backdrop, the guard `nldd-sheet` already had.
- **`nldd-sheet` and `nldd-window` take no space in the flow.** Both render a `position: fixed` dialog, so the host only added an empty box. As a block it was a flex item like any other, and inside an `nldd-split-view-pane` it collected the pane's `::slotted` flex-grow and ate the height its siblings needed. Both are `display: contents` now, matching `nldd-modal-dialog` and `nldd-tooltip`.
- **`nldd-popover` moves focus itself on Tab.** Safari does not tab into the contents of a top-layer element: with the popover focused it skipped the whole thing and landed on whatever followed in the document, leaving the popover open behind you. Tab and Shift+Tab now walk the popover's own focusables.
- **`nldd-popover` absorbs the first tap outside itself on a small screen.** There it renders as a bottom sheet with a dimmed backdrop, but a popover backdrop is paint and not a barrier, so one tap dismissed the sheet and activated whatever sat under the dimming.
- **`nldd-popover`: Tab got stuck inside a popover holding a roving-tabindex widget** (a calendar grid, a toolbar). The focus scan counted every `tabindex="-1"` element as focusable, so with a calendar inside it saw 41 day buttons.
- **`nldd-toolbar` hangs its overflow menu in its own shadow root.** On `document.body` the menu went inert (visible but untouchable) as soon as the toolbar sat inside a modal dialog, since everything outside that dialog is inert then. The menu is a popover, so it escapes clipping through the top layer anyway. Each toolbar also gets its own menu id (two toolbars on a page shared one), and a single remaining fluid child now fills the row instead of stopping at half.
- **`nldd-page-footer` aligns the legal bar to the right when there are no start items.** Without them the end area was the only flex child and `space-between` put it at the start.
- **`nldd-side-by-side-split-view` and `nldd-stacked-split-view` follow the scroll mode.** Two of the five split views never took part in the root-scroll distribution, so on a narrow screen they kept clipping at viewport height while the layers inside them had already handed their scrolling to the document. Nothing scrolled at all.
- **`nldd-just-in-time-education`** no longer shows the browser's own focus ring around the whole box, text and arrow included. The container takes focus on open so Escape and the dismiss button are reachable, and it now carries the design system's ring, with an offset, and only when the coach mark was opened from the keyboard.
- **Text selection on controls** — buttons, menu items, tabs and other controls no longer show a selection highlight when dragged over on iOS and older Safari (`-webkit-user-select` alongside the standard property).

## <small>0.8.70 (2026-07-21)</small>

* feat!: nldd-date-picker en nldd-date-field, custom elements manifest en Vue-types (#155) ([e2ce97f](https://github.com/NederlandseDigitaleDienst/design-system/commit/e2ce97f)), closes [#155](https://github.com/NederlandseDigitaleDienst/design-system/issues/155)

### Highlights

- **New `nldd-date-picker`.** A calendar for a single date or a period, usable on its own (inline in a page or a filter panel) and inside `nldd-date-field`. Follows the W3C APG date picker grid: arrow keys move day by day, Page Up/Down a month, Home/End to the week's edges, and the month heading announces itself as you page. Optional ISO week numbers, a configurable first day of the week, and an `isDateUnavailable` callback to block dates. On a narrow screen or a coarse pointer it lays itself out for fingers: it fills the available width, the month navigation moves below the grid with larger buttons, and the month heading grows a step.
- **New `nldd-date-field`.** A text field for a date, with a calendar behind a button. The button opens `nldd-date-picker` in an `nldd-popover` (a bottom sheet on small screens) instead of the browser's own, which could not be dismissed in Safari. With `range` the field shows two inputs with "t/m" between them and stores one ISO 8601 interval (`2026-07-06/2026-07-20`) under one `name`, so a form gets one field rather than two that can disagree. Put your own `nldd-date-picker` in the `picker` slot to control what only a calendar knows, while the field keeps owning the value. And `min` / `max` accept `today` and `today±Nd/w/m/y`, so a relative bound needs no date arithmetic.
- **29 new icons.** Media controls: `play`, `pause`, `play-pause`, `stop`, `forward`, `backward`, `forward-end`, `backward-end`, `forward-frame`, `backward-frame`, each with a filled variant. Plus `exclamation-2-circle` (`medium-priority`), `exclamation-3-circle` (`high-priority`), both also filled, `square-corner-4` (`fit-to-view`), `person-badge-plus` (`add-user`), `antenna-radio-waves` (`broadcast`), `megaphone` and `circle-grid-2x2-top-left-check-mark`. Aliases in brackets; reach for those first, they say what the icon is for.
- **The package describes itself.** It now ships a Custom Elements Manifest, so VS Code and JetBrains give autocomplete and hover documentation for `nldd-*` tags in plain HTML without any setup. Vue consumers get generated template types with `import '@nldd/design-system/vue'`, where a prop carries the component's own type (`size` is `'md' | 'sm'`, not `string`) instead of a hand-written declaration that falls behind on every release.

### Breaking

- **Icons: `batch` in a name is now `badge`.** Three icons show a small badge in the bottom-right corner, sharing that sub-glyph with `person-badge-gear` and `cylinder-split-badge-lock`. None of them shows a stack, so the name was simply wrong. Rename `book-batch-play` to `book-badge-play`, `file-text-batch-check-mark` to `file-text-badge-check-mark` and `file-text-batch-check-plus` to `file-text-badge-check-plus`. The old names are gone, also as aliases: a misspelling kept alive as an alias is a misspelling you keep reading in code review. The `new-text-document` alias follows the rename and needs no change.

### Added

- **`nldd-date-picker`** (inputs) — new component. `value` for a single date, or `range` with `start` / `end`; `min` / `max` accept an ISO date, `today`, or `today±Nd/w/m/y`; `week-numbers` adds an ISO week column; `first-day-of-week` sets the leading column; `isDateUnavailable` (property) blocks individual dates while keeping them reachable with the keyboard; `accessible-label` names the grid; `translations` overrides the Dutch defaults. Fires `input` while a period is half-chosen and `change` once a value is complete.
- **`nldd-date-field`** (inputs) — new component. A text field that reads a typed date generously (`12-3-2026`, `12/03/2026`, `12032026`, ISO) and normalizes on blur, with `nldd-date-picker` behind a calendar button. `value` is ISO, or one ISO 8601 interval with `range`; `min` / `max` accept an ISO date, `today`, or `today±Nd/w/m/y`; `no-picker` drops the button; a `picker` slot takes your own calendar. Form-associated, so it submits under one `name`.
- **Vue template types.** `import '@nldd/design-system/vue'` declares every `nldd-*` tag for Vue's template type-checking, so a Vue consumer no longer maintains a hand-written declaration that falls behind. Generated from the manifest, so it cannot: props carry the component's own types (`size` is `'md' | 'sm'`, not `string`), attributes work both as written in markup (`week-numbers`) and in the form Vue normalizes them to (`weekNumbers`), and events are the prop Vue derives from `@change`.
- **Custom Elements Manifest.** The package now ships `custom-elements.json` and points at it with the `customElements` field, so VS Code and JetBrains give autocomplete and hover documentation for `nldd-*` tags in plain HTML, with no extra setup. It is generated from the source rather than from the documentation, so a union like `'md' | 'sm'` stays a union instead of flattening to `string`. It is also the input for generated framework type declarations.

### Changed

- **Icon: `lightbulb` redrawn.** The glyph was revised; the name is unchanged, so consumers pick up the new drawing without any code change.

### Fixed

- **`nldd-sheet` and `nldd-window` report closing through every route.** The public `close` event came only from `hide()`, but Escape on a `modeless` overlay closes through the browser's CloseWatcher, which the `cancel` handler cannot reliably stop. A modeless sheet therefore closed silently. Both now emit from whichever route actually closed, once per open cycle.
- **`nldd-popover` moves focus itself on Tab.** Safari does not tab into the contents of a top-layer element: with the popover focused it skipped the whole thing and landed on whatever followed in the document, leaving the popover open behind you. Tab and Shift+Tab now walk the popover's own focusables, and only leave (closing it) past the last one.
- **`nldd-popover` absorbs the first tap outside itself on a small screen.** There it renders as a bottom sheet with a dimmed backdrop, but a popover backdrop is paint and not a barrier, so one tap dismissed the sheet and activated whatever sat under the dimming. Tapping the anchor still closes it as before.
- **`nldd-side-by-side-split-view` and `nldd-stacked-split-view` follow the scroll mode.** Two of the five split views never took part in the root-scroll distribution, so on a narrow screen they kept clipping at viewport height while the layers inside them had already handed their scrolling to the document. Nothing scrolled at all. The side-by-side view is the one that decides the mode for everyone, since it fires `single-column-change`, but it never applied the result to itself.
- **`nldd-sheet` and `nldd-window` no longer take space in the flow.** Both render a `position: fixed` dialog, so the host only added an empty box. As a block it was a flex item like any other, and inside an `nldd-split-view-pane` it collected the pane's `::slotted` flex-grow and ate the height its siblings needed. Both are `display: contents` now, matching `nldd-modal-dialog` and `nldd-tooltip`. Every overlay in the system now measures zero in a flex column.
- **`nldd-just-in-time-education`** — the callout no longer shows the browser's own focus ring around the whole box, text and arrow included. The container takes focus on open so Escape and the dismiss button are reachable, and it now carries the design system's ring instead, with an offset, and only when the coach-mark was opened from the keyboard.
- **`nldd-popover`** — Tab no longer gets stuck inside a popover that contains a roving-tabindex widget (a calendar grid, a toolbar). The focus scan counted every `tabindex="-1"` element as focusable, so with a calendar inside it saw 41 "focusable" day buttons and never let focus move on.
- **Text selection on controls** — buttons, menu items, tabs and other controls no longer show a text selection highlight when dragged over on iOS and older Safari (`-webkit-user-select` alongside the standard property).

## <small>0.8.69 (2026-07-16)</small>

* feat: nldd-avatar, content-color token cleanup (breaking), and component fixes (#139) ([482a04f](https://github.com/NederlandseDigitaleDienst/design-system/commit/482a04f)), closes [#139](https://github.com/NederlandseDigitaleDienst/design-system/issues/139)
* ci(release): stop releasing on ci/chore/test, keep releasing what ships (#142) ([25b7645](https://github.com/NederlandseDigitaleDienst/design-system/commit/25b7645)), closes [#142](https://github.com/NederlandseDigitaleDienst/design-system/issues/142)
* ci(review): always post the review as a sticky PR comment (#143) ([d5aa290](https://github.com/NederlandseDigitaleDienst/design-system/commit/d5aa290)), closes [#143](https://github.com/NederlandseDigitaleDienst/design-system/issues/143)
* ci(review): enable track_progress so the review comment can actually be posted (#144) ([38b8483](https://github.com/NederlandseDigitaleDienst/design-system/commit/38b8483)), closes [#144](https://github.com/NederlandseDigitaleDienst/design-system/issues/144)

### Highlights

- **New `nldd-avatar`.** A person or organization avatar: an image, auto-fitting initials (derived from `name` or given explicitly), or a type icon (`person` = circle with a person icon, `organization` = rounded with a building icon). Sizes on the `nldd-icon` scale and fills its container by default. `color="inherit"` fills with the surrounding content color, and `icon-aligned` shrinks the disc to an icon's optical size so it lines up when it replaces an icon.
- **New icon.** `file-text-batch-check-plus` (`new-text-document`).
- **`nldd-activity-indicator` follows its context's content color.** The default spinner now tracks the shared `--context-content-color` channel (so a loader inside a selected list row matches the row's text), falling back to `currentColor` everywhere else.
- **`nldd-button`, `nldd-icon-button` and `nldd-split-button` open a slotted overlay.** Drop an `nldd-menu` or `nldd-popover` in the `popup` slot and the button anchors and toggles it automatically, with no `id`/`anchor` wiring.
- **`nldd-rich-text` opt-in hyphenation.** The `hyphens` attribute enables automatic word breaking for running text (p, li, dd), tuned for long Dutch compounds in narrow columns.
- **`nldd-text-editor` badges and colors bare URLs.** A plainly pasted URL (GFM autolink) now gets the same open-in-new-tab badge and link color as a Markdown link, including `www.` (→ https) and email (→ mailto).
- **`nldd-menu` header and footer slots.** Root-only `header` / `footer` slots hold free content (an account identity header, a short note, a link) outside `role="menu"` — reached with Tab, skipped by arrow navigation. `role="menu"` now lives statically on the item list.
- **Content-color token names standardised** (breaking). The buttons and categories content tokens now follow the global `content-color` / `content-secondary-color` word order, and the cross-component `--context-cell-content-*` channel is renamed to `--context-content-*`.

### Breaking

- **Semantics content-color tokens renamed** (no aliases): `--semantics-buttons-*-primary-content-color` and the `categories` equivalents become `--semantics-*-content-color` (drop `primary`); `--semantics-*-secondary-content-color` become `--semantics-*-content-secondary-color` (qualifier after `content`). Update any consumer CSS that references them.
- **`--context-cell-content-*` renamed to `--context-content-*`** (whole family: `color`, `secondary-color`, `accent-color`, `success-color`, `warning-color`, `critical-color`). Update any consumer CSS that sets or reads these context custom properties.
- **`nldd-button` / `nldd-icon-button` overlay slot renamed `menu` → `popup`** — the slot now accepts an `nldd-menu` or an `nldd-popover`. Change `<nldd-menu slot="menu">` to `slot="popup"`. (`nldd-token` / `nldd-token-field` keep their own menu-only `slot="menu"`.)

### Added

- **Icon** — `file-text-batch-check-plus`, with the `new-text-document` alias.
- **`nldd-rich-text`** — `hyphens` attribute for opt-in automatic hyphenation on running text (requires a correct `lang`); plus an always-on `overflow-wrap: break-word` safety net on paragraphs and list items.
- **`nldd-button` / `nldd-icon-button`** — a `popup` slot that auto-wires a nested `nldd-menu` or `nldd-popover` (anchors it, toggles on click, syncs `expanded` / `aria-haspopup`), mirroring `nldd-split-button`, which now also accepts a slotted `nldd-popover`.
- **`nldd-text-editor`** — a bare / autolinked URL (plain https, `www.`, or an email) now gets the open-in-new-tab badge and the link color, matching Markdown links; scheme-less forms are normalized (`www.` → https, email → mailto). The Markdown link's own address stays the dimmed gray.
- **`nldd-menu`** — root-only `header` / `footer` slots for free content above/below the items, outside `role="menu"` (so they may hold non-menuitem content such as an `nldd-byline`, buttons or links; reached with Tab, skipped by arrow navigation). The regions are unpadded (control spacing with your own content, e.g. `nldd-container`); `role="menu"` is now static on the item list, with the empty-state and drill-in back button as siblings outside it.
- **`nldd-inline-dialog`** — a `variant="loading"` that shows an `nldd-activity-indicator` (a `role="status"` spinner announcing "Laden") in place of the icon, for an empty state that is still loading. Sized to the icon (md/lg), shown instantly, and it overrides an explicit `icon`.
- **`nldd-avatar`** (content) — new component for a person or organization. Fallback chain image → initials → type icon; `type` (`person` / `organization`) drives shape and fallback icon; `size` on the `nldd-icon` scale (empty = fill the container, with initials and icon scaling to the box via container queries); `color` (`default` / `inherit`, where inherit fills with the `--context-content-color` channel or `currentColor` and uses the contrast color for the text); `icon-aligned` shrinks the disc to 5/6 for optical alignment with an icon; wide initials always scale to fit; a dead `src` falls back automatically; `role="img"` with the name as label, or `decorative`.
- **`nldd-page-footer`** — a `width` attribute mirroring a page section: `full` removes the body max-width, or a CSS length overrides it.

### Changed

- **`nldd-activity-indicator`** — the default circle and arc now color from `var(--context-content-color, currentColor)` instead of `currentColor` alone. Behavior is unchanged wherever the channel is unset.
- **`nldd-popover`** — now syncs its open state to a control trigger via the trigger's `expanded` / `popup-type` IDL props (so the trigger's inner button ARIA and disclosure chevron reflect the popover), falling back to `aria-*` attributes for plain element anchors. It also bails on its own anchor-click toggle when driven via `anchorElement`, so it can be nested and driven from a button.
- **`nldd-byline`** — renders its avatars with `nldd-avatar` (both the `avatar-src` path and slotted `nldd-avatar`), so a byline without an image shows initials; a slotted `<img>` still works.
- **`--semantics-buttons-neutral-tinted-divider-color`** — slightly lighter in dark mode (`neutral-450` → `neutral-350`).

### Fixed

- **`nldd-toolbar`** — an `align="center"` title now stays centered when it is the only visible element, including when a `slot="start"` / `slot="end"` item is `display:none` (e.g. a back button hidden on wide viewports). It previously jumped to the left. Center-only routing is measured from real rendering, so a hidden item no longer strands the title.
- **`nldd-toolbar`** — an `align="center"` title also stays centered when only one side (start or end) has items; it previously shifted by one gap toward the empty side, because the balancing spacer subtracted a gap that only exists when that side is non-empty.
- **`nldd-menu`** — a group that is the first item no longer draws a stray top divider when a `header` slot is present (the header's light-DOM element made the group lose `:first-child`).
- **`nldd-sheet`** — a drag that begins inside the sheet (selecting text in an input, dragging a control) and ends on the backdrop no longer dismisses it; only a genuine backdrop click, where the press and the release are both on the backdrop, closes.
- **`nldd-page-footer`** — when the footer is empty and only the Rijksoverheid lintje shows, it now keeps space above the lintje so a preceding tinted page section no longer butts right up against it.
## <small>0.8.68 (2026-07-16)</small>

* ci(review): let the review post inline comments and see the full diff (#141) ([819f241](https://github.com/NederlandseDigitaleDienst/design-system/commit/819f241)), closes [#141](https://github.com/NederlandseDigitaleDienst/design-system/issues/141)

## <small>0.8.67 (2026-07-15)</small>

* ci(review): fetch full history so the review can compute the PR diff (#140) ([a076e03](https://github.com/NederlandseDigitaleDienst/design-system/commit/a076e03)), closes [#140](https://github.com/NederlandseDigitaleDienst/design-system/issues/140)

## <small>0.8.66 (2026-07-13)</small>

* Text-editor improvements, icon set, toolbar & token-field commit-on-blur (#138) ([ca77ddb](https://github.com/NederlandseDigitaleDienst/design-system/commit/ca77ddb)), closes [#138](https://github.com/NederlandseDigitaleDienst/design-system/issues/138)

### Highlights

- **`nldd-text-editor` Markdown refinements.** Indent and outdent are symmetric (one outdent exactly reverses one indent), and ordered lists inside a blockquote are renumbered in sequence like any list.
- **`nldd-token-field` keeps undelimited input.** A value typed without pressing `Enter` or comma is no longer dropped — it commits as a token on blur (with `allow-custom`).
- **`nldd-app-view` document scroll mode.** The layout can hand page scrolling to the document (root) instead of an inner pane (nested), so iOS rubber-band and the collapsing Safari toolbar behave natively.
- **New icons.** `heading-1`…`heading-6`, `paragraph-sign`, `lifebuoy`, `network-structure`, `stack-text`, `wheat` (`harvest`) and `person-circle-badge-plus` (`new-account`).

### Breaking

- **`clipboard-rectangle` icon renamed to `clipboard-square`** — the `paste` icon is reshaped from a rectangle to a square, and the old name is *not* kept as an alias, so `icon="clipboard-rectangle"` no longer resolves. Switch to `clipboard-square`; the `paste` alias already points to it.

### Added

- **Icons** — `heading-1`…`heading-6`, `paragraph-sign`, `lifebuoy`, `network-structure`, `stack-text`, `wheat` and `person-circle-badge-plus`, with `harvest` and `new-account` aliases.

### Changed

- **`nldd-token-field`** — free-typed text now commits as a token on blur (with `allow-custom`), so a value typed without pressing `Enter` or comma is no longer dropped when focus leaves the field.
- **`nldd-toolbar`** — the title can size to `fit-content` with an action slot beside it.
- **`nldd-app-view`** — derives a document-level scroll mode (root vs nested) so the document can own iOS rubber-band and Safari-toolbar scrolling instead of an inner pane.
- **Icons renamed** (old names kept as aliases, so nothing breaks): `centralized-network` → `centralized-structure`, `table-cells` → `rectangle-split-2x3`.

### Fixed

- **`nldd-text-editor`** — indent and outdent are symmetric (one outdent exactly reverses one indent), and ordered lists inside a blockquote are renumbered in sequence like any list (so a quoted `> 4.` isn't left as a misleading stray number that renders as 1).

## <small>0.8.65 (2026-07-08)</small>

* feat: CodeMirror text/code editors + viewer, token-field, FOUC guard, flatter surfaces & fixes (#136 ([e490366](https://github.com/NederlandseDigitaleDienst/design-system/commit/e490366)), closes [#136](https://github.com/NederlandseDigitaleDienst/design-system/issues/136)

### Highlights

- **`nldd-text-editor` — a hybrid Markdown editor.** A CodeMirror 6 editor that shows Markdown source with live styling instead of a separate preview: headings, bold, italic, strikethrough, inline code and fenced code blocks (tinted as one surface, darker where selected), links (with an open-in-new-tab badge), bullet lists (drawn as a filled dot) and ordered lists (auto-renumbered to run in sequence as you type). It stays headless: a command API drives every action and it emits its active state back so a consumer toolbar can own the chrome. `@`-mentions collapse to a token, and opt-in annotations render a tinted range with a count badge that stays anchored across typing, undo/redo, drag-to-move and same-editor cut/paste.
- **`nldd-token-field` — a multi-select input.** Chosen values become dismissible tokens in a wrapping row; options come from a slotted `nldd-menu` that filters as you type, with a chevron picker and full keyboard support (arrow-key roving across tokens, `Backspace` to step onto and remove one, comma or `Enter` to add free-typed values with `allow-custom`). It participates in forms through `ElementInternals` (one submitted entry per value), supports `readonly` / `required`, and seeds its initial values from a comma-separated `values` attribute.
- **New icons.** Seventeen icons — `at`, `highlighter`, `strikethrough`, `indent-increase` / `indent-decrease`, `markdown-rectangle`, `rectangle-chevron-left-forward-slash-chevron-right`, `house-and-appartment-building`, `parking-sign-square`, `arrow-up-out-bucket`, `rectangle`, `rectangle-split-2x1` / `rectangle-split-3x1`, `square-grid-3x3`, `tree-structure` and `sidebar-left` / `sidebar-right` — with `indent` / `outdent`, `code-block`, `markdown`, `parking`, `upload`, `columns-2` / `columns-3`, `apps` and `hierarchy` aliases.
- **`nldd-code-editor` and `nldd-code-viewer` on CodeMirror 6.** Both are rebuilt on the same CodeMirror 6 foundation as the new text editor, for consistent syntax highlighting across many grammars (yaml, json, javascript, typescript, css, html, xml, bash, markdown, rust, gherkin, toml, sql, python). The code editor gains `simple` (bare, caret-only) and `input-field` variants, `rows` / `resize` sizing, line numbers and line wrapping; the read-only code viewer keeps its copy button and gains `simple` / `box` variants and a `tinted` / `base` background.
- **Built-in FOUC guard.** `@nldd/design-system/styles` now keeps the page hidden until every custom element has upgraded (or a 200ms fallback), so pre-upgrade web components no longer flash unstyled.
- **No more position flash on popovers.** `nldd-menu`, `nldd-popover`, `nldd-tooltip` and `nldd-just-in-time-education` no longer flash at the popover's default spot before Floating UI places them; each stays hidden until it is positioned.
- **Flatter, rectangular surfaces.** Corner radii are removed from `nldd-hero` (every element is now rectangular) and from `nldd-blockquote` (and blockquotes inside `nldd-rich-text`), which also drops its top border and top padding so a quote sits flush against a plain left rule.

### Breaking

- **`accessible-labelledby` renamed to `accessible-labelled-by`** — the design-system attribute on `nldd-segmented-control`, `nldd-radio-button-group` and `nldd-toggle-button-group` now separates the words. The property stays `accessibleLabelledBy` and the forwarded native `aria-labelledby` is unchanged; only the DS attribute name changes. Consumers using `accessible-labelledby` must switch to `accessible-labelled-by`.
- **Default values are kept out of the DOM** — reflected enum and empty-string defaults are no longer written as attributes (e.g. a `nldd-button` with the default size no longer renders `size="md"`, and an empty `supporting-text` is omitted). Non-default values still reflect, so `:host([attr=…])` styling, framework property binding and inspector editing keep working. External CSS or scripts that matched a *default* attribute (e.g. `nldd-button[size="md"]` or `getAttribute('size') === 'md'`) should read the property instead. `type` and `inherit`-style props are intentionally left reflected for now.
- **`nldd-combo-box` no longer commits free-typed values by default** — a typed value that matches no menu option is now discarded on Enter/blur (the input reverts to the current value) unless the new `allow-custom` attribute is set. Previously such values were always emitted via `change`.
- **`nldd-hero` corners removed** — `nldd-hero` is now always rectangular and the `media-corner-position` attribute (added in 0.8.64) is gone. A no-media `main-background="base"` hero takes a full border instead of only the two corner-adjacent sides.

### Added

- **Button inline-padding tokens** — `--semantics-buttons-{size}-inline-padding`, `--semantics-buttons-{size}-has-supporting-text-inline-padding` and `--semantics-buttons-{size}-is-icon-only-inline-padding` encode the icon-centering padding `(min-size − icon-size) / 2` once in the semantic layer. `nldd-button`, `nldd-icon-button`, `nldd-toggle-button`, `nldd-segmented-control` and `nldd-tab-bar` items all reference them, with `--_block-padding` / `--_inline-padding` locals.
- **`nldd-text-editor`** — a headless, hybrid Markdown editor (CodeMirror 6). Live source styling for headings, `**bold**`, `*italic*`, `~~strikethrough~~`, inline code, fenced code blocks (one tinted surface), links (plus an open-in-new-tab badge), bullet lists (a styleable filled dot) and ordered lists (renumbered to stay 1, 2, 3). `simple` and `input-field` variants, `sans` / `mono` fonts, `rows` / `resize` / `wrap`, and a form value that is always clean Markdown. A command API (`toggleBold`, `setList`, `setHeading`, `indent` / `outdent`, `toggleLink`, `toggleCodeBlock`, `undo` / `redo`, `copy` / `cut` / `paste`, `runCommand`) plus a `nldd-text-editor-state` event let a consumer toolbar own the chrome; selected text can be dragged to move it (shadow-DOM-safe). `@`-mentions collapse to a token from a consumer `mentionSource` and fire `nldd-text-editor-mention`. Opt-in annotations (`annotatable` + `annotations`) render a tinted range with a count badge, anchored by clean offset and preserved across edits, undo/redo, drag and same-editor cut/paste.
- **FOUC guard in `@nldd/design-system/styles`** — the page stays hidden until every custom element upgrades (`:defined`) or a 200ms fallback, whichever comes first; pure CSS, no JS. Also available standalone at `@nldd/design-system/styles/fouc`.
- **Icons** — `at`, `highlighter`, `strikethrough`, `indent-increase`, `indent-decrease`, `markdown-rectangle`, `rectangle-chevron-left-forward-slash-chevron-right`, `house-and-appartment-building`, `parking-sign-square`, `arrow-up-out-bucket`, `rectangle`, `rectangle-split-2x1`, `rectangle-split-3x1`, `square-grid-3x3`, `tree-structure`, `sidebar-left` and `sidebar-right`, with `indent` / `outdent`, `code-block`, `markdown`, `parking`, `upload`, `columns-2` / `columns-3`, `apps` and `hierarchy` aliases.
- **`nldd-token-field`** — a multi-select input: chosen values render as dismissible `nldd-token`s, options come from a slotted `nldd-menu` (filtered as you type) with a chevron picker button. Keyboard navigation with a single roving tab stop over the tokens (arrow keys move between them; removing a token — via `Backspace` / `Delete`, its ✕, or a menu action — keeps focus in the row, on the next token or the input); when the input is hidden (every value chosen, no custom values, no options left) the token row is the field's only tab stop, so tabbing in lands on the first token and choosing the final value moves focus onto that last token. With `token-control="menu"` each token trades its ✕ for a ⌄ that opens a per-token action menu, supplied as `nldd-token` prototypes in `slot="template"` — a keyless one is the shared menu, a `data-value="X"` one overrides value X — cloned into each token and opened with Enter / Space / ArrowDown when the token is focused; a choice fires `token-action` (`{ value, action }`) for the app to handle. Comma / `Enter` custom values via `allow-custom`, `type` / `autocomplete` / `no-spellcheck`, `readonly` / `required`, `ElementInternals` form participation (one submitted entry per value) and a comma-separated `values` attribute for declarative use.
- **`nldd-combo-box` `allow-custom`** — opt in to committing free-typed values that match no menu option (see Breaking). On open the first option is now highlighted so `Enter` selects it.
- **`nldd-collection` `gap`** — a `gap` attribute sets a fixed inter-item gap, overriding the responsive default.
- **`nldd-icon-button` `no-tab`** — takes the button out of the tab order (`tabindex="-1"`) for a control owned by a roving container (e.g. an `nldd-token` in `nldd-token-field`); it stays mouse- and script-focusable.
- **`nldd-tab-bar` `disabled`** — disables the whole bar: it dims, stops responding to pointer input, and drops every tab out of the tab order with `aria-disabled` set, so keyboard activation and link navigation are suppressed too.

### Changed

- **`nldd-code-editor`** — rebuilt on CodeMirror 6, sharing a foundation and highlight style with the code viewer and text editor. A `simple` (bare, flush, caret-only) and an `input-field` (framed surface) variant, `rows` / `resize` / `wrap` sizing, `line-numbers`, and highlight grammars for yaml, json, javascript, typescript, css, html, xml, bash, markdown, rust, gherkin, toml, sql and python. Clicking the padding or a line number now places the caret, and the accent caret is used in both variants.
- **`nldd-code-viewer`** — rebuilt on a read-only CodeMirror 6 view, so its highlighting matches the editors. `simple` / `box` variants, a `tinted` / `base` box background, `language`, `wrap`, and the copy-to-clipboard button (hide it with `no-copy`).
- **Consistent item padding** — `nldd-button`, `nldd-icon-button`, `nldd-toggle-button`, `nldd-segmented-control` and `nldd-tab-bar` items now share one block/inline padding mechanism driven by the new tokens. `nldd-toggle-button` (xs/sm) and `nldd-segmented-control` (sm) gain slightly tighter inline padding to match the button family, resolving a prior inconsistency.
- **`nldd-multi-line-text-field` default `resize`** — the default changed from `resize="vertical"` to `resize="auto"`: the field now auto-grows with its content (no drag handle) by default. Consumers who relied on the implicit vertical drag handle must set `resize="vertical"` explicitly.
- **`nldd-token`** — reworked and moved to the content category. Its label now comes from a `text` attribute (the default slot stays as a fallback). `control="menu"` renders a trailing chevron button (matching the dismiss ✕) that opens a slotted `nldd-menu` as a popover the token owns — open/close, `expanded` state, focus, and Enter / Space / ArrowDown to open it when the token itself is focused in a roving container such as `nldd-token-field`; the menu items own their `select`. This replaces the old whole-token menu button and its consumer-managed `toggle` / `controls` wiring. The whole-token focus ring is forced on a scripted focus so roving containers highlight it (incl. Safari), a `dismiss`/`menu` control button now shows its own border, a `menu-text` label was added, and a `roving` attribute takes the control button out of the tab order so a container like `nldd-token-field` stays a single tab stop.

### Fixed

- **Popover positioning** — `nldd-menu`, `nldd-popover`, `nldd-tooltip` and `nldd-just-in-time-education` no longer flash at the popover's default position for a frame before Floating UI places them.
- **`nldd-multi-line-text-field`** — the configured `rows` is now the minimum height in every resize mode, not only `resize="auto"`; a fixed or non-resizable field no longer collapses below its `rows`.
- **`nldd-banner` renders under frameworks that build elements via `document.createElement`** — aria attributes are now set in `connectedCallback` instead of the constructor, which previously threw `NotSupportedError` (e.g. under Vue) and aborted the render, so banners never appeared.
- **`nldd-text-editor` annotation undo** — annotation offsets are clamped to the document length, preventing a range error during undo when the history transiently shrinks the document.
- **`nldd-menu` empty state** — a menu whose items are all disabled no longer shows the "no options" empty state on top of the still-visible items; emptiness counts shown items, not just navigable ones.
- **`nldd-sheet` and `nldd-window` close** — only the overlay's own `nldd-top-title-bar` dismiss closes it; a `dismiss` bubbling up from another component inside it (an `nldd-token` remove button, an `nldd-banner`, an `nldd-document-tab-bar`) no longer closes the whole overlay.
- **`nldd-toolbar` overflow menu** — items that collapse into the overflow `⋯` menu now forward their activation to the original item (so a click in the overflow menu fires the item's `select`) and keep their state in sync with the originals, instead of the overflow clones going stale.
- **`nldd-sheet` content sizing** — only a slotted `nldd-page` grows to fill the sheet, so other direct children keep their intrinsic height instead of being stretched.

## <small>0.8.64 (2026-07-01)</small>

* feat: filterable listbox, sidebar-section, hero media, container lanes + box-sizing hardening (#135) ([bf48d70](https://github.com/NederlandseDigitaleDienst/design-system/commit/bf48d70)), closes [#135](https://github.com/NederlandseDigitaleDienst/design-system/issues/135)

### Highlights

- **A filterable listbox for `nldd-list`.** New `type="listbox"` turns a list into a combobox-pattern listbox: it renders its own search input, `.list__items` becomes a `role="listbox"` of `role="option"` items, and the active option moves via `aria-activedescendant` while focus stays in the input (the highlight is gated on input focus). Filtering stays consumer-managed; `toolbar` and `search-bar-end` slots and an `accessible-label` round it out.
- **`nldd-sidebar-section` page section.** A sidebar beside the main content: a sticky, scrollable tinted box (max 320px) when the section is wide, collapsing into a left sheet (a bottom sheet on mobile) with a built-in title bar when it gets narrow. The switch follows the section's own width (a ResizeObserver), not the viewport, so it adapts to the space it sits in; `no-collapse` opts out and stacks the sidebar above the main instead. Ideal for list and overview pages with a filter sidebar, or long articles with a table of contents.
- **Configurable `nldd-hero` media.** A `media-aspect-ratio` (default 21/9) plus `media-src` / `media-srcset` / `media-sizes` / `media-alt` render the hero image internally, so a simple hero needs no slotted `<img>`; slotted media still wins when present. (The old `media-corner` attribute is renamed to `media-corner-position` — see Breaking.)
- **Definition lists in `nldd-rich-text`.** Responsive `dl` / `dt` / `dd` term-definition layout, so glossaries and key/value content render as aligned term/definition pairs that adapt to the available width.
- **`nldd-card` as a link.** `href` / `target` / `rel` turn the whole card into a clickable link via an overlay anchor; `target="_blank"` auto-resolves `rel` and announces a new-tab hint, and `accessible-label` names the link without a double announcement.

### Breaking

- **`nldd-window`** — no longer draggable: drag-to-move added more complexity than a window inside a browser tab warrants. The `movable` attribute and the `window-drag-handle` hook are removed; the window stays positionable via `top`/`left`/`right`/`bottom`/`centered`. For genuine window management, open content in a new browser tab instead.
- **`nldd-breadcrumbs`** — no auto-collapse: the `no-collapse` attribute and the ellipsis expand button are removed. The trail always renders in full and wraps onto multiple lines.
- **`nldd-hero`** — the `media-corner` attribute is renamed to `media-corner-position` (freeing the `media-corner` namespace for the new media attributes).

### Added

- **`nldd-list` listbox** — `type="listbox"`: a filterable combobox-pattern listbox with a built-in search field, `role="listbox"`/`role="option"` items, an active option that moves via `aria-activedescendant` (focus stays in the input), plus `toolbar` and `search-bar-end` slots and an `accessible-label`.
- **`nldd-hero` media** — `media-aspect-ratio` (default 21/9) plus `media-src` / `media-srcset` / `media-sizes` / `media-alt` render an internal `<img>`; slotted media still wins when present. (See Breaking for the `media-corner` rename.)
- **`nldd-rich-text` definition lists** — responsive `dl` / `dt` / `dd` term-definition layout.
- **`nldd-card` links** — `href` / `target` / `rel` make the whole card a clickable link via an overlay anchor; `target="_blank"` auto-resolves `rel` and announces a new-tab hint, and `accessible-label` names the link.
- **`nldd-container`** — fills the full width of a flex parent (`width: 100%` + `box-sizing: border-box`).
- **`nldd-container` lanes** — `layout="lanes"`: native CSS grid-lanes where supported, CSS multicol fallback otherwise (CSS-only, no JS). Honours `gap` on both axes and `column-count`.
- **`nldd-sidebar-section`** — a page section with a left sidebar: a sticky, scrollable tinted box (max 320px) beside the main when wide, collapsing into a left sheet (bottom on mobile) with a default title bar (the `sidebar-label` as title plus a close button, overridable via the `sheet-top-title-bar` slot) when narrow. The collapse is container-driven (the section's own width via a ResizeObserver), and `no-collapse` stacks the sidebar above the main instead. It reflects a read-only `collapsed` attribute, fires `collapse-change`, and exposes `show()` / `hide()` / `toggle()` for the sheet (the consumer owns the trigger, revealed via `[collapsed]`). Tunable via `width`, `sticky-top` / `sticky-bottom` (default 16px) and `sidebar-label`.
- **`nldd-top-navigation-bar`** — a `width` attribute caps the bar content to a max-width so it lines up with page-section content; `full` spans the full width, or a CSS length overrides the default.

### Changed

- **Link colors** (default/hover/active, light + dark) now use the `accent` palette instead of `lintblauw`.
- **`nldd-search-field`** — clicking the leading icon or the field's gutter now focuses the input (native `<label>`, no JS); an empty field no longer reserves a dead click zone on the right.
- **`nldd-navigation-split-view`** — `sidebar` is renamed to `primary-sidebar`; the old slot, attributes and sheet methods keep working as deprecated aliases.
- **`nldd-icon`** — the `privacy` alias now points at `shield-lock` (was `hand`).
- **`nldd-button`** — the space between the icons and the label is now a flex gap on the button content instead of padding on the text, so text-only buttons share the same inline edge padding as icon buttons (text buttons end up marginally tighter; the icon-to-label spacing is unchanged).
- **`nldd-collection`** — the `list` layout is renamed to `stack` to match `nldd-container`.

### Fixed

- **`nldd-list`** — switching `variant` at runtime (box to simple) no longer leaves items wrongly boxed; the list now drives `variant`/`type` onto its items instead of relying on a per-item observer.
- **`nldd-just-in-time-education`** — the callout is positioned absolutely so it scrolls natively with the page, fixing the Safari bounce.
- **`nldd-rich-text`** — table columns size to their content: the `th` min-width is unset on containers ≥ 641px (the data cells already did this), and inline code inside cells may wrap so long tokens (e.g. `type_spec.precision`) no longer force a column wide.
- **`nldd-rich-text` / `nldd-container`** — the rich-text host (and container slotted items) now use `box-sizing: border-box`, so padding or a border no longer makes the element overflow its slot or grid/column track.
- **All component hosts** now pin `box-sizing: border-box`, so a consumer's global box-sizing reset (e.g. Tailwind Preflight) can no longer change a component host's box model.

## <small>0.8.63 (2026-06-18)</small>

* feat: just-in-time-education, list arrow-key navigation, activity-indicator overlay, plus consumer-r ([1e6bf86](https://github.com/NederlandseDigitaleDienst/design-system/commit/1e6bf86)), closes [#130](https://github.com/NederlandseDigitaleDienst/design-system/issues/130)

### Highlights

- **`nldd-just-in-time-education` coach-mark.** A new component for in-context guidance: anchored to a control with a curved dashed arrow, a dimming overlay, and three dismiss routes. Near a viewport edge it degrades gracefully — the arrow shortens first, then the card narrows (down to a usable floor), and the arrow drops once it would fall below its minimum.
- **`nldd-activity-indicator` overlay mode.** Put content in the default slot and the indicator overlays it on a small rounded panel over a frosted backdrop, making the content `inert` while loading; fades in and out via the loading state. (See Breaking.)
- **`nldd-status-bar` now mounts under Vue, React and other `createElement`-based frameworks** (reported by a consuming team). The ARIA setup moved from the constructor to `connectedCallback`: a custom-element constructor may not add attributes, so `document.createElement` previously threw `NotSupportedError` and the bar never upgraded (no shadow root, no role, height 0).
- **`nldd-inline-dialog`** no longer trips Lit's change-in-update warning on the initial slot sync (reported by a consuming team).
- **List arrow-key navigation.** Opt-in `arrow-navigation` on `nldd-list`: ArrowUp/Down move focus between the interactive items (wrapping), Home/End jump to first/last, and the list becomes a single tab stop so Tab moves past the rest. Focus only (selection stays consumer-managed). For simple lists where each item has one action; mutually exclusive with `reorderable`.

### Breaking

- **`nldd-activity-indicator`:** a custom indicator override moved from the default slot to the new `indicator` slot, since the default slot now holds the wrapped content — `<nldd-progress-bar slot="indicator">`.
- **`nldd-list-item` translation key** `components.list-item.opens-in-new-tab-label` was renamed to `components.list-item.opens-in-new-tab-text`; update any `translations` override.

### Added

- **"Opens in new tab" announcement** on `nldd-button`, `nldd-icon-button` and `nldd-link` for `target="_blank"` links, mirroring `nldd-list-item` (WCAG 2.1 SC 3.2.2). Wording overridable via `translations`.
- **`nldd-byline` single avatar** via `avatar-src` / `avatar-srcset` attributes — no slot needed for one avatar.

### Fixed

- **`nldd-tab-bar` stays within its container** and truncates overflowing item text with an ellipsis (column-grid layout); short tabs keep their own width and icon-only items keep their fixed size. It also no longer self-selects in navigation mode.
- **`nldd-list-item` press feedback no longer flashes while scrolling on touch** — it is cleared when the touch turns into a scroll (`pointercancel`).
- **`nldd-collection`** shows its scroll controls and edge fade only when the content actually overflows.
- **`nldd-page-footer`** with no content shows only the accent line, without the gray surface.
- `width: 100%` fixes on `nldd-form-field`, `nldd-form-actions` and `nldd-document-tab-bar`.

## <small>0.8.62 (2026-06-16)</small>

* fix(list): fill the width under justify-self: start parents (rich-text) (#129) ([fd11dc3](https://github.com/NederlandseDigitaleDienst/design-system/commit/fd11dc3)), closes [#129](https://github.com/NederlandseDigitaleDienst/design-system/issues/129)
* ci(release): generate the plugin version after the npm version bump (#128) ([75bc4dd](https://github.com/NederlandseDigitaleDienst/design-system/commit/75bc4dd)), closes [#128](https://github.com/NederlandseDigitaleDienst/design-system/issues/128)

## <small>0.8.61 (2026-06-16)</small>

* feat!: edge & document icons, list-item links, automatic bar-split-view dividers, and dark-mode fixe ([32e05fa](https://github.com/NederlandseDigitaleDienst/design-system/commit/32e05fa)), closes [#127](https://github.com/NederlandseDigitaleDienst/design-system/issues/127)

### Highlights

- **Edge-navigation and document icons.** New `arrow-left-to-line` / `arrow-right-to-line` and `chevron-left-to-line` / `chevron-right-to-line` glyphs for "move to edge" affordances, a `file-text-stack` document icon, and an `open-new-page` alias.
- **Automatic `nldd-bar-split-view` dividers (breaking).** Dividers now appear only where the main pane meets an adjacent bar, on every breakpoint; the consumer-managed `no-divider` attribute is removed.
- **List rows can open in a new tab.** `nldd-list-item` forwards `target` and `rel` to its anchor.
- **Dark-mode and layout polish.** Neutral tags and banners no longer blend into a tinted surface in dark mode, alongside `nldd-button` full-width / disclosure-gap and `nldd-toolbar` item-sizing fixes.

### Breaking

- **`nldd-bar-split-view`** — dividers are now placed automatically wherever the main pane meets an adjacent bar (directly above and/or below it), at every breakpoint including `sm`, and never between two stacked bars on the same side. The consumer-managed `no-divider` attribute is **removed and ignored** — drop any usage. Bars on `sm` now show a divider where they meet main (previously `sm` had none).

### Added

- **Icons** — `arrow-left-to-line` / `arrow-right-to-line` and `chevron-left-to-line` / `chevron-right-to-line` ("move to edge" affordances), `file-text-stack` (with `documents` aliases), and an `open-new-page` alias for `square-arrow-right-top`.
- **`nldd-list-item`** — forwards `target` and `rel` to the underlying `<a>`, so a link row can open in a new tab (`target="_blank" rel="noopener noreferrer"`). With `target="_blank"` it also injects a visually hidden "opens in new tab" announcement for assistive technology (WCAG 2.1 SC 3.2.2), overridable via the `translations` property.

### Fixed

- **`nldd-toolbar`** — toolbar item sizing (`width` / `min-width` / `max-width`) is now read as a DOM property as well as an attribute, so framework-set values (e.g. a Vue `width` binding) are no longer missed; real values reflect back to attributes while defaults stay unset.
- **`nldd-button`** — `full-width` no longer stretches the button vertically inside a column flex parent, and the disclosure icon (when `expandable`) no longer doubles the trailing gap.
- **`nldd-tag` / `nldd-banner`** — the neutral tinted background no longer collapses onto the tinted surface in dark mode (both resolved to the same gray, hiding the chip); it now sits a step lighter, with its border preserved.

## <small>0.8.60 (2026-06-16)</small>

* fix(plugin): laat plugin-versie de pakketversie volgen (#126) ([d90d9fd](https://github.com/NederlandseDigitaleDienst/design-system/commit/d90d9fd)), closes [#126](https://github.com/NederlandseDigitaleDienst/design-system/issues/126)
* refactor(skills): vouw ontwerprichtlijnen in de nldd-consumer-skill (#125) ([a53eaef](https://github.com/NederlandseDigitaleDienst/design-system/commit/a53eaef)), closes [#125](https://github.com/NederlandseDigitaleDienst/design-system/issues/125)

## <small>0.8.59 (2026-06-15)</small>

* feat!: richer menus, multi-level mobile nav, keyboard-shortcut variants, and a loading backdrop (#12 ([8b01ea9](https://github.com/NederlandseDigitaleDienst/design-system/commit/8b01ea9)), closes [#124](https://github.com/NederlandseDigitaleDienst/design-system/issues/124)

### Highlights

- **Richer menus.** `nldd-menu` items can now be links (`href`) and show keyboard-shortcut hints, and the menu sizes to its content up to a viewport-aware maximum.
- **Multi-level mobile navigation.** The `nldd-top-navigation-bar` mobile menu sheet now supports nested, multi-level menus with drill-down navigation and a back button per level.
- **Keyboard-shortcut variants.** `nldd-keyboard-shortcut` gained `box` and `simple` variants, `sm` / `md` / `inherit` sizes and `neutral` / `inherit` colors, so a shortcut fits both a standalone keycap and inline running text.
- **Loading backdrop.** `nldd-activity-indicator` can dim and blur the content behind it while loading (opt-in `backdrop`), and a static-skeleton-loading principle was added to the `Docs/Ontwerprichtlijnen` reference.

### Breaking

- **`nldd-menu`** — the `translations` key `components.menu.back` was renamed to `components.menu.back-action` (matching the existing `components.menu.submenu-back-action`); the rendered label is unchanged. Update any `translations` override that sets the old key.

### Added

- **`nldd-menu`** — menu items accept an `href` (rendered as a real `<a>`, so middle-click and open-in-new-tab work) and a keyboard-shortcut hint (`shortcut`, `shortcut-mac`, `shortcut-windows`, `shortcut-linux`); the menu now sizes to its content between a minimum and `min(100vw - inset, 640px)`, with an explicit `width` to pin it.
- **`nldd-keyboard-shortcut`** — a `box` (keycap) and `simple` (plain-text) variant, `sm` / `md` / `inherit` sizes (the `inherit` size scales with the surrounding text), and `neutral` / `inherit` colors (the latter follows `currentColor`, e.g. on a colored panel).
- **`nldd-activity-indicator`** — an opt-in `backdrop` that dims and blurs the content underneath while loading: the context parent background color (fallback: base surface) at one minus the disabled opacity, plus a backdrop blur.
- **`nldd-top-navigation-bar`** — the mobile menu sheet supports multi-level (drill-down) menus, with a back button per level.

### Changed

- **`nldd-byline`** — on a small container (≤ sm), a byline with two or more avatars stacks the avatar row above the names so the text keeps the full width; single-avatar bylines stay inline.

### Fixed

- **`nldd-hero`** — full-width media (`main-width="full"`) now stacks beside the text panel instead of behind it, so the media's rounded corner is no longer hidden by the panel.
- **`nldd-multi-line-text-field`** — with `resize="auto"`, the configured `rows` is honored as a minimum height, so the field no longer shrinks below it (it still grows with content).
- **`nldd-top-navigation-bar`** — menu sheet list items render as real `<button>` elements.

## <small>0.8.58 (2026-06-12)</small>

* feat!: status bar, byline, hero, on-color support, and rich-text width zones (#123) ([5932b63](https://github.com/NederlandseDigitaleDienst/design-system/commit/5932b63)), closes [#123](https://github.com/NederlandseDigitaleDienst/design-system/issues/123)

### Highlights

- **Three new components.** `nldd-status-bar` (a 24px page-level status strip with a deep background per variant, optionally a link or button), `nldd-byline` (author/editor line with overlapping avatars, a name and supporting text) and `nldd-hero` (a rijkshuisstijl page header with the shape-language rounded corner and a positionable text panel).
- **On-colored surfaces.** `color="inherit"` on `nldd-title` and `nldd-rich-text`, plus `inherit-filled` / `inherit-tinted` variants on `nldd-button` and `nldd-icon-button`, let text and controls take their color from a colored panel (the hero, a filled category) with guaranteed contrast.
- **Rich-text width zones.** Tables, code blocks and components now span wider than the reading column by default, with a `data-width` per-child override. *(Breaking.)*
- **Breadcrumbs collapse** deep trails behind an ellipsis by default. *(Breaking.)*
- **`coolgray` removed** as a category/color value, and **`nldd-list-item`** now opts into its button mode with a boolean `button` attribute. *(Breaking.)*
- **Category color styles.** Every category color now comes in three styles — `filled` (saturated), `tinted` (a soft tint with colored text and a same-hue outline) and `reference` (the true rijkshuisstijl brand color) — addressed as `--semantics-categories-{color}-{style}-*`. `nldd-tag` and `nldd-banner` adopt `tinted`; the hero paints its panel with `reference`. *(Breaking.)*
- **Design-guidelines reference.** A new `Docs/Ontwerprichtlijnen` Storybook page gathers the design system's interface principles — input and forms, navigation, feedback, microcopy, visual hierarchy and process — as one reference for design and review.

### Breaking

- **`nldd-list-item` interactive mode** — `type="button"` is replaced by the boolean `button` attribute, aligning the opt-in across default-static components (`nldd-list-item`, `nldd-status-bar`): `href` = link, `button` = button, neither = static. The `ListItemType` export is removed.
- **`nldd-breadcrumbs`** — trails of four or more levels now collapse by default to `Home › … › {parent} › {current}`. The ellipsis is a button that reveals the hidden levels in place (they stay in the DOM for crawlers). Set `no-collapse` to always show the full trail.
- **`nldd-rich-text` width zones** — children other than text now span wider by default. Text (headings, paragraphs, lists, `div` / `section`) and blockquotes stay at the reading measure; `img` / `figure` / `video` / `iframe` and tables take the wide accent; code blocks and components span the full column. Override per child with `data-width="main|wide|full"`.
- **`coolgray` removed** — no longer a color/category value on `nldd-badge`, `nldd-tag`, `nldd-progress-bar`, `nldd-progress-circle` or the hero `main-background`; the matching filled-semantics and component tokens are gone. The `neutral` palette (which aliases the coolgray primitives) is unaffected.
- **`--components-banner-content-secondary-color` removed** — banner supporting text now always uses the primary content color. Consumers who overrode this token to recolor the supporting text will need to remove that override.
- **Category tokens renamed and regrouped** — `--semantics-categories-filled-{color}-*` is now `--semantics-categories-{color}-filled-*`, grouped per color and moved directly below the content colors. `border-color` is renamed `highlight-border-color`, and `content-color` splits into `primary-content-color` / `secondary-content-color`.
- **Per-component category tokens removed** — the `--components-{badge,tag,progress-bar,progress-circle,banner}-{color}-{background,border,content,icon}-color` pass-throughs are gone; these components now read the `--semantics-categories-{color}-{style}-*` tokens directly. Point any external references at the semantic category tokens.

### Added

- **`nldd-status-bar`** (status & feedback) — a 24px-high, full-width status strip with a deep background per variant (`neutral`, `accent`, `success`, `warning`, `critical`). Text-only; set `href` to make the whole strip a link or `button` to make it a button, otherwise it is static. `role` / `aria-live` follow the variant.
- **`nldd-byline`** (content) — a byline with an optional `avatars` slot (overlapping, ring-separated images), a name line and supporting text. The name and supporting text accept rich content via slots (e.g. a `<time>` element or a link).
- **`nldd-hero`** (layout / page sections) — a rijkshuisstijl page header: a media surface with exactly one rounded corner (radius derived from the logo ribbon width) and a text panel placeable on six positions (`main-position`) at `1/2`, `2/3`, `3/4` or `full` width (`main-width`). `main-background` paints the panel with the reference (true brand) category color, identical in light and dark mode; without media the panel fills the hero.
- **`color="inherit"`** on `nldd-title` and `nldd-rich-text` — all text follows the surface color (`currentColor`) for use on colored panels; links keep their underline, secondary text takes a reduced-opacity tier.
- **`inherit-filled` and `inherit-tinted` button variants** on `nldd-button` and `nldd-icon-button` — derive their colors from `currentColor` for colored surfaces. `inherit-filled` uses the surface color as its label via `--context-parent-background-color`, with a white/black contrast flip as fallback. Both support the `expanded` state, and their supporting text takes the full label color (not a faded tier) so it keeps the same guaranteed contrast.
- **Brand ribbon tokens** — `--semantics-brand-ribbon-{sm,md,lg}-width`, the rijkslogo ribbon width that also drives the hero corner radius.
- **On-color tokens** — `--semantics-content-secondary-opacity` (secondary-text opacity tier) and `--semantics-content-contrast-color` (the white/black-against-`currentColor` flip).
- **`nldd-blockquote`** accepts an `nldd-byline` as its `attribution` (the leading em-dash is dropped for a byline).
- **Rich-text images** get the controls medium corner radius.
- **Category `tinted` and `reference` color styles** — alongside `filled`, each category color exposes a `tinted` style (a soft tint with a same-hue outline and colored text, ~525 steps deeper for AA contrast) and a `reference` style (the true rijkshuisstijl brand color, identical in light and dark mode via a mirrored step). Each style provides `background`, `highlight-border`, `primary-content` and `secondary-content` colors.

### Changed

- **Banner supporting text** now uses the primary content color instead of the secondary color.
- **`nldd-button-group`** keeps full width in its horizontal orientation, so full-width children stretch; content-sized buttons still sit at the start of the row.
- **`nldd-tag`** now uses the `tinted` category style — a soft tinted fill with same-hue text and a subtle same-hue outline, replacing the saturated filled look.
- **`nldd-banner`** is repainted from the shared category `tinted` tokens (its bundled `--components-banner-{color}-*` tokens are removed); the icon takes the saturated `reference` brand color (it is decorative, so the softer contrast against the tint is acceptable).

### Fixed

- **`nldd-code-viewer`** — prevent iOS text autosizing from inflating the code on mobile.

## <small>0.8.57 (2026-06-09)</small>

* feat!: lg size, highlight borders, new icons, and toolbar/input refinements (#122) ([e9f0570](https://github.com/NederlandseDigitaleDienst/design-system/commit/e9f0570)), closes [#122](https://github.com/NederlandseDigitaleDienst/design-system/issues/122)

### Highlights

- **A coordinated `lg` size** across the action and navigation controls — `nldd-button`, `nldd-icon-button`, `nldd-button-bar`, `nldd-split-button`, `nldd-toolbar`, `nldd-tab-bar`, `nldd-toggle-button`, and `nldd-segmented-control` — for larger touch targets and stacked icon-over-text action-bar affordances.
- **`neutral-base` button variant** — a new low-emphasis variant backed by a dedicated token set (neutral-base, per-state secondary-content, highlight-border).
- **Highlight border for controls and control groups** — a per-state highlight border drawn through an `::after` overlay (so it spans dismiss buttons instead of being clipped), both on individual controls (buttons, tokens, dropdowns) and as a single grouped border around control groups (steppers, pagination, tab bars, toggle and segmented controls, document tabs, split buttons, button bars).
- **`nldd-toolbar` items and title as elements** — `nldd-toolbar-item` and `nldd-toolbar-title` are declared custom elements that render and size their own box (`width` / `min-width` / `max-width`); the toolbar measures and lays them out, accepts `nldd-menu-group` in the overflow menu, and overflows items that share an explicit `priority` together.
- **35 new icons** — `accessibility` (`a11y`), `app`, `arrow-left-right`, `binoculars` (`explore`, `discover`), `blocks-9` (`building-blocks`), `book-batch-play`, `brick-wall`, `centralized-network`, `cylinder-2-big-small-split` (`coins`), `cylinder-split-badge-lock`, `desk-with-screen` (`workplace`), `diamond` (`gem`, `quality`), `file-box` (`archive`), `file-text-batch-check-mark`, `file-text-pencil`, `foundation`, `globe-rack-server` (`dns`), `hand` (`privacy`), `handshake`, `key`, `leaf` (`sustainability`), `pencil-ruler` (`design`), `pipeline-corner-2` (`pipeline`), `pipeline-machine-gear` (`pipeline-runner`), `pipeline-valve`, `point-bottom-left-to-point-top-right-s-curve-path` (`path`, `traject`), `radar` (`monitoring`), `score-meter`, `seal-check-mark` (`certified`), `shield` (`protection`), `shield-lock`, `shopping-cart` (`cart`), `square-and-arrow-down` (`save`, `import`), `stack-code`, `table-cells` (`table`).
- **Breadcrumbs** keep the full trail and wrap on small screens — the small-screen collapse-to-back-link is gone.

### Breaking

- **`nldd-tab-bar`**: the `compact` variant is removed. Use `size="lg"` — the icon-and-text variant at `lg` stacks the icon over the text, which is what `compact` did.
- **Button content-color tokens renamed**: `--semantics-buttons-*-content-color` → `--semantics-buttons-*-primary-content-color`, system-wide. Update any custom CSS that references them.
- **Button font tokens renamed**: `--semantics-buttons-{xs,sm,md,lg}-font` → `--semantics-buttons-{size}-primary-text-font`, system-wide. The supporting text gets its own per-size token (`--semantics-buttons-{size}-supporting-text-font`) instead of an inline primitive. Update any custom CSS that references the old names.
- **`nldd-button`**: the `horizontal-align` attribute is renamed to `horizontal-alignment`.
- **Icon renamed**: `table-badge-arrow-down` → `table-cells-badge-arrow-down`.
- **`nldd-image`**: the error translation key is renamed to `error-text`.

### Added

- **`lg` size** on `nldd-button`, `nldd-icon-button`, `nldd-button-bar`, `nldd-split-button`, `nldd-toolbar`, `nldd-tab-bar`, `nldd-toggle-button`, and `nldd-segmented-control`.
- **`neutral-base` button variant** plus the `--semantics-*` neutral-base, per-state secondary-content, and highlight-border tokens.
- **Highlight border**, drawn via an `::after` overlay (so it spans dismiss buttons instead of being clipped): a per-state border on individual controls (`nldd-button`, `nldd-token`, `nldd-dropdown`), and a single grouped border around control groups (`nldd-stepper`, `nldd-pagination` — focus drawn above the selected item, `nldd-tab-bar`, `nldd-toggle-button`, `nldd-segmented-control`, `nldd-document-tab-bar`, `nldd-split-button`, `nldd-button-bar`).
- **`icon-placeholder` fallback** on `nldd-tab-bar`, `nldd-toggle-button`, `nldd-segmented-control`, and `nldd-icon-button` — the icon and icon-and-text variants show a placeholder when no icon is supplied.
- **`nldd-button`**: a `supporting-text` attribute.
- **`nldd-icon-button`**: `hide-lg-text` — an icon-only `lg` control with a 28px icon and edge-stable padding.
- **`nldd-split-button`**: a full-width, left-aligned action with `no-highlight-border` on the nested controls, plus a `width` attribute (and `nldd-menu` press-drag-release now pierces shadow boundaries so it works inside the split button).
- **`nldd-document-tab-bar`**: per-state secondary content.
- **`nldd-image`**: `loaded` and `errored` host attributes for consumer CSS, and a transparent media background (gray only on error, LQIP while loading).
- **`nldd-page-sections`** (`one-half-one-half`, `one-third-two-thirds`, `two-thirds-one-third`): `__header` and `__footer` slots, rendered only when slotted.
- **`nldd-toolbar`**: `nldd-toolbar-item` and `nldd-toolbar-title` are now declared elements that render their own box and own their sizing — item `width` / `min-width` / `max-width` / `label` / `priority`, title `text` / `supporting-text` / `align` / `min-width` / `width` / `max-width`. The overflow menu also accepts `nldd-menu-group`, and items that share an explicit `priority` move in and out of the overflow menu together.
- **Icons** — the new icons (listed in Highlights) are normalized to the house format. New aliases for existing icons: `export` (→ square-arrow-up) and `settings` (→ gear).

### Changed

- **`nldd-image`**: the default shape is now square (was rounded); the `image__error-card` wrapper is dropped (the errored media provides the backdrop).
- **`nldd-card`**: square corners (border-radius removed).
- **`nldd-inline-dialog`**: smaller icons (md 48 → 40px, lg 56 → 48px).
- **`nldd-breadcrumbs`**: keeps the full trail and wraps on small screens; the small-screen collapse-to-back-link and its container-query machinery are removed.
- **Input fields**: autofill stays light in both color schemes — a light-yellow background with dark-amber text — instead of inverting in dark mode, via the new `--semantics-input-fields-is-autofill-content-color` token.

### Fixed

- **`nldd-rich-text`**: the table-header underline is kept (the last-row border is scoped to `tbody`).
- **`nldd-code-viewer`**: the actions button gets an isolated stacking context.
- **`nldd-table`**: the empty state no longer scrolls horizontally — the message spans the box width instead of the data columns.
- **`nldd-tab-bar`, `nldd-document-tab-bar`, `nldd-menu-bar-item`**: the link (anchor) variant shows the link cursor, matching `nldd-button`.

## <small>0.8.56 (2026-06-03)</small>

* feat(plugin): marktplaats voor de nldd-plugin (#121) ([a883ba0](https://github.com/NederlandseDigitaleDienst/design-system/commit/a883ba0)), closes [#121](https://github.com/NederlandseDigitaleDienst/design-system/issues/121)

## <small>0.8.55 (2026-06-03)</small>

* feat(plugin): consumentenskill voor het design system (#118) ([118c607](https://github.com/NederlandseDigitaleDienst/design-system/commit/118c607)), closes [#118](https://github.com/NederlandseDigitaleDienst/design-system/issues/118)

### Added

- **Consumer plugin (`nldd`)** — a Claude Code plugin with a single skill for developers building applications on `@nldd/design-system`, separate from the maintainer skills (`/component`, `/css`) that exist for the system itself. It pairs a handwritten vision and usage patterns (`skills/nldd/SKILL.md`) with a generated component reference (`skills/nldd/reference.md`, every `nldd-*` element with its attributes, slots, and events from JSDoc, plus the full icon set) and a generated copy of this changelog. Working examples cover plain HTML, Vue 3, layout/CSS tokens, and a full content page. The reference and changelog are regenerated and committed by the release pipeline so they stay in sync with the shipped version.

## <small>0.8.54 (2026-06-02)</small>

* feat!: data tables, activity indicator + loading buttons, and category reorg ([90f4951](https://github.com/NederlandseDigitaleDienst/design-system/commit/90f4951))

### Highlights

- **Data tables** — new `nldd-table` + `nldd-table-row` bring column-aligned layouts built on the existing cells. Columns are a CSS grid track list that every row shares through subgrid, a `header` slot pins the column headers, and rows are individually selectable. The table is always a boxed surface with a `base` or `tinted` background and full-bleed dividers; overflowing tables inside `nldd-rich-text` adopt the same look.
- **Activity indicator** — `nldd-progress` becomes `nldd-activity-indicator`, now defaulting to an inline, icon-sized `currentColor` ring that scales like an icon, with a `timing` choice between the 1000 ms anti-flash delay and an instant fade-in.
- **Loading buttons** — `nldd-button` and `nldd-icon-button` gain a `loading` state that overlays a centered `nldd-activity-indicator`: the label is hidden without a width jump, and the control stays focusable while it announces `aria-busy` and blocks activation.
- **Reorganized categories** — `menu` moves to **Actions** and **Lists & Menus** becomes **Lists & Tables**, making room for the new table family (import paths and Storybook nav change — see Breaking).
- **Two new icons** — `book` (aliases `guide`, `read`) and `lightbulb` (alias `idea`).

### Breaking

- **Component categories moved.** Import paths change: `…/lists-and-menus/*` → `…/lists-and-tables/*`, and `menu` moves to `…/actions/menu`. Storybook nav follows (`Components/Lists & Menus/*` → `Components/Lists & Tables/*`, `Menu` → `Components/Actions/Menu`).
- **`nldd-progress` → `nldd-activity-indicator`.** The element, class (`NLDDProgress` → `NLDDActivityIndicator`), and translation key are renamed with no alias. `no-label` is replaced by `show-text` (the label is now hidden by default).
- **Progress `segment` → `segment-indicator`.** `nldd-progress-bar-segment` → `nldd-progress-bar-segment-indicator` (and the circle equivalent); exported classes `NLDDProgress{Bar,Circle}Segment` → `…SegmentIndicator`; and the `--components-progress-*-segment-*` custom properties gain `-indicator`.
- **Surface tokens renamed** (same values) so the default variant is named alongside `tinted`:
  - `--semantics-surfaces-background-color` → `--semantics-surfaces-base-background-color`
  - `--semantics-surfaces-border-color` → `--semantics-surfaces-base-border-color`

### Added

- **`nldd-table` + `nldd-table-row`**: a `columns` grid-track list applied once and shared by every row via subgrid for true column alignment; reuses `nldd-cell` (generic cells default to full width inside a table); a `header` slot rendered first with `columnheader` roles; per-row `selected` styling; an empty state ("Geen items"); and keyboard focus when the table scrolls horizontally. Always a boxed surface — `background="base"` (default) or `"tinted"`, full-bleed row dividers, inline padding on the rows.
- **`nldd-button` / `nldd-icon-button`**: a `loading` boolean that overlays a centered `nldd-activity-indicator`, hides the label without shifting width, sets `aria-busy`, blocks activation while staying focusable, and matches the control's size and color.
- **`nldd-activity-indicator`** (renamed from `nldd-progress`): a new default inline indicator — an icon-sized `currentColor` ring whose stroke scales with `size` (the `nldd-icon` scale, default `28`). A new `timing` (`'default' | 'instant'`, like `nldd-tooltip`) keeps the 1000 ms anti-flash delay or skips straight to the fade-in. `show-text` (default off) replaces `no-label`, with the accessible name always present via `aria-label`. `text`, `translations`, `complete`, and the overridable default slot are retained.
- **Cells**: `hide-below` / `hide-above` accept named breakpoints, resolved against the surrounding list/table width.
- **`nldd-rich-text`**: `<table>` elements are styled to match `nldd-table` (rounded boxed frame, full-bleed dividers, edge-inset cells).
- **Icons**: `book` (aliases `guide`, `read`) and `lightbulb` (alias `idea`).
- **Tokens**: a shared `--semantics-tables-*` range (border color/width, row padding, column gap, row min-height, selected-row colors) used by `nldd-table` and the rich-text tables.
- **`nldd-progress-bar` / `nldd-progress-circle`**: the indeterminate indicator now carries the same 1px token-colored highlight border as the determinate segment-indicators.

### Fixed

- **`nldd-rich-text`**: the host now fills its container's width so a slotted grid resolves its `1fr` tracks in Firefox (Chrome/Safari already did).
- **`nldd-code-viewer`**: the copy button no longer sticks to the corner — it scrolls with the code.

## <small>0.8.53 (2026-05-31)</small>

* feat!: isolate slotted content, unify progress + corner-radius APIs, and refine components ([f84cfe2](https://github.com/NederlandseDigitaleDienst/design-system/commit/f84cfe2))

### Highlights

- **Slotted content is isolated from host CSS** across the text components — projected text no longer accidentally inherits host styles, keeping rendering predictable and accessible.
- **The progress bar and circle are more consistent** — they share a unified `value-display` API and aligned naming, so switching shapes is largely a one-name change: swap `nldd-progress-bar` for `nldd-progress-circle` and the attributes carry over.
- **A consistent corner-radius hierarchy** via one semantic surface token: banner, list, box and card share a single radius, and the menu aligns with the (sharp) overlay radius.

### Added

- **`nldd-segmented-control`**: an `icon-and-text` variant — items render an icon and label together (like the toggle button); the visible text carries the accessible name.
- **`nldd-toggle-button`**: shows an `icon-placeholder` when an icon variant has no icon (and for `icon-and-text` only when there is no text to fall back on).
- **`nldd-card`**: an inner highlight border that paints over the content (including full-width media), white-with-opacity and light/dark aware.
- **`nldd-banner`**: an `accent` variant with its own default icon and color.
- **`nldd-progress-circle`**: a 1px token-colored highlight border with per-size stroke widths.
- **Tokens**: `--semantics-surfaces-corner-radius` (a unified surface radius) and a medium body font-weight variant.

### Changed

- **BREAKING — `nldd-progress` / `nldd-progress-circle`**: unified `value-display` (`inline` / `tooltip` / `none`), added `value-text` to the circle, and aligned naming across the bar and circle (e.g. `header`→`caption`, `value`→`supporting-text`, `fill`→`background`, `hover-area`→`tooltip-area`). `accessible-label` now maps to `aria-valuetext` only — use `value-text` to override the visible value (inline and tooltip).
- **BREAKING — Icons**: `login`/`logout` replaced by `arrow-right-in-bucket` / `arrow-right-out-bucket` (the glyph changed; `login`/`logout`/`exit` remain as aliases).
- **Corner radius**: banner, list, box and card now share one surface tier, and the menu container follows the (sharp) overlay radius. The medium body font-weight is adopted where appropriate.

### Fixed

- **`nldd-code-editor`**: a 16px font on touch devices prevents the iOS focus-zoom (without disabling pinch-zoom).
- **`nldd-form-field`**: a tighter gap for the top-aligned header; the label stays readable over the focus ring.

## <small>0.8.52 (2026-05-29)</small>

* fix(image): use relative sample-image paths so they load under GH Pages base ([4c3150b](https://github.com/NederlandseDigitaleDienst/design-system/commit/4c3150b))

## <small>0.8.51 (2026-05-29)</small>

* feat: banner, progress family, image with LQIP, and new icons (#115) ([d217812](https://github.com/NederlandseDigitaleDienst/design-system/commit/d217812)), closes [#115](https://github.com/NederlandseDigitaleDienst/design-system/issues/115)
* docs: fix ndd -> nldd in skills en bestandsnamen uitlijnen met codebase (#117) ([50c5c68](https://github.com/NederlandseDigitaleDienst/design-system/commit/50c5c68)), closes [#117](https://github.com/NederlandseDigitaleDienst/design-system/issues/117)

### Highlights

- **Five new components**: `nldd-banner`, `nldd-progress-bar`, `nldd-progress-circle`, `nldd-progress`, and `nldd-image`. Between them they cover status messaging, loading-state visualization (single-value, multi-segment, distribution, indeterminate), and design-token-aware image presentation. The progress bar and circle share an API so swapping the shape is a one-attribute change; `nldd-progress` is a layout wrapper that delays the indicator by 1000 ms so quick loads don't flash a spinner.
- **Multi-color CSS-only LQIP placeholder** on `nldd-image`. Extends Lean Rada's CSS-only LQIP technique ([leanrada.com](https://leanrada.com/notes/css-only-lqip/)) with one quantized Oklab color per cell instead of grayscale-only cells, so photos with distinct hues (sky + foliage + warm subject) render as a multi-color placeholder rather than collapsing to a single dominant tint. No JS decoder, no blend modes — seven inline CSS variables drive seven background layers natively. A bundled `<nldd-lqip-encoder>` Storybook tool generates the `lqip` attribute string client-side.
- **Copy-to-clipboard on `nldd-code-viewer`**: a top-right button copies the rendered code with a one-shot "Copied" confirmation. Combined with the new `variant` + `background` attributes, snippets now look and behave like proper code blocks out of the box.
- **Six new icons**: `bell`, `bookmark`, `flag`, `star`, `tag`, and `photo-slash` (with a `broken-image` alias used by `nldd-image`'s error fallback). The icon gallery story also gains a search filter for easier discovery.

### Breaking

- `nldd-list`: `variant="box-on-tinted"` is removed. Use `<nldd-list variant="box" background="base">` instead. The `background` axis is also narrowed to `'tinted' | 'base'` (the old `'transparent'` value is removed — `variant="simple"` is the no-chrome case and `background` no longer applies when variant is `'simple'`).
- `nldd-code-viewer`: `no-box` boolean is removed. Use `variant="simple"` instead. `background="inherit"` is removed. The remaining `background` values are `'tinted'` (default) and `'base'`.
- Tokens renamed for the new inset-border pattern (same values, new names; rename overrides in custom themes):
  - `--semantics-surfaces-highlight-color` → `--semantics-surfaces-border-color`
  - `--semantics-surfaces-tinted-highlight-color` → `--semantics-surfaces-tinted-border-color`
  - `--components-box-highlight-color` → `--components-box-border-color`
  - `--components-box-on-tinted-background-color` → `--components-box-base-background-color`
  - `--components-box-on-tinted-background-color`'s sibling highlight token is also renamed to `--components-box-base-border-color`.
- `nldd-progress`: the `text=" "` (space-as-sentinel) trick for suppressing the loading label is gone — use the new `no-label` boolean attribute.

### Added

- `nldd-banner`: status/feedback component with semantic variants (info / success / warning / critical), filled default icons, optional dismiss button, and primary/secondary actions.
- `nldd-progress-bar` + `nldd-progress-bar-segment`: single `value` or multi-segment use, `progress` and `distribution` modes, 24 color variants (semantic + Rijkskleuren), indeterminate animation that cross-fades into and out of the determinate state, translatable copy.
- `nldd-progress-circle` + `nldd-progress-circle-segment`: circular sibling with the same API as the bar. Radius scales per size so the stroke (2–6 px on size 16–96) always stays inside the viewBox; the track color aliases the bar's so the two stay in lockstep.
- `nldd-progress`: layout placeholder that fills its parent and centers an indeterminate circle after a 1000 ms grace period. Caption defaults to a translated "Laden"; override the indicator via the default slot.
- `nldd-image`: styled `<img>` wrapper with `shape` (square / rounded / circle), `aspect-ratio` for CLS-free layout reservation, `object-fit`, `object-position`, `caption` + `credit`, a `width` attribute (`'full'` or numeric), `decorative`, and `srcset` / `sizes`. Renders `<figure>` + `<figcaption>` only when a caption or credit is present; consumer-supplied `<img>` / `<picture>` in the default slot override the internal one. Error fallback overlays a small neutral card with the new `broken-image` icon and the alt text.
- **CSS-only multi-color LQIP** for `nldd-image`. Extends Lean Rada's CSS-only LQIP technique ([leanrada.com](https://leanrada.com/notes/css-only-lqip/)) with per-cell color: the `lqip` attribute takes a CSV string `"base,c1,c2,c3,c4,c5,c6"` of seven 0-255 bytes, each packing an 8-bit Oklab triplet (2 bits L + 3 bits a + 3 bits b). The decoder renders six per-cell radial-gradients with smooth alpha falloff over the base color — no blend modes, no JS, native browser rendering. Cross-fades into the image on `load`, hides under `prefers-reduced-motion`, and the gradient is suppressed in the error state so the fallback card sits on a neutral background.
- `<nldd-lqip-encoder>` element + "LQIP encoder tool" Storybook page so consumers can generate the LQIP string in-browser. Encoder picks the base color from the dominant Oklab bucket (histogram) and quantizes every cell via brute-force `findOklabBits()` for accuracy near quantization boundaries; the tool renders the produced placeholder side-by-side with the source for visual verification.
- `nldd-code-viewer`: `variant` (`'simple' | 'box'`) and `background` (`'tinted' | 'base'`) attributes for shell-style framing, plus a copy-to-clipboard button. With `variant="simple"` + the copy button, the action pins flush to the host's top-right corner and the snippet keeps a minimum height of the button so the layout never clips it.
- `nldd-box`: `background` attribute (`'tinted'` default for a box on a plain page, `'base'` for a box on an already-tinted parent — the border ring picks the +2-step semantic so the frame still reads card-on-card).
- New surface tokens: `--semantics-surfaces-border-color` / `--semantics-surfaces-tinted-border-color` (+ matching `--components-box-*-border-color` pair). Used as a 1px inset ring across `nldd-box`, `nldd-banner`, `nldd-list`, and `nldd-code-viewer`.
- `nldd-progress`: `complete` boolean attribute clears `aria-busy` and hides the indicator while keeping the element mounted (for consumers who can't unmount). `no-label` boolean attribute suppresses the visible "Laden" caption when the surrounding UI already conveys loading.
- `nldd-image`: visually-hidden `aria-live="polite"` status region announces load failures mid-session (WCAG 4.1.3 Status Messages). The region stays empty until `_imageErrored` flips, so screen readers learn about a dynamic `src` swap that errored even though the visible error overlay was already there. Decorative images stay silent.
- `nldd-image`: `loading` and `fetchpriority` exposed as Storybook controls with LCP guidance; the `loading` JSDoc now warns that leaving `lazy` on a hero / LCP image silently regresses Core Web Vitals.
- `nldd-tooltip`: `nldd-tooltip-dismiss` event fired when Escape is pressed while `open=true`. The consumer controls the open lifecycle (e.g. an action-feedback timer) so we can't unilaterally clear it; the event lets them honor WCAG 1.4.13 (dismissible hover / focus content) without losing control.
- DEV-mode warnings on `nldd-image` for missing `alt` on non-decorative images and for non-positive `width` values that silently fall back to `full`.
- `nldd-collection`: arrow-key navigation when horizontal-scroll regions overflow, with a keyboard focus state on the scroll container.
- `nldd-tooltip`: `open` attribute for forced visibility.
- Generic horizontal-scroll regions (e.g. inside `nldd-code-viewer` and overflowing tables in `nldd-rich-text`) become keyboard-focusable when their content overflows.
- Icons: bell, bookmark, flag, star, tag, photo-slash (with `broken-image` alias).

### Changed

- `nldd-toggle-button`: variant styling is now driven from the rendered content (icon-and-text / icon-only / text-only) — the manual `variant` attribute is no longer needed.
- `nldd-collection`: focus ring renders as a shadow-DOM `::after` so it can sit above slotted cards.
- `nldd-banner` (post-initial iterations): filled default icons, lighter border + background, dismiss button alignment + spacing polished, accent variant dropped (use `nldd-inline-dialog` for accent emphasis), stories rebuilt around the new actions pattern. The edge changed from a real `border` to an inset box-shadow so child content keeps its exact position regardless of the edge weight, with a `forced-colors` fallback restoring a real border.
- `nldd-tag` and `nldd-badge` stories: `Variants` + `Rijkskleuren` merged into a single `Colors` story per component; tag color labels switched from concept-style strings (concept / nieuw / gepubliceerd / let op / afgewezen) to the semantic color names.
- Interactive controls (16 components) now have `user-select: none` on hit targets so double-tapping or shift-clicking doesn't accidentally select label text.

### Fixed

- `text-field`, `password-field`, `search-field`, `combo-box`, `multi-line-text-field`: autofill text color pinned to the content-color token via `-webkit-text-fill-color` so dark-mode autofill no longer paints dark browser-default text on the dark-amber autofill background.
- `nldd-collection`: initial left-arrow disabled state on first render.
- `nldd-top-navigation-bar`: website-title gets vertical breathing room at sm so it no longer kisses the top edge.
- Tokens: light-mode `--semantics-content-color` and link colors bumped so the new page-footer meets WCAG contrast.

## <small>0.8.50 (2026-05-28)</small>

* fix: deblokkeer pre-commit hooks (#116) ([50269f0](https://github.com/NederlandseDigitaleDienst/design-system/commit/50269f0)), closes [#116](https://github.com/NederlandseDigitaleDienst/design-system/issues/116)

## <small>0.8.49 (2026-05-26)</small>

* feat!: container order API, breadcrumbs centering fix, CHANGELOG workflow ([c1e0ad8](https://github.com/NederlandseDigitaleDienst/design-system/commit/c1e0ad8))

### Highlights

- `nldd-container`: per-child ordering replaces the boolean reverse family. Each slotted child can declare `order` / `sm-order` / `md-order` / `lg-order` (any integer, including negative) and the container observes slot + attribute mutations to bridge those to `--_slot-{attr}` inline custom properties on the child; the container's shadow CSS reads them via `::slotted(*)` inside `@container` queries with a `sm/md/lg-order → order → 0` fallback cascade. No `ResizeObserver`, no enumerated value rules — and `layout="grid"` now keeps its 2D grid track when items reorder (the previous grid→flex fallback for `reverse` is gone).
- `nldd-breadcrumbs`: `.breadcrumbs` switched from `display: block` to `display: flex` so the `inline-flex` `__level-up` link no longer sits on a baseline line-box, fixing the vertical alignment of the chevron + label at sm.
- `nldd-container` stories: control + story ordering aligned with the canonical skill groups (visueel dominant → space → alignment); optional selects use the `'(geen)'` + `mapping` pattern; booleans default to `false` so the toggle is interactive immediately (no intermediate "Set boolean" step); the defaults column is populated across all controls.
- CHANGELOG workflow: section conventions moved to `CONTRIBUTING.md`; the `## Unreleased` header is dropped — hand-written `### Highlights` / `### Breaking Changes` now sit directly above the current top version and nest naturally under the new version block that semantic-release prepends on release.

### Breaking

- `nldd-container`: `reverse`, `sm-reverse`, `md-reverse`, `lg-reverse` boolean attributes are **removed**. Use per-child `order` / `sm-order` / `md-order` / `lg-order` on the slotted items instead.

  Migration — full reverse of two children:

  ```html
  <!-- before -->
  <nldd-container layout="row" reverse>
    <a>First</a>
    <b>Second</b>
  </nldd-container>

  <!-- after — either flip the DOM order, or set explicit per-child order -->
  <nldd-container layout="row">
    <a order="2">First</a>
    <b order="1">Second</b>
  </nldd-container>
  ```

  Migration — responsive flip (was `md-reverse lg-reverse` on a two-child container):

  ```html
  <!-- before -->
  <nldd-container md-reverse lg-reverse>
    <figure>…</figure>
    <p>…</p>
  </nldd-container>

  <!-- after — the second child moves before the first at md+ -->
  <nldd-container>
    <figure>…</figure>
    <p md-order="-1" lg-order="-1">…</p>
  </nldd-container>
  ```

  `layout="grid"` + reorder no longer falls back to flex — the grid track stays aligned on every breakpoint. `layout="columns"` reorder is still a no-op (CSS multicol has no per-item ordering hook).

## <small>0.8.48 (2026-05-25)</small>

* fix: padding new page-footer ([fbbdf2c](https://github.com/NederlandseDigitaleDienst/design-system/commit/fbbdf2c))

## <small>0.8.47 (2026-05-25)</small>

* feat!: page-footer, breadcrumbs, container layout API, window scheme ([f96ebf1](https://github.com/NederlandseDigitaleDienst/design-system/commit/f96ebf1)), closes [#154273](https://github.com/NederlandseDigitaleDienst/design-system/issues/154273)

### Highlights

- New `nldd-page-footer` family (page-footer + legal-bar + legal-bar-item, the latter two internal sub-components) with breadcrumbs / main / legal-bar slots, automatic dividers between non-empty rows, and a hard-coded Rijksoverheid lintje (#154273) that bleeds through the bottom padding to touch the viewport edge. Width matches the top-nav logo width responsively; height is half the width. `single-slot` attribute reflects when only one row is visible so the lintje sits symmetric within that single block.
- New `nldd-breadcrumbs` + `nldd-breadcrumbs-item` (the item is an internal sub-component): chevron-right separator, container-query-driven "‹ {parent}" fallback on sm viewports.
- New `PageSectionMixin` gives all five page-section components a shared surface API: `background` (`inherit`/`base`/`tinted`), `scheme` (`inherit`/`light`/`dark`/`inverted`), responsive block-padding (12 attrs) and `height`. Each section is its own container-query scope, so its responsive rules resolve against its own width — no outer layout-container required.
- `nldd-container` got a `layout` attribute that covers the common composition patterns: `stack` (default — block items, vertical flow), `row` (flex row, no wrap), `wrap` (flex row, wraps to new lines), `grid` (CSS grid, auto-fit columns at min 280px) and `columns` (CSS multicol, items flow vertically and break to the next column at min 280px width, never split across columns). `gap` keeps working across every mode, and `horizontal-alignment` / `vertical-alignment` map to the right axis property per layout (justify-content / justify-items / align-items). A `reverse` boolean inverts item order for stack / row / wrap natively, and for grid by falling back to flex with `wrap-reverse` (real 2D reversal at the cost of grid-track alignment on the last row); `sm-reverse` / `md-reverse` / `lg-reverse` scope the reversal to a single breakpoint. A `column-count` attribute (1-8, plus `sm-column-count` / `md-column-count` / `lg-column-count`) forces an exact column count and overrides auto-fit — the per-viewport variants resolve against this container's OWN inline-size via a self-aware `@container` query, so a footer grid wraps based on the footer's actual width rather than the viewport (allowing for clean step patterns like 4 → 2 → 1 without an intermediate 3-column phase). Internally the host now wraps the layout in a `.container` div so the host can carry `container-type: inline-size` without violating the "an element can't query itself" rule of container queries.
- Timeline-track-cell split into `*.styles.ts` + `*.template.ts` like other cell components. Own component-color tokens (`--components-timeline-track-cell-color` / `-future-background-color`). Cell stretches to its row by default so the line spans the full main-area height.
- Window keeps its position on sm viewports — previously top/right/bottom/left/centered were cleared on sm and the dialog centered. New `scheme` attribute ('inherit' | 'light' | 'dark') applies color-scheme to host + inner dialog so surfaces inside adapt.

### Breaking

- `background="default"` is now `background="base"` on `nldd-app-view`, `nldd-page` and the five split-view components (`nldd-split-view-pane`, `bar`, `navigation`, `side-by-side`, `stacked`). Same paint behavior, just a clearer name that matches the new `PageSectionMixin` vocabulary. Migration: search/replace `background="default"` → `background="base"` on these elements.
- `<nldd-menu-bar-item expandable>` items must now be wrapped in an explicit `<nldd-menu>`. Previously menu-bar-item auto-created a body-attached menu and cloned the slotted items into it (which dropped JS event listeners). Migration:

  ```html
  <!-- before -->
  <nldd-menu-bar-item text="Account" expandable>
    <nldd-menu-item ...></nldd-menu-item>
    <nldd-menu-divider></nldd-menu-divider>
    <nldd-menu-item ...></nldd-menu-item>
  </nldd-menu-bar-item>

  <!-- after -->
  <nldd-menu-bar-item text="Account" expandable>
    <nldd-menu>
      <nldd-menu-item ...></nldd-menu-item>
      <nldd-menu-divider></nldd-menu-divider>
      <nldd-menu-item ...></nldd-menu-item>
    </nldd-menu>
  </nldd-menu-bar-item>
  ```

  All `<nldd-menu>` attributes (accessible-label, translations, variant, filterFn) are now reachable. Event listeners on items work directly — no more cloneNode.
- `<nldd-code>` → `<nldd-code-viewer>` (disambiguates from the unrelated `<nldd-code-editor>` input component). Class `NLDDCode` → `NLDDCodeViewer`; all 26 `--components-code-*` token-color custom properties → `--components-code-viewer-*`. Migration: search/replace `nldd-code` → `nldd-code-viewer` (skip `nldd-code-editor` matches), `NLDDCode` → `NLDDCodeViewer`, `--components-code-` → `--components-code-viewer-`.
- `nldd-container`: `direction` and `wrap` are replaced by a single `layout` attribute. Migration: `direction="row"` → `layout="row"`, `direction="row" wrap` → `layout="wrap"`, default (or `direction="column"`) → omit / `layout="stack"`. The case `direction="column" wrap` had no working semantics and is dropped. New values `layout="grid"` and `layout="columns"` are net additions.

## <small>0.8.46 (2026-05-21)</small>

### Highlights

- Buttons doen nu echt mee in formulieren: `nldd-button` en `nldd-icon-button` zijn form-associated, dus `type="submit"` en `type="reset"` werken nu ook binnen een `<form>` (voorheen deed een klik niets over de shadow-grens).
- Consistente "pressed" (active) feedback op alle neutral-tinted controls.

* feat(actions): form-associated buttons, text slot, and consistent active states ([a99a1c5](https://github.com/NederlandseDigitaleDienst/design-system/commit/a99a1c5))

## <small>0.8.45 (2026-05-21)</small>

### Highlights

Grote housekeeping-batch met een paar zichtbare features bovenop een grondige CSS-architectuur opschoning:

- **Menu uitbreidingen**: destructive variant (rode tekst + highlight, voor "Verwijder"-type acties), klik-en-sleep selectie, automatische groep-dividers, uitlijning van items met gemengde icon/check states.
- **Container layout primitive** herwerkt: nieuwe `direction` / `gap` / `horizontal-alignment` / `vertical-alignment` API, slimmer responsive padding model.
- **Internal "default-unconditional + local-var" CSS pattern** uitgerold over alle componenten — onbekende attribuutwaardes vallen nu netjes terug op de gedocumenteerde default i.p.v. "unstyled" te renderen.
- **Gestandaardiseerd variant-systeem** voor `tag`, `toggle-button` en `tab-bar` — allemaal `variant="text|icon|icon-and-text"` met auto-detect en gedeelde icon-placeholder fallback.
- **Nieuwe standalone icon API** — `<nldd-icon>` krijgt `size` en `color` attributen (functionele semantics + 18 Rijkskleuren). Voorheen alleen via de parent-container.
- **Zeven nieuwe iconen**: `clipboard`, `clipboard-rectangle`, `scissor`, `square-arrow-right-inward`, `message-rectangle-text`, `globe` (+ aliassen `paste` / `cut` / `login` / `annotation` / `comment` / `languages`).
- **Top-navigation-bar accepteert consumer-supplied `<nldd-menu-bar>`** in plaats van losse `menu-bar-item`s.
- **`<nldd-code>` houdt kleuren correct na light/dark-wissel** tijdens horizontaal scrollen — voorheen bleef weggescrollde inhoud in het oude kleurenschema hangen.
- **Changelog infrastructure**: `CHANGELOG.md` in repo + Storybook docs-page + auto-generatie via semantic-release.

### Breaking

Bijna alle breaking changes zijn "onbekende/lege attribuutwaardes → fallback op default" (waar voorheen ongedefineerd gedrag was). Echte API-veranderingen:

- **`<nldd-icon name="square-and-arrow-right">` → `name="square-arrow-right"`** (rename; `logout` / `exit` aliassen blijven).
- **`<nldd-tab-bar compact>` → `variant="compact"`** (idem `<nldd-tab-bar-item>`); `responsive` boolean verwijderd.
- **`<nldd-top-navigation-bar>`** met losse `<nldd-menu-bar-item slot="global">` → wrap in `<nldd-menu-bar slot="global">`.
- **`<nldd-tag>` / `<nldd-toggle-button>`** variant-namen → `'text' | 'icon' | 'icon-and-text'`, auto-detect bij geen variant.
- **Container** (`<nldd-layout-container>`): `layout-container-{sm,md,lg}-padding*` → `sm-/md-/lg-padding*`; nieuwe `direction` / `wrap` / `gap` / `horizontal-alignment` / `vertical-alignment`.
- **Form controls** stretchen nu by default tot 100% van hun container; wrapper of `style="width: …"` voor oude shrink-to-content.
- **`<nldd-toggle-button>`** reflecteert geen `[icon-only]` meer — gebruik `[variant="icon"]`.
- **Title, button, segmented-control, switch, stepper, dropdown, combo-box, text/multi-line/search/password/number-field, split-view-divider, button-group, cells** — onbekende/lege `size`/`variant`/`orientation` → gedocumenteerde default (`md`/`text`/`vertical`) i.p.v. unstyled.

### Added

- `<nldd-icon>` `size` (spacer-aligned 16–96) en `color` (functioneel of Rijkskleur).
- Zeven nieuwe iconen + aliassen (zie Highlights).
- `<nldd-menu-item destructive>` variant.
- `<nldd-menu-group>` auto bottom-divider (parent-aware).
- Menu klik-en-sleep selectie.
- `no-spellcheck` op text-field / multi-line-text-field / search-field / combo-box.
- `<nldd-dropdown>` hover/active/expanded states + transitions.
- Container layout primitive (direction/wrap/gap/alignment).
- `variant="icon-and-text"` op tag / toggle-button / tab-bar-item; `icon-placeholder` fallback bij `variant="icon"` zonder icoon.
- `<nldd-top-navigation-bar>` consumer-supplied `<nldd-menu-bar>`.
- `CHANGELOG.md` + Storybook docs-page.

### Changed

- Globale "default-unconditional + local-var + concentric BEM order" refactor over alle categorieën.
- `<nldd-blockquote>` attribution-prefix via slot `::before`.
- Menu-item uitlijning + check-spacing.
- Popover reopen-guard gestandaardiseerd op pointerdown-flag (popover, menu, menu-bar, menu-bar-item).
- `flex: 1` shorthand → longhands.
- `--components-link-color` pinned op `lintblauw`; light-mode link-kleur feller.
- Top-navigation-bar 12px gap tussen global en utility bar.
- `<nldd-icon>` `:host` is nu `inline-flex` + `height: auto` (intrinsieke SVG-aspect) — voorkomt cross-axis stretch in flex-rijen.
- Storybook 10.3.4 → 10.4.0.

### Fixed

- `<nldd-bar-split-view>` / `<nldd-split-view-pane>` collapsten naar 0 hoogte na de `flex: 1` → longhand conversie.
- `<nldd-menu-group>` bottom divider werd niet onderdrukt wanneer een expliciete divider tussen de group en hidden items zat.
- `<nldd-icon-cell>` `::slotted` width/height var-collisie opgelost.
- `<nldd-code>` repaint na color-scheme flip (nieuwe `color-scheme-repaint` utility).
- `<nldd-page>` `isolation: isolate` — descendant z-index dekt scrollbar niet meer af.
- `<nldd-list-item>` press feedback op touch.
- `<nldd-toolbar>` pinned overflow items renderen in de popover.
- `<nldd-menu-bar>` reserveert overflow-button ruimte alleen bij overflow.
- `<nldd-top-navigation-bar>` utility-menu rechts-uitgelijnd + breathing room op max-md; consumer-set menu-bar-label wordt niet meer overschreven.
- combo-box / number-field / search-field input vult volledige wrapper hoogte.
- `<nldd-password-field>` placeholder gebruikt text-font.
- `<nldd-title>` sized variants honoreren layout-container size op smMax.
- `<nldd-document-tab-bar>` dismiss-button hover/active in dark mode.
- `<nldd-collection>` load-more button stretcht via `button[width="full"]`.

* feat!: bugs and housekeeping — menu, container, variant API, icon API, CSS refactor pass ([d53da4d](https://github.com/NederlandseDigitaleDienst/design-system/commit/d53da4d))

## <small>0.8.44 (2026-05-16)</small>

### Highlights

Substantial branch: several components reworked, **7 breaking changes**, plus accessibility improvements, bug fixes and new icons. 90 commits. Read the breaking changes before upgrading.

### Breaking

- **menu**: drill-in chain reworked — opener no longer toggles its submenu; anchor state is synced. Open/close behavior changes; review any code reaching into menu internals.
- **rich-text**: rebuilt on CSS grid with named columns + new `centered` mode; blockquotes/tables now bleed wider. Check custom rich-text styling.
- **sheet**: `full-height` boolean removed → `height` attribute (`full` default | `fit-content` | CSS length); `width` for side sheets.
- **icon-button**: `hide-tooltip` removed → `tooltip-timing` (`default` | `instant` | `never`).
- **split-button**: `start-icon` → `icon`; popup-button container restructured.
- **password-field**: toggle-button attributes prefixed `button-`.
- **styles**: `is-open` CSS variables renamed to `is-expanded`.
- **link**: moved from `actions` to `navigation` — update the import path / export subpath (`navigation/link`).

#### Menu (drill-in rework)

- Root-owned registry drives chain collapse instead of walking stale parent links: fixes anchor-click not closing after multiple navigations and bounce-back to root.
- Re-resolve drill-in side per reposition (no frozen/mid-chain flip).
- No sticky highlight / press-flash on touch; don't collapse on a touch-scroll started outside; reposition after scroll/resize.
- Remove orphaned drill-in submenu when the parent disconnects; close on window resize.
- Seed `aria-haspopup` for empty `popup-type`; subpixel-safe px custom-prop parsing; safe-triangle stall-dismissal 750ms → 500ms.
- **A11y: polite `role="status"` live region announces drill-in view changes (WCAG 4.1.3)** — entered submenu on drill-in, destination on back / ArrowLeft / Esc; cascade & collapse-all stay silent.

### Added

- **button**: forwards `popoverTargetElement` (IDL) across the shadow boundary — drive popovers in another shadow root.
- **menu-bar**: overflowed expandable items render as nested submenus in the overflow menu.
- **keyboard-shortcut**: per-OS overrides (`mac-keys` / `windows-keys` / `linux-keys`) + automatic OS detection.
- New icons: books-vertical, clock, clock-arrow-clockwise, eyeglasses, starburst-filled, square-on-square (+ aliases incl. `copy`).

### Changed

- **`accessible-label` exposed as a Storybook control** on 17 components that supported the attribute but lacked the control.
- WCAG target-size + simplified styling for tab-bar / segmented-control / pagination.
- Drop non-functional `aria-controls` on the overflow button; sheet warns once in DEV on missing label / invalid height.
- Refreshed u-turn arrows, puzzle-piece, books-vertical, eyeglasses, starburst-filled.
- Concentric CSS property-ordering convention documented + applied; removed unused `--primitives-space-22`; tighter button gaps.

### Fixed

- dropdown focus-state inverted to failure-safe; pagination prev/next above divider, no mouse focus ring on select.
- segmented-control icon-only items fill custom width; inputs custom width capped at container (`max-width: 100%`).
- full-bleed-section body horizontally centered (matches simple-section); touch uses `pointerdown` not `mousedown`.
- OS detection refined: Android → other, UACH `iOS` → mac, ChromeOS classified correctly (more accurate `keyboard-shortcut`).

* feat!: component reworks, breaking changes, fixes & new icons ([149f5aa](https://github.com/NederlandseDigitaleDienst/design-system/commit/149f5aa))

## <small>0.8.43 (2026-05-13)</small>

### Highlights

Brede design-system polish over componenten, tokens en a11y. Bevat meerdere breaking changes — markered met `!` per commit.

- **A11y fixes (review)** — Buttons en icon-buttons die een menu/popover openen krijgen nu correct `aria-expanded` (was: weggelaten bij `open=false`, WCAG 4.1.2 violation). Nieuwe `popup-type` attribute (`'menu' | 'listbox' | 'dialog' | 'tree' | 'grid'`) forwardt naar `aria-haspopup`. Split-button + combo-box gemigreerd naar de nieuwe API.
- **Trigger API consolidation (BREAKING)** — `open` boolean → `expanded` op `nldd-button`, `nldd-icon-button`, `nldd-token`, `nldd-menu-bar-item`. `expanded` mapt 1-op-1 op `aria-expanded`, geen botsing met HTML-native `<dialog open>` / `<details open>` (container-semantiek), en vormt een natuurlijk paar met `expandable`. Token's `toggle` event detail key ook hernoemd (`{ open }` → `{ expanded }`).
- **Tooltip API consolidation (BREAKING)** — `disabled` + `instant` booleans → één `timing` enum (`'instant' | 'default' | 'never'`). Eén concept, mutually exclusive waarden.
- **Tag/badge API consolidation (BREAKING)** — `variant` → `color` op tag en badge (pure kleurvarianten, geen style-dimensie zoals filled/outlined).
- **Token housekeeping** — nieuwe `--semantics-buttons-{size}-icon-size` + `-icon-only-icon-size` voor consistent icon-sizing in de button-familie. Ongebruikte `--primitives-breakpoint-*` vars verwijderd. Box-shadow en backdrop hebben nu één bron van waarheid (`color-scheme` CSS property) ipv een dubbele detectie via `prefers-color-scheme` media query + `data-scheme` attribuut.
- **Rename `layout-area` → `layout-container`** in container queries en CSS class — consistenter met de responsive-css conventie.
- **Rename `toolbar-title-group` → `toolbar-title`** (+ `subtext` → `supporting-text`).
- **Nieuwe features** — 19 rijkskleur-varianten op tag. `single-line` attribuut op button met ellipsis-vriendelijke layout. Responsive cells via named `list-container` (`hide-below`/`hide-above` via `VisibilityMixin`). Scoped `html, body` reset voor `<nldd-app-view>` shells (via `:has()`, in `@layer reset`). `tooltip.timing="instant"` voor directe hover-show.
- **Storybook DX** — alle stories naar NL. Optionele select-controls gebruiken het `'(geen)'` label-mapping patroon zodat de placeholder verdwijnt en de "geen waarde"-state een echte optie wordt.
- **Tests** — smoke coverage voor button/icon-button aria-expanded combinaties, popup-type forwarding, single-line, width-API en variants.

### Breaking

Migration guide:

```diff
- <nldd-button open>Acties</nldd-button>
+ <nldd-button expanded>Acties</nldd-button>

- <nldd-icon-button expandable aria-haspopup="menu">…</nldd-icon-button>
+ <nldd-icon-button expandable popup-type="menu">…</nldd-icon-button>

- <nldd-tooltip disabled>…</nldd-tooltip>
+ <nldd-tooltip timing="never">…</nldd-tooltip>

- <nldd-tooltip instant>…</nldd-tooltip>
+ <nldd-tooltip timing="instant">…</nldd-tooltip>

- <nldd-tag variant="success">Live</nldd-tag>
+ <nldd-tag color="success">Live</nldd-tag>

- <nldd-toolbar-title-group text="…" subtext="…">
+ <nldd-toolbar-title text="…" supporting-text="…">

  // token toggle event
- token.addEventListener('toggle', e => { e.detail.open })
+ token.addEventListener('toggle', e => { e.detail.expanded })
```

* feat!: bugs and housekeeping — tokens, refactors, A11y fixes ([d54ed9e](https://github.com/NederlandseDigitaleDienst/design-system/commit/d54ed9e))

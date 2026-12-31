# NLDD Designsysteem

Web Components voor de Nederlandse Digitale Dienst (Rijksoverheid).

Deze instructies zijn voor elke AI-assistent. Zet er geen `CLAUDE.md` of `CLAUDE.local.md` naast: dan leest Claude Code dit bestand niet meer.

## Snelreferentie

```bash
npm run www              # De website met alle componenten en patronen, op localhost:5173
npm run build:styles     # Kopieer CSS + fonts naar dist
npm run build            # Volledige build
npm run generate:all     # Alle gegenereerde bestanden, in de volgorde van wat ze lezen
```

Welk script welk gecommit bestand maakt, staat in `scripts/generated-files.js`. `npm run check:generated` draait ze allemaal en noemt per verouderd bestand het script; `validate.yml` doet hetzelfde.

## Ontwikkelworkflow

**Gebruik ALTIJD deze skills voor de juiste workflow:**

| Taak | Skill | Beschrijving |
|------|-------|--------------|
| Nieuwe branch starten | `/worktree <branch>` | Maakt worktree + kopieert .env en .claude/ |
| Component maken/updaten | `/component <naam>` | Alle regels, formatting, BEM, CSS, templates |
| Lintregel toevoegen | `/rule <wat er mis is>` | Schrijft de regel, test hem op patronen en echte apps |
| Code reviewen | `/review` | Waar we op letten, hoe we testen en meten, en wanneer het klaar is |

Ze staan in `.claude/skills/<naam>/SKILL.md`. Laadt je assistent ze niet zelf, lees dan dat bestand.

**Typische flow voor nieuwe feature:**
```
/worktree feat/my-component
/component my-component
```

## Componentstructuur

```
src/components/{categorie}/{naam}/
  {naam}.ts           # Lit + TypeScript component (custom element: nldd-{naam}, class: NLDD{PascalName})
  {naam}.styles.ts    # Component styles
  {naam}.template.ts  # Render template
  {naam}.i18n.ts      # Vertalingen (optioneel)
  {naam}.stories.ts   # Stories: de voorbeelden op de pagina van het component
  {naam}.test.ts      # Unit tests
```

## Utilities

Wat meer componenten delen, staat in `src/utilities/`, elk in één bestand en zonder submappen. De naam begint met het onderwerp, zodat bestanden over hetzelfde bij elkaar staan: `focus-defer.ts` en `focus-return.ts`, `form-owner.ts`, `markdown-from-html.ts` en `markdown-escape.ts`, `codemirror-input.ts`. De functie erin houdt de naam die in code het best leest (`deferFocus`, `sanitizeUrl`). De importregel toont ze allebei.

Ook CSS die componenten in hun eigen stijlen opnemen staat hier, op onderwerp: `shadow-resets.ts`, `surface-content.ts`, `visually-hidden.ts`, `text-wrap.ts`, `scroll-fade-mask.ts`. Een utility mag naast CSS ook code leveren, zoals de template en de controller in `input-field-sheet.ts`.

In `src/assets/styles/` staan alleen de stylesheets die het pakket meelevert: de tokens in `theme-base.css`, de kleurschalen in `colors/`, de fonts in `fonts/`, de thema's in `themes/` en wat over de hele pagina gaat (de reset en de FOUC-guard) in `document/`.

## CSS Variabelen

### Structuur

| Laag | Prefix | Beschrijving |
|------|--------|--------------|
| **Primitives** | `--primitives-*` | Basiswaarden (kleuren, spacing, typografie) |
| **Semantics** | `--semantics-*` | Betekenisvolle variabelen (buttons, controls, surfaces) |
| **Context** | `--context-*` | Wat een oppervlak doorgeeft aan wat erop staat. Tien ervan zijn API en hebben een default op `:root` in `theme-base.css` (achtergrond, tekst, secondary, vier statuskleuren en drie linkkleuren); de rest is bedrading tussen componenten |
| **Component** | `--components-*` | Waarden van één component die een thema moet kunnen zetten (`--components-badge-accent-background-color`). Alleen gelezen door dat component |
| **Lokaal** | `--_{component}-*` | Interne variabelen van één component (`--_button-background-color`). Niet voor extern gebruik |

Wat één component nodig heeft, staat als lokale variabele in zijn eigen `:host`; wat meer componenten delen, is een semantics-token. Een lokale variabele mag naar een semantics- of een primitives-token wijzen, verderop in de stijlen gebruik je alleen de lokale variabele. Wil iemand een component anders, dan is dat een issue en geen override.

De enige uitzondering is een waarde van één component die een thema moet kunnen zetten. Een thema bereikt alleen `:root`, niet de stijlen van een component. Zo'n waarde wordt een `--components-{component}-*`-token in `theme-base.css`, onder `# Components`. Alleen dat component leest hem. Het is geen terugkeer van de oude componentlaag: die was er om componenten van buitenaf te overschrijven, deze laag is er alleen voor thema's.

Een component dat een eigen achtergrond schildert, zet `--context-background-color` en daarnaast de tekstkleuren met `${surfaceContent}` uit `surface-content.ts`, of met eigen waarden als de tekst op dat vlak anders is (de hero, de tooltip). Elke regel die `color` zet (een knop, een tag, een geselecteerde rij, een label), zet `--context-content-color` in dezelfde regel, met dezelfde waarde; `validate:styles` faalt als dat ontbreekt. Uitgezonderd zijn `inherit`, `currentColor` en de systeemkleuren van forced colors. Geeft een regel bewust niets door, dan zegt hij dat met `/* No context: <reden> */` (het icoon, dat de context zelf leest). Wat erin staat leest de context: tekst (`nldd-text`, `nldd-title`, `nldd-rich-text`, de cells), de spinner, `color="content"` op badge, avatar en de controls, en de functionele kleuren van `nldd-icon`. Zo dwingt het designsysteem zijn tekstkleur af, en begint elk vlak weer bij de standaard. De tien hebben een default, dus een fallback is niet nodig.

Links lezen `--context-link-color` en zijn hover- en active-kleur. Een vlak waarop het linkblauw niet leest (de accent-hero, de tooltip, een highlighted rij), zet ze met `${linksFollowContent}` in dezelfde regel als `--context-content-color`: de link krijgt dan in elke toestand de tekstkleur. Een variant die weer een gewoon vlak is, zet ze terug met `${defaultLinks}`, dat ook in `${surfaceContent}` zit. Zet altijd alle drie: wie er één zet, krijgt bij hover het blauw van `:root` terug, en `nldd lint` meldt dat in de CSS van een app als `link-context-needs-states`.

Een custom property erft door shadow boundaries heen, naar alles wat in de flat tree onder de host hangt, ook de interne elementen van een ander component dat erin geslot wordt. Daarom draagt elke lokale variabele de naam van zijn component: een generieke `--_background-color` op `nldd-tooltip` kwam zo terecht op de knop van een `nldd-icon-button` erin. Een subcomponent dat een variabele van zijn ouder leest of overschrijft, gebruikt de naam van de ouder (`--_step-bar-ring-color` in `nldd-step-bar-item`).

### Validatie

CSS variabelen worden gevalideerd tijdens de build (`npm run validate:styles`):

- `--context-*` — Niet gevalideerd. De tien met een default in theme-base.css en die een component documenteert met `@cssprop` (`--context-inset-top` op `nldd-page`) zijn tokens voor `nldd lint`; elke andere in `src/` is bedrading.
  - Een app die bedrading leest of zet, krijgt `internal-context-no-use`. Een nieuwe context-variabele die apps mogen lezen of zetten, krijgt dus een `@cssprop` bij het component dat hem leest of zet, en een regel in de changelog
- `--_*` — Gevalideerd binnen dezelfde componentmap, en het voorvoegsel moet van een component in die map zijn
- `--components-*` — Gevalideerd tegen theme-base.css, en het voorvoegsel moet van een component in die map zijn
- `--primitives-*`, `--semantics-*` — Gevalideerd tegen theme-base.css

Geen fallbacks. CI faalt als variabelen ontbreken.

### Een stylesheet verplaatsen

Teams lezen de bestanden in `dist/css` op naam, dus die namen zijn openbaar. Waar de bron staat, is van ons.

- **Verplaatsen:** het stylesheet van een component met eigen `--_*`-variabelen blijft in de map van dat component, of verhuist met die map mee. Pas in `SHIPPED` in `scripts/build-styles.js` de rechterkant aan. Links staat de naam in `dist/css`, en die blijft. Zoek daarna op het oude pad: `www/styles.css`, `www/build/pages.js`, een paar scripts en tests noemen sommige bronnen ook.
- **Een andere naam geven:** pas ook de linkerkant aan, en `GLOBAL` of `ENTRIES` als hij daarin staat. Zet de oude naam in `FORMER` en wijs de export in `scripts/generate-exports.js` naar de nieuwe.
- **Toevoegen:** zet hem in `SHIPPED`. Heeft elke pagina hem nodig, zet hem dan ook in `GLOBAL` en in `www/styles.css`. Moet een app hem los kunnen importeren, dan krijgt hij een regel in `scripts/generate-exports.js`.
- **Weghalen:** haal hem uit de lijsten in `build-styles.js`, uit `www/styles.css` en uit `generate-exports.js`. Noem het bestand en de import in backticks in de changelog, onder `### Breaking`, samen met `package-path-not-found`. Dat is de lintregel die het bij een team meldt.

Draai daarna `npm run generate:all`. De scripts en de tests noemen wat je vergat.

`npm run check:public-paths` (in CI, na de build) vergelijkt met de vorige release en faalt als er een stylesheet, lettertype, favicon, vertaling, bundel of import weg is die niet onder `### Breaking` staat. Iconen van `nldd-icon` vallen erbuiten, net als `dist/components` en `dist/utilities`: die volgen de bron en mogen altijd verhuizen.

### Een token weghalen

Een token dat uit `theme-base.css` verdwijnt, breekt elke stylesheet van een app die hem noemt, en de browser zegt niets: de declaratie valt weg. `npm run generate:lint-data` (onderdeel van `generate:cem`) zet elk verdwenen token in `src/assets/styles/removed-tokens.json`, met de laatste versie die hem had. Heeft hij een opvolger, voeg dan `"use"` toe; `nldd lint` noemt die dan in zijn melding en `--fix` hernoemt hem. Een `use` is dus alleen een token met dezelfde betekenis, en hij moet zelf nog bestaan (een test in `lint/lint.test.mjs` bewaakt dat). `validate:changelog` faalt zolang de komende release een verdwenen token niet noemt; zet hem onder `### Breaking`.

Een vertaalkey gaat net zo: verdwijnt hij uit een `.i18n.ts`, dan zet `generate:lint-data` hem in `src/translations/removed-keys.json`. Voeg `"use"` toe als hij een nieuwe naam heeft, dan noemt `nldd lint` die bij een `translations`-attribuut met de oude key.

## Testen

Elk component MOET minimaal een **smoke test** hebben. Run tests met `npm test`.

1. **Smoke test** (verplicht): rendert zonder errors, heeft een shadowRoot
2. **Logica tests** (verplicht bij complexe logica): test MutationObservers, slot management, attribuut propagatie, event handlers, state transitions

**Test helpers** (`src/test-utils.ts`):
- `fixture<T>(html)` — maakt DOM element, wacht op Lit updateComplete
- `cleanup(el)` — verwijdert fixture wrapper uit DOM (gebruik in afterEach)
- `waitForUpdate(el)` — wacht op MutationObserver + Lit re-render cycle

## Taal

- Console-meldingen (`console.warn`/`console.error`), JSDoc en code-commentaar zijn US English: ze zijn voor de developer die het pakket gebruikt. UI-teksten en de vertaalde defaults blijven Nederlands.

## Git

- **NOOIT pushen zonder expliciete toestemming van de gebruiker.** Alleen pushen als de gebruiker letterlijk zegt dat je mag pushen. Commit maken mag wel, pushen niet.

## Codekwaliteit

- Pre-commit hooks: ESLint, commitlint
- Conventionele commits: `feat(button): add variant`, `fix(checkbox): focus ring`

## Pakketversies

Versies worden **automatisch** verhoogd door semantic-release bij merge naar main.

Leidend criterium: verandert de commit wat consumers krijgen (`dist/` of de meegeleverde `skills/*`)? Zo ja, dan hoort er een release uit te komen. `docs:` telt daarin mee, want de plugin-versie volgt de pakketversie: zonder release halen consumers de gewijzigde skill-docs nooit op (zie Plugin-versie).

| Commit type | Versieverhoging |
|-------------|-----------------|
| `feat:` | Patch (0.5.0 → 0.5.1) |
| `fix:`, `perf:` | Patch (0.5.0 → 0.5.1) |
| `refactor:`, `style:`, `docs:`, `build:` | Patch (raken `dist/` of de skill-docs) |
| `revert:` | Patch (een revert moet consumers ook bereiken) |
| `feat!:`, `fix!:` (elk type dat een release geeft, met `!`) of `BREAKING CHANGE:` | Minor (0.8.100 → 0.9.0) |
| `chore:`, `ci:`, `test:` | Geen, ook niet met `!` of `BREAKING CHANGE:` |
| Niet-herkend (geen conventionele prefix) | Patch (behandeld als feat) |

Zolang de major 0 is, is minor het signaal voor een brekende wijziging en is elke andere release een patch. Zo werkt semver onder 1.0, en zo leest npm het ook: `^0.9.0` neemt 0.9.x mee, maar 0.10.0 niet. Een brekende release komt dus nooit ongevraagd bij een consument binnen. Het `!` in de titel telt alleen dankzij de `breakingHeaderPattern` in `.releaserc.json`; zonder die regel ziet de commit-analyzer alleen een `BREAKING CHANGE:` in de body. Gaat het pakket naar 1.0, pas dan de regels aan: brekend wordt major en `feat` minor.

**Handmatig versie verhogen is niet nodig.** Gebruik conventionele commits en CI doet de rest.

## Changelog

`CHANGELOG.md` wordt door semantic-release beheerd: bij elke merge naar main zet het een nieuw versieblok (`## [x.y.z](compare-link) (datum)`) bovenaan, afgeleid van de conventionele commits.

**De leesbare inhoud schrijf je met de hand.** Dat is bewust: `nldd-avatar - nieuw component voor een persoon of organisatie` zegt een consument veel meer dan `refactor(avatar): rename css var`. Commit-titels schrijf je voor reviewers, changelog-entries voor consumers. Het gegenereerde deel is daarom expres niet meer dan het versiekopje; de `### Highlights` / `### Added`-secties eronder zijn handwerk.

Dat regelt de release-notes-generator in `.releaserc.json`. `presetConfig.types` noemt alleen een verborgen type `none`, zodat geen enkele commit een sectie als `### Features` of `### Bug Fixes` krijgt. `parserOpts` laat de generator geen breaking change herkennen, zodat ook `### ⚠ BREAKING CHANGES` wegblijft: `NO-RELEASE-NOTES` is een waarde die geen echte commit bevat, geen trefwoord om zelf te typen. Blijft alleen het kopje over. `scripts/release-notes.test.mjs` controleert het. De versie bepaalt de commit-analyzer met zijn eigen `parserOpts`, dus een `!` geeft nog steeds een minor. Haal je een van de twee weg, dan komen de commits weer in de changelog. Tot semantic-release 26 leek het kopje vanzelf te gaan, maar dat kwam doordat een te oude `conventional-changelog-writer` de commits stilletjes liet vallen.

Wil je toch handmatig iets toevoegen (bijv. iets dat semantic-release niet uit de commits haalt):

- Zet de entry **direct bovenaan**, boven het nieuwste versieblok. **Geen `## Unreleased`-kopje** — dat past niet in het door semantic-release gegenereerde format.
- Gebruik de Keep-a-Changelog-secties (`### Added`, `### Fixed`, `### Breaking`, …), zoals de bestaande versieblokken.
- Elke regel onder `### Breaking` van de komende release zegt hoe een upgrade de plekken vindt: hij noemt in backticks de regel die ze meldt (`title-size-renamed`), of een token, event of vertaalkey die weg is, want die meldt de linter zelf. Kan geen regel het, schrijf dan `No rule:` en waarom. `validate:changelog` faalt anders. Zo'n wijziging staat in de pull request van `nldd upgrade` alleen als regel uit de changelog, en iemand zoekt elke plek met de hand; van de 48 brekende wijzigingen in 0.12 tot 0.27 waren dat er 34.
- Regenereer daarna de skill-kopie: `npm run generate:skill-changelog` (of `npm run generate:skill-docs`). `skills/nldd-design/changelog.md` is een gegenereerde kopie van de root-CHANGELOG en moet in sync blijven.

## Iconen

Een icoon is een bestand in `src/components/content/icon/icons/`; de bestandsnaam is de icoonnaam. Staat er iets **tussen haakjes** in de naam, dan is dat een alias: haal het uit de bestandsnaam en zet het in `icon-aliases.js` (`'brand': 'seal-star'`). Een icoon staat op een canvas van 96×96, regular en light allebei (`ICON-STYLE-GUIDE.md`). Optimaliseer nieuwe bestanden naar de huisstijl met `npm run optimize:icons -- <bestand.svg> …` (svgo, instellingen in `scripts/svgo.config.mjs`). Een export op 24×24 of 32×32 zet het script eerst naar 96 en rondt pas daarna af; een andere viewBox weigert het. Verder: geen `width`/`height`, `fill="currentColor"` in plaats van een vaste kleur, geen `fill-rule`, pad afgerond op één decimaal, tabs, elk pad op een eigen regel. Draai het één keer, op de export uit Figma: een tweede ronde rondt opnieuw af en verschuift het icoon.

Elk icoon staat in precies één categorie van `icon-categories.ts`, in de volgorde van de Figma-bibliotheek; daarop filtert de icon-gallery, en `icon-categories.test.ts` faalt op een icoon zonder categorie.

Nieuwe en hertekende iconen krijgen een "Nieuw"- of "Bijgewerkt"-label in de icon-gallery. Die twee lijsten staan in `icon-gallery-status.ts` en worden bij elke batch **vervangen**, afgeleid uit de git-historie; dat bestand legt in zijn kop precies vast hoe je ze afleidt en welke valkuil er zit (`--follow` niet gebruiken).

Draai daarna `npm run build:icons` (registry) en `npm run generate:skill-docs` (de icoon- en aliaslijst in `skills/nldd-design/reference.md`), en zet een nieuw icoon in de changelog onder `### Highlights`.

## Ontwerprichtlijnen

De ontwerprichtlijnen staan in `src/docs/design-guidelines.md` (op de website `/handleidingen/richtlijnen/`): dat is de enige bron. Wijzig je ze, draai dan `npm run generate:skill-principles` (of `npm run generate:skill-docs`) en commit het resultaat. `skills/nldd-design/design-guidelines.md` is een gegenereerde kopie die met de plugin meereist en in sync moet blijven; er is geen aparte ontwerprichtlijnen-skill meer. Houd de tekst em-dash-vrij (komma's, punten of haakjes).

Een ontwerpregel staat daarmee op één plek. Een skill of een patroon mag hem hoogstens in één zin noemen met een link naar de sectie, en schrijft hem niet opnieuw uit. Doe je dat wel, dan lopen de twee versies uiteen: de sticky-headerregel stond een tijd strenger in `nldd-design-build` dan in de richtlijn zelf, en niemand zag dat.

Hetzelfde geldt een laag lager voor gedrag: wat een component doet, documenteer je in zijn JSDoc. De skills erven dat via `reference.md`, dus een compositieregel in een skill die het gedrag van één component beschrijft hoort in dat component thuis.

## Website

De website in `www/` is de documentatie: de landingspagina, en daarachter een pagina per component, per patroon en per onderwerp. Hij draait op `design.digitaledienst.overheid.nl` en is gebouwd met de componenten zelf, rechtstreeks uit `src/`. `npm run www` start hem lokaal, `npm run build:www` bouwt hem naar `www-dist/`.

De landingspagina (`www/index.html`, met `www/main.ts` en `www/styles.css`) is met de hand geschreven en blijft zoals ze is: de generator vervangt alleen haar `<head>` en haar balk, zodat ze hetzelfde menu heeft als elke pagina. De pagina's erachter worden gegenereerd (`www/build/site.js`) uit bronnen die er al zijn:

| Pagina | Bron |
|--------|------|
| `/componenten/<naam>/` | `<naam>.stories.ts` voor de voorbeelden, `custom-elements.json` voor de API-tabel |
| `/patronen/<slug>/` | `src/patterns/<slug>/`, met de lintregels die naar het patroon wijzen eronder |
| `/handleidingen/richtlijnen/`, `/handleidingen/themas/`, `/iconen/`, `/handleidingen/vertalingen/`, `/handleidingen/breakpoints/` | `src/docs/*.md` |
| `/handleidingen/toegankelijkheid/` | `docs/ACCESSIBILITY.md`, met eronder de lintregels per succescriterium |
| `/lintregels/`, `/lintregels/<regel>/` | `src/rules/<groep>/<regel>.yaml`, een pagina per regel |
| `/changelog/`, `/changelog/<versie>/` | `CHANGELOG.md`, een pagina per versie |
| `/handleidingen/aan-de-slag/` | `www/content/*.md` |

Een component heeft dus een pagina omdat het een stories-bestand heeft; niemand schrijft een componentpagina. De landingspagina heeft een balk met alleen het logo, de naam en een zoekknop: ze leidt zelf, per sectie, naar de onderdelen. Elke pagina erachter is een applicatie, zoals het patroon Applicatie: een werkbalk boven een `nldd-navigation-split-view`. In de werkbalk staan een terugknop naar de landingspagina, de naam van de site, het zoekveld over alle pagina's (`www/client/search.ts`, uit `search.json`) en de themaknop. De eerste zijbalk heeft de secties (`NAVIGATION` in `site.js`) en onderaan de links over de site (`ABOUT`), de tweede de pagina's van een sectie die ze heeft (componenten, patronen, versies), en main de pagina zelf. Een overzicht als `/componenten/` laat main leeg, zodat een telefoon op de lijst opent. `/documentatie/` heeft alleen de secties en een lege main; daar gaat de terugknop van een pagina zonder eigen lijst heen. Wat op een smal scherm wegvalt, bereik je met de terugknop in de titelbalk. Er zijn geen breadcrumbs. Elke pagina is een eigen HTML-bestand, maar een klik herlaadt niet: `www/client/navigate.ts` haalt de volgende pagina op en vervangt alleen de panes die verschillen, zodat de zijbalken blijven staan. De themaknop opent een popover met het thema en de kleurmodus, zoals op de landingspagina: de keuze geldt voor elke pagina en elk voorbeeld, zodat je een component in de kleur van je eigen organisatie ziet.

Een voorbeeld staat altijd op een podium (`site-stage`, `www/client/stage.ts`). Dividers onder de balk en boven de bediening zeggen wat voorbeeld is en wat pagina; het vlak ertussen heeft over de volle breedte de ondergrond en het kleurenschema van het voorbeeld. De balk, de bediening en de code zijn nldd-componenten. Code van meer dan 12 regels staat op de tab Voorbeelden dicht in een accordion. De controls onder het eerste voorbeeld komen uit de attributen van het component; `argTypes` in een story vullen alleen aan. De stories importeren nog `storybook/actions` en `storybook/preview-api`; die namen wijzen via een alias naar `www/client/shims/`.

`npm run test:a11y` haalt axe over elke pagina en elk voorbeeld. Een bevinding op de site zelf faalt altijd. Bevindingen in voorbeelden staan in `www/a11y-baseline.json`: een nieuwe faalt, en een opgeloste moet eruit (`npm run test:a11y -- --update`). `www/client/stories.test.ts` rendert elke story, en `www/build/site.test.mjs` controleert dat elke interne link naar een bestaande pagina gaat.

## Lijst van projecten

De README heeft onder "Waar het designsysteem draait" een grafiek en een lijst van projecten. De grafiek (`docs/usage/chart.svg`) komt uit `docs/usage/projects.json`, met per project de datum van de eerste commit die het pakket gebruikt. Komt er een project bij of gaat er een weg:

1. **Zoek wat er mist.** De codezoeker van GitHub mist repositories. Lees dus per organisatie de `package.json` van elke publieke repository, ook in submappen, en zoek in HTML naar `@nldd/design-system` op een CDN. Kijk ook op code.overheid.nl.
2. **Zoek de datum van de eerste commit**, in een kloon met de hele historie. Tot 30 april 2026 heette het pakket `@minbzk/storybook`:

   ```bash
   git log --reverse --format='%h %cs %s' -G'@nldd/design-system|@minbzk/storybook' -- <pad>/package.json | head -1
   ```

   Laadt het project het pakket anders, zoek dan in dat bestand (`index.html`, een script, een template). Staan er meer frontends in één repository, dan heeft elk zijn eigen regel en datum. Heeft de eerste commit van de repository het pakket al, zet dat dan in `note`. Schat nooit: is de datum niet te vinden, dan is `first` `null` en zegt de grafiek dat.
3. **Werk de README en `projects.json` samen bij**, en zet `asOf` op de dag waarop je telde. Verschilt het aantal, dan faalt het script. Een project dat stopt, gaat uit allebei.
4. **Draai `npm run generate:usage-chart`** en commit de grafiek mee.
5. **Pas het aantal "in gebruik" in `www/index.html` aan.** Dat is met de hand geschreven en lager dan de lijst: tel alleen de websites en applicaties erbij, geen bibliotheek of thema.

Uit een private repository komt niets in deze bestanden, ook geen naam of datum. Is alleen de site openbaar, neem dan de dag waarop hij in de README kwam, en zeg dat in `note`. Dit is `chore:`, want een consument merkt er niets van.

## Patronen

Een patroon beschrijft hoe je bestaande componenten samenstelt tot iets dat een taak afhandelt; een component beschrijft één ding. Ze staan op de website onder `/patronen/` en reizen als `skills/nldd-design-build/patterns/*.md` met de plugin mee naar consumenten.

Een patroon woont in `src/patterns/<slug>/`, met vier bestanden:

- `<slug>.html`: de voorbeeldmarkup, zonder framework. Dit is de enige bron: de live story rendert hem, het codeblok op de docs-pagina toont hem en de skill neemt hem over.
- `<slug>.stories.ts`: rendert de markup via `patternStory()` uit `src/patterns/pattern-story.ts`, plus het beetje gedrag dat een consument zelf schrijft (een knop die een sheet opent).
- `<slug>.md`: de pagina op de website, met het probleem, wanneer wel en niet, de compositie en waarom zo. De regel `<!-- voorbeeld: Standaard -->` zet de story met die naam op de pagina.
- `<slug>.test.ts`: test wat het patroon belooft, op dezelfde markup.

`npm run generate:skill-patterns` (onderdeel van `generate:skill-docs`) maakt daar de skill-pagina van. De vertaling zit in `scripts/lib/skill-patterns.js` met tests ernaast: de voorbeeldregel wordt het `.html`-bestand, en een link naar een pagina van de website (`/componenten/sheet/`) wordt een link naar het andere patroon, naar de component in `reference.md` of naar de ontwerprichtlijnen. `validate.yml` controleert dat de gegenereerde pagina's bij hun bron passen. Link in de pagina dus met het pad op de website, en naar de voorbeelden in `examples/` via hun GitHub-URL. De titel en de bestandsnaam van elk patroon staan in `PATTERNS` in `scripts/lib/skill-patterns.js`; die volgorde is ook de volgorde op de website.

Een regel die over één component gaat, hoort niet in een patroon maar in de JSDoc van dat component. Een patroon houdt de compositie en de redenen die over meer componenten gaan.

De voorbeelden gebruiken één vaste cast, zodat een nieuw patroon schrijven kopiëren is en niet verzinnen: een **aanvraag** (`Aanvraag A-1042`, Dakisolatie, in behandeling; `Aanvraag A-1043`, Warmtepomp, afgerond), een **dossier** (`Dossier D-318`, team Uitvoering; `Dossier D-319`, team Beleid) en als dienstnaam **Mijn Dienst**. Geen datums, jaartallen, product- of organisatienamen, want die verouderen of vragen om een discussie die niets met het patroon te maken heeft. Lopende tekst mag gevulde tekst zijn; labels, knoppen, titels en validatieteksten blijven echt, want juist daar zijn de betekenis en de lengte het punt.

Verwijs je naar een component, dan is de linktekst de tag in backticks: `[`nldd-top-title-bar`](/componenten/top-title-bar/)`, niet "titelbalk" of "title bar". Dat is de naam die ook in de markup en in `reference.md` staat, dus wie erop zoekt vindt hem. In de zin eromheen schrijf je gewoon Nederlands ("de balk", "de rij"), want dan is net gezegd waar het over gaat.

Een patroon komt erbij via een issue, met het probleem en het bewijs erbij (waar draait het, welke taak lost het op); zie `docs/CONTRIBUTING.md`. Een patroon dat niemand meer gebruikt haal je weg.

Elk `nldd-*`-element in de skill-documentatie (`SKILL.md`, `patterns/*.md`, `examples/*.md`) en de README wordt gecontroleerd met `npm run validate:skill-markup`, dat in `validate.yml` draait. Dat zijn alle regels van `nldd lint`, hints inbegrepen: dit is wat consumenten en agents overnemen. Hetzelfde geldt voor de Lit-templates in de stories, met `npm run lint:stories`: de documentatie volgt de eigen regels. Een voorbeeld dat bewust fout is, krijgt een onderdrukking met een reden; zie Linter.

Wat compositie is hoort in een patroon; wat een ontwerpkeuze is hoort in `src/docs/design-guidelines.md`. Die richtlijnen wijzen wizards en megamenu's expliciet af, dus daar komt geen patroon voor.

## Linter

`nldd lint` controleert consumentencode, `nldd upgrade` brengt een project naar een nieuwe versie. Hoe ze werken en welke regels ervoor gelden, staat in [`lint/AGENTS.md`](lint/AGENTS.md). Een agent krijgt dat bestand niet vanzelf als hij buiten `lint/` werkt. Lees het daarom eerst als je iets verandert in:

- `lint/`, `upgrade/` of `src/rules/`
- `src/utilities/dev-checks.ts`, of een `setState` in een component
- de JSDoc-tags `@childattr`, `@descendantattr`, `@globalattr` en `@accepts`
- een event dat een andere naam krijgt of verdwijnt

## Plugin-versie

De plugin heet `nldd-design-system` en staat in de NLDD-marketplace, een aparte repository (`NederlandseDigitaleDienst/ai-plugins`, marketplace-naam `nldd`) die naar deze repository verwijst. De manifesten hier (`.claude-plugin/plugin.json` voor Claude Code, `.cursor-plugin/plugin.json` voor Cursor) leveren de zes consumentenskills (`nldd-design`, `nldd-design-build`, `nldd-design-validate`, `nldd-design-migrate`, `nldd-design-upgrade`, `nldd-design-contribute`) uit `skills/`. Daarnaast staat er een zevende, `skills/nldd/`, die alleen doorverwijst: die vangt verwijzingen naar de oude skillnaam op en **hoort na 1 maart 2027 verwijderd te worden**, samen met de regel erover in de changelog. Die wegwijzer meldt ook de overstap naar de nieuwe marketplace. Claude Code cachet een plugin op de versie in `plugin.json`: verandert die versie niet, dan halen consumers de skills nooit opnieuw op, hoezeer de inhoud ook is gewijzigd.

Daarom volgt de plugin-versie automatisch de pakketversie. `package.json` is de enige bron; `npm run generate:plugin-version` (onderdeel van `generate:skill-docs`) schrijft die versie naar de plugin-manifesten en naar de oude marketplace. semantic-release draait dit in `prepareCmd` en commit de manifesten mee in de release-commit, zodat de plugin-versie meebeweegt met elke release die de skill-docs verandert. Bewerk de `version`-velden niet handmatig.

Deze repository is daarnaast zelf nog een Claude Code marketplace: `.claude-plugin/marketplace.json` heet `nldd-plugins` en biedt dezelfde plugin aan onder de oude naam `nldd`, zodat installaties van voor de verhuizing (`nldd@nldd-plugins`) blijven werken en updaten. Dat de entry `nldd` heet en het manifest `nldd-design-system` is dus opzet: de installatie hangt aan de entry-naam, de skill-prefix aan de manifest-naam. Hernoem de entry niet en haal het bestand niet eerder weg. Het **hoort na 1 maart 2027 verwijderd te worden**, tegelijk met `skills/nldd/`, en dan vervallen ook de regel in `sync-plugin-version.js`, de asset in `.releaserc.json` en de overstapsectie in de README.

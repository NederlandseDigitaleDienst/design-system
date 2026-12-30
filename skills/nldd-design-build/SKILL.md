---
name: nldd-design-build
description: "Bouw applicaties met de web components van het NLDD Designsysteem (@nldd/design-system, Nederlandse Digitale Dienst, Rijksoverheid). Triggers: @nldd/design-system, 'nldd-' tags, vragen over layout, sheets, popovers, modals, formulieren, toegankelijkheid, CSS-variabelen (tokens). Voor een versie verhogen: nldd-design-upgrade. NIET voor het ontwikkelen van het designsysteem zelf: die kennis zit niet in deze plugin maar in de repository, zie nldd-design-contribute."
metadata:
  type: reference
---

# NLDD Designsysteem: voor wie ermee bouwt

Je gebruikt deze skill als je een **applicatie** bouwt bovenop `@nldd/design-system`: de web component-bibliotheek van de Nederlandse Digitale Dienst (Rijksoverheid). Ben je bezig met het **ontwikkelen van het design system zelf** (nieuwe componenten, CSS-conventies), gebruik dan de repo-locale skills van de repository zelf, niet deze skill. Die reizen niet mee met de plugin; [`nldd-design-contribute`](../nldd-design-contribute/SKILL.md) zegt hoe je erbij komt.

Twee plekken horen bij deze skill:

- [`patterns/`](patterns/): de basispatronen, dus hoe je componenten samenstelt tot een scherm dat een taak van de gebruiker afhandelt. Begin hier als je iets bouwt.
- [`examples/`](examples/): het pakket aan de praat krijgen, in platte HTML en in Vue 3.

De naslag staat apart, in `nldd-design`, want die geldt ook als je niets nieuws bouwt: de [componentreferentie](../nldd-design/reference.md) met elk `nldd-*` element en de icoonnamen, de [changelog](../nldd-design/changelog.md) en de [ontwerprichtlijnen](../nldd-design/design-guidelines.md).

De levende documentatie met visuele voorbeelden staat op [de website](https://design.digitaledienst.overheid.nl/componenten/). De exacte types staan in de `.d.ts` bestanden van het pakket. Gebruik die twee als bron van waarheid voor detailvragen; deze skill leert je hoe je het designsysteem *goed* gebruikt.

Zet je een **bestaande** applicatie om naar dit designsysteem in plaats van een nieuwe te bouwen, gebruik dan de `nldd-design-migrate` skill. Die gaat over wat er bij zo'n omzetting stil misgaat en hoe je dat merkt.

## De visie: standaarden als gedrag, niet als kennis

Het uitgangspunt van dit designsysteem is dat een ontwikkelaar de Rijkshuisstijl, de toegankelijkheidseisen en het interactiegedrag van een overheidsinterface niet uit het hoofd hoeft te kennen. Die regels zitten ingebakken in de componenten. Wie een `nldd-button` plaatst, krijgt het juiste focusgedrag, de juiste kleurcontrasten, de juiste ARIA en het juiste toetsenbordgedrag mee, zonder er iets voor te doen. Toegankelijkheid en huisstijl worden zo gedrag in plaats van kennis die in iemands hoofd moet zitten.

Dat heeft één belangrijke consequentie voor jou: **als je tegen een component vecht, gebruik je het verkeerd.** De componenten dragen opzettelijk meningen. Werk ermee mee.

Kan een component iets niet wat het zou moeten kunnen, of is het kapot, dan is dat geen gebruiksfout maar een melding waard. [`nldd-design-contribute`](../nldd-design-contribute/SKILL.md) zegt waar zo'n melding heen gaat en hoe je die opbouwt: het probleem eerst, de oplossing later.

Wat je vormgeeft is daarmee geen keuze van deze skill. Wanneer een sticky header mag, hoeveel chroom een scherm verdient, hoe je microcopy schrijft: dat staat in [`design-guidelines.md`](../nldd-design/design-guidelines.md), en dat is de enige bron. Lees die voordat je iets ontwerpt. Hier staat de mechaniek eronder.

### Geen eigen vormgeving

Zet geen eigen stijl op een `nldd-*`-component: geen `class` of `style` erop, geen selector die erop mikt, en geen `div` of `span` eromheen die iets opmaakt. Stuur een component via zijn attributen en slots. Kale HTML mag alleen waar een component hem zelf opmaakt; de [referentie](../nldd-design/reference.md) zegt per component welke, onder "Plain HTML it styles". Eigen CSS moet je bij elke release zelf nalopen: een hernoemde variabele of een toegankelijkheidsfix in een component bereikt hem niet. Zet in je project `"rules": { "pure": "error" }` in `.nldd-lint.json`, dan bewaakt `nldd lint` het (zie [`nldd-design-validate`](../nldd-design-validate/SKILL.md)).

Mis je een component, dan mag je er zelf een bouwen. Geef het een eigen naam, zonder `nldd-`, zodat niemand het voor een component van het designsysteem aanziet. Dat hoeft geen omweg te zijn: misschien wil je er zelf de controle over houden, zodat het blijft meebewegen met je project. Vertel er wel over in een melding via [`nldd-design-contribute`](../nldd-design-contribute/SKILL.md): dan kan er besloten worden of het een officieel NLDD-component wordt. Staan de stijlen ervan in een eigen map, zet die dan in `exclude` van `.nldd-lint.json`, zodat `pure` ze niet meetelt.

Kan een `nldd-*`-component iets niet wat het hoort te kunnen, dan is dat een gat in het designsysteem. Wat een omweg daarvoor tot die tijd bij zich draagt, en hoe je het met een check afdwingt, staat in [`nldd-design-migrate`](../nldd-design-migrate/SKILL.md#het-doel-alles-komt-uit-het-designsysteem).

### Componeer, herstijl niet

Gebruik componenten zoals ze zijn en stuur ze via hun attributen. Reik niet in de shadow DOM, override geen interne ARIA, plak geen klassen op childcomponenten.

- **Stuur via attributen, niet via interne overrides.** Wil je een rustiger of nadrukkelijker component? Kies een ander component in plaats van de ARIA of de stijl van het huidige te verbouwen. De `nldd-banner` zegt het zelf in zijn documentatie: "if you need a quieter component, pick a different one rather than overriding the banner's ARIA."
- **Reik alleen in de shadow DOM als het echt moet.** Het is een ontsnappingsluik, geen route, en meestal is er een attribuut of een methode die hetzelfde doet. Zie "Focussen doe je op het component".

## Installeren en bootstrappen

```bash
npm install @nldd/design-system
```

Importeer de componenten en de stijlen één keer, bij het opstarten van je app:

```js
import '@nldd/design-system';          // registreert alle nldd-* componenten
import '@nldd/design-system/styles';   // CSS-variabelen + Rijksoverheid-fonts
```

Wil je dat een pagina alleen laadt wat erop staat, importeer dan de autoloader in plaats van de hoofdingang:

```js
import '@nldd/design-system/autoloader';   // laadt elk component zodra het op de pagina komt
```

Die let op elk `nldd-*`-element dat nog niet gedefinieerd is, ook in wat er later bijkomt, en laadt dan de module van die tag. Je bundler maakt er per component een chunk van, en niemand hoeft een importlijst bij te houden. Losse subpaden (`@nldd/design-system/button`) en de hoofdingang mogen ernaast staan: ze laden dezelfde modules. De autoloader kijkt in het document, niet in de shadow root van je eigen componenten; roep daarvoor `discover(root)` aan.

### Laden zonder bundler

Een server-gerenderde app of een statische site zonder bundler gebruikt `dist/cdn/autoloader.js`. Daar zit lit in, dus het werkt met een gewone module-script, zonder import map:

```html
<link rel="stylesheet" href="/nldd/css/global.css">
<script type="module" src="/nldd/cdn/autoloader.js"></script>
```

Kopieer daarvoor `dist/css`, `dist/fonts` en `dist/cdn` uit het pakket naar je statische map, naast elkaar. `global.css` bevat alles behalve de thema's; een thema link je erna (`css/themes/geel.css`). Een fragment dat htmx of Turbo inwisselt, laadt zijn componenten dan vanzelf. `dist/nldd.min.js` is de andere vorm: alles in één bestand, ook wat de pagina niet toont.

### Favicon

Het pakket levert het rijkswapen op een lintblauw vlak mee, als `@nldd/design-system/favicon.svg`. Kopieer het bestand naar de map die je statisch serveert en verwijs ernaar:

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/touch-icon.png">
```

Het pakket levert allebei: `@nldd/design-system/favicon.svg` voor de tab, en `@nldd/design-system/touch-icon.png` voor het icoon op het beginscherm, want daar accepteert Safari geen SVG. Die PNG is 180 bij 180, de maat die Apple vraagt.

Gebruikt de site een thema, neem dan de favicon en het touch icon van dat thema: `@nldd/design-system/favicon/geel/favicon.svg` en `…/geel/touch-icon.png`, met de naam van het thema in het pad. Daarin heeft het vlak achter het lint de themakleur. Pas de kleur van een favicon niet zelf aan: het wapen mag alleen in de varianten die het pakket levert.

Komt de app op een beginscherm, voeg dan een webmanifest toe met `app-icon-192.png`, `app-icon-512.png` en `app-icon-maskable-512.png` uit dezelfde map. Een voorbeeld om te kopiëren staat op [de pagina over thema's](https://design.digitaledienst.overheid.nl/handleidingen/themas/).

Het logo, het lint en de huisstijlkleuren vallen onder dezelfde voorwaarden als RijksSans: uitsluitend voor de Rijksoverheid en partijen die in haar opdracht werken. Het rijkswapen mag alleen samen met het lint worden gebruikt. Zie [`NOTICES.md`](https://github.com/NederlandseDigitaleDienst/design-system/blob/main/NOTICES.md).

RijksSans is uitsluitend bestemd voor publicaties van de Rijksoverheid en voor partijen die in opdracht van het Rijk werken. De voorwaarden staan in [`NOTICES.md`](https://github.com/NederlandseDigitaleDienst/design-system/blob/main/NOTICES.md). Bouw je iets daarbuiten, importeer dan **`@nldd/design-system/styles/open-font`** in plaats van `/styles`. Dat is dezelfde stylesheet met Inter in plaats van RijksSans. Inter is afgesteld op de x-hoogte van RijksSans, dus de typeschaal en de componenten kloppen ermee.

Wil je toch een eigen letter, overschrijf dan de 2 familievariabelen. Een `@font-face` waar niets naar verwijst, wordt niet gedownload, dus Inter komt de pagina dan niet binnen. De componenten zijn afgestemd op RijksSans en Inter, dus of een andere letter past, moet je zelf beoordelen.

   ```css
   :root {
     --primitives-font-family-sans-serif: 'Jouw font', system-ui, sans-serif;
     --primitives-font-family-monospace: ui-monospace, Menlo, Consolas, monospace;
   }
   ```

Serveer je de fonts zelf, bijvoorbeeld vanuit een statische site die alleen zijn eigen map publiceert, haal ze dan in je buildstap uit het pakket: `import.meta.resolve('@nldd/design-system/fonts/RijksSansWeb-Regular.woff2')` geeft het pad, en zo ook voor de andere bestanden in die map. Zet geen kopie in je eigen repository; dan blijft `NOTICES.md` de enige plek voor de voorwaarden.

De eerste weg is de schoonste: dan zit het font niet eens in je CSS. De tweede is een uitzondering op wat hieronder over variabelen staat, en die staat hier omdat er geen attribuut voor is. Voor kleur, ruimte en typografie is dat er wel.

Voor tree-shaking kun je ook per component importeren via de subpath-export (bijv. `@nldd/design-system/button`). Frameworks die templates compileren, moeten `nldd-*` als custom elements herkennen (in Vue: `isCustomElement`).

De complete setups, inclusief de Vue-config en het per-component importeren, staan in [`examples/bootstrap-html.md`](examples/bootstrap-html.md) en [`examples/bootstrap-vue.md`](examples/bootstrap-vue.md).

### Een andere taal

De componenten zijn standaard Nederlands. Een interface in een andere taal zet de teksten één keer bij het opstarten, voor het hele pakket. Het pakket levert Amerikaans Engels mee:

```js
import { setTranslations } from '@nldd/design-system/translations';
import enUS from '@nldd/design-system/translations/en-US';

setTranslations(enUS);
```

Dat bereikt ook de componenten die een ander component zelf bouwt, zoals de laadindicator in een knop of de kalender in een datumveld. Een andere taal: kopieer `@nldd/design-system/translations/nl` en vertaal de teksten. Zet geen `translations`-property op elk element om de taal te wisselen; die property is voor een uitzondering op één plek.

Een key is taal, geen inhoud. Moet één knop iets anders zeggen dan een andere ("Aan het bewaren" in plaats van "Laden"), dan is dat een attribuut op dat element, zoals `loading-text`.

### Een thema

Een thema kiest de accentkleur, uit de kleuren van de Rijkshuisstijl. Lintblauw is de standaard en heeft geen thema nodig. Importeer het thema en zet het attribuut op `<html>`, niet op `nldd-shell`, want overlays hangen aan `<body>`:

```js
import '@nldd/design-system/styles/themes/geel';   // of '@nldd/design-system/styles/themes/all' voor alle thema's
```

```html
<html lang="nl" data-nldd-theme="geel">
```

Een thema geldt voor de hele website. Een attribuut zonder geladen thema doet niets. Kleur zelf niets na om bij het thema te passen: elke rol kiest binnen zijn contrasteis de stap die het dichtst bij de themakleur ligt, en bij geel, rood, robijnrood en oranje wijkt het designsysteem bewust uit naar bijna zwart of grijs. Waarom, en hoe elk thema eruitziet, staat op de [pagina Thema's](https://design.digitaledienst.overheid.nl/handleidingen/themas/).

## CSS-variabelen

Alle visuele waarden in de componenten komen uit CSS-variabelen en niets is hardcoded. Zo werkt licht en donker, en zo blijft de huisstijl erin zitten.

Een `nldd-*`-component stuur je niet met die variabelen maar met zijn attributen en slots. Ruimte stuur je met `nldd-container` en `nldd-spacer`, tekst met `nldd-title` en `nldd-rich-text`, en de kleuren komen uit de componenten zelf. Wil je er een anders, meld het dan; zie `nldd-design-contribute`.

Bouw je een eigen component (zie "Geen eigen vormgeving"), gebruik dan de tokens van het designsysteem. Het krijgt dan dezelfde kleuren, maten en afrondingen als de rest, kantelt mee tussen licht en donker en volgt een thema. Drie van de vijf lagen zijn daarvoor bedoeld:

| Laag | Prefix | Voor jou |
|------|--------|----------|
| **Primitives** | `--primitives-*` | Basiswaarden: kleur, spacing, typografie, afronding. Gebruik ze. |
| **Semantics** | `--semantics-*` | Rollen: knoppen, controls, oppervlakken. Gebruik ze, en kies deze als er een rol bij je element past: dan beweegt het mee als die rol verandert. |
| **Components** | `--components-{component}-*` | Een waarde van één component die een thema zet. Alleen dat component leest hem. Niet gebruiken. |
| **Context** | `--context-*` | Wat een oppervlak doorgeeft aan wat erop staat: `--context-background-color` en de tekstkleuren `--context-content-color`, `-secondary-color`, `-accent-color`, `-success-color`, `-warning-color` en `-critical-color`, en de linkkleuren `--context-link-color`, `-is-hovered-color` en `-is-active-color`. Alleen deze tien zijn voor jou; de rest is bedrading tussen componenten. Ze hebben een default, dus `var(--context-content-color)` werkt overal. Schildert je eigen component een achtergrond of verandert het de tekstkleur, zet ze dan op dat element: tekst en componenten erin nemen de kleur van de context over, niet die van `color`. Leest het linkblauw niet op je vlak, zet dan alle drie de linkkleuren, meestal op je tekstkleur; met maar één springt een link bij hover terug naar het blauw. |
| **Lokaal** | `--_{component}-*` | Intern aan één component, zoals `--_button-background-color`. Niet gebruiken en niet zetten. |

Een token kan verdwijnen of een andere naam krijgen. De changelog noemt zo'n token onder `### Breaking`, en `nldd lint` meldt elke `var()` naar een token dat in jouw versie niet bestaat (`token-not-found`), met de opvolger erbij als die er is. Zet je een `--_*` van een component, dan meldt hij dat ook (`local-variable-no-override`). Draai hem bij elke upgrade over je stylesheets (zie [`nldd-design-validate`](../nldd-design-validate/SKILL.md)).

Bij kleuren gaat één ding het vaakst mis.

**Spiegel de stap niet.** Elke kleur-primitive is zelf al een `light-dark()`-paar, en de schaal kantelt mee: stap 700 is donkere tekst in lichte modus en lichte tekst in donkere modus. Zet je die in een `light-dark()` met de gespiegelde stap (700 om 300), dan draai je twee keer om en houd je in beide schema's dezelfde kleur over: donkere tekst op een donkere achtergrond.

Een andere stap per schema mag wel, en vaak wil je dat: de achtergrond in donker is niet precies de omgedraaide kleur van die in licht. De semantics doen het zelf ook, zoals `--semantics-surfaces-base-background-color` met `neutral-0` in licht en `neutral-100` in donker. Kies daarom eerst een semantics-token, dan zit die afwijking er al in. Past er geen rol bij, schrijf dan zelf een `light-dark()` met twee stappen die dicht bij elkaar liggen (bijvoorbeeld 100 in licht en 150 in donker), of gebruik hem voor een kleur die niet uit het palet komt.

**Licht en donker.** Het hele palet is gebouwd op `light-dark()`, dus het thema volgt de CSS `color-scheme`. Standaard is dat de OS- of browservoorkeur. Wil je licht of donker forceren, zet dan `data-scheme="light"` (of `"dark"`) op `<html>`; zonder het attribuut volgt de pagina de voorkeur van het besturingssysteem. Een schakelaar in je app zet of haalt dat attribuut weg. Componenten die bij een wissel opnieuw moeten tekenen, letten zelf op het attribuut.

## Gebruikspatronen

Bouw je iets, begin dan bij [`patterns/`](patterns/). Daar staat elk patroon uitgewerkt met zijn compositie, werkende code en het waarom, en [`patterns/README.md`](patterns/README.md) zegt per taak welk patroon je nodig hebt.

Er zijn drie bronnen en ze overlappen niet:

| Je vraag | Het antwoord staat in |
|---|---|
| Hoe zet ik deze componenten samen tot een scherm? | [`patterns/`](patterns/) |
| Wat doet dit component, en welke attributen, slots en events heeft het? | [`reference.md`](../nldd-design/reference.md) |
| Welke van deze keuzes is de goede? | [`design-guidelines.md`](../nldd-design/design-guidelines.md) |

Wat hieronder staat, hoort in geen van de drie thuis: het gaat telkens over meer dan één component tegelijk.

### Twee compositievormen, kies bewust

`nldd-shell` is altijd de buitenste schil. Wat daarbinnen komt, hangt af van wat je bouwt:

| Vorm | Wanneer | Het patroon |
|---|---|---|
| **Applicatie** | Een scherm met panelen: editors, dashboards, beheerschermen. | [applicatie](patterns/application.md) |
| **Pagina** | Een website: een verticale stapel inhoud. | [home](patterns/home-page.md), [onderwerppagina](patterns/topic-page.md), [navigatiepagina](patterns/navigation-page.md), [artikelpagina](patterns/article-page.md), op de [paginaopbouw](patterns/page-structure.md) |

Het verschil zit in de laag direct onder de shell: een split view met een pagina per paneel, of één pagina met secties eronder. Die keuze maak je aan het begin, en achteraf terugdraaien is duur. Maak die keuze dus bewust.

### Overlays: sheet, modal of popover

Welke van de drie je pakt is een ontwerpkeuze, en die staat in [`design-guidelines.md`](../nldd-design/design-guidelines.md) ("Feedback en state"): werk dat zijn context nodig heeft in een sheet, de modal voor een beslissing zonder weg terug, de popover voor iets kleins dat aan één knop hangt. Hoe je ze samenstelt staat in [bewerken in een sheet](patterns/edit-in-a-sheet.md) en [onomkeerbare actie](patterns/irreversible-action.md).

Mechanisch werken ze alle vier hetzelfde, sheet, window, modal en popover, en dat is het enige wat je hier hoeft te weten: bind `open` aan je eigen toestand, luister naar `close`, en laat het element in de DOM staan. Mount je het pas op het moment dat het open moet, dan slaan de animaties over en verlies je wat er in het formulier stond. Het complete Vue-component staat in [`examples/bootstrap-vue.md`](examples/bootstrap-vue.md).

### Custom events lezen via `event.detail`

Componenten leveren hun waarde in `event.detail`, niet altijd op `event.target.value`. Lees defensief:

```js
function onInput(event) {
  const value = event.detail?.value ?? event.target?.value;
  // ...
}
```

### Focussen doe je op het component

Elk invoercomponent geeft de focus zelf door aan de control eronder, dus `field.focus()` is genoeg. Zoek niet zelf de native input op in de shadow root: dat werkt tot de interne structuur verandert, en dan is het stil kapot.

```js
root.querySelector('nldd-search-field')?.focus();
```

Kan iets echt niet via de API, dan is de shadow root een ontsnappingsluik en geen route. Meld het ook, want dan mist er iets: zie [`nldd-design-contribute`](../nldd-design-contribute/SKILL.md).

### Spacing: `nldd-spacer` versus `nldd-container`

- **`nldd-container`** voor padding rond een regio en de layout van zijn kinderen (stack, rij, grid), met responsive `sm-` / `md-` / `lg-` varianten.
- **`nldd-spacer`** voor een kale verticale of horizontale ruimte tussen opeenvolgende, verschillende componenten. Ook per breakpoint instelbaar.

### Breakpoints

De grenzen zijn: `sm` ≤ 640px, `md` 641–1007px, `lg` ≥ 1008px. Het pakket exporteert deze waarden nog niet publiek, dus als je ze in JS nodig hebt (bijvoorbeeld om een popover anders te positioneren), hardcode ze in sync met deze bron. **Bekende beperking:** controleer bij een pakketupdate of er inmiddels wel een export is.

## Toegankelijkheid: wat je gratis krijgt, wat jij nog moet doen

De componenten leveren correcte ARIA, focusvolgorde, een zichtbare blauwe focusring, `forced-colors`-ondersteuning en `prefers-reduced-motion` af. De wettelijke lat is WCAG 2.1 AA (EN 301 549, verplicht onder het Besluit digitale toegankelijkheid overheid). Wat het designsysteem voor je regelt:

- Form fields koppelen label en input automatisch (geen handmatige `for`/`id`).
- Knoppen met een popup zetten zelf `aria-haspopup`; **jij houdt `expanded` bij** als de popup opent en sluit.
- Banners zetten zelf `role`/`aria-live` op basis van variant. Niet overschrijven.

Wat jij nog moet doen:

- Zorg voor een **skip-link** (`nldd-skip-link`, "Direct naar de inhoud") en een logische focusvolgorde in je eigen markup.
- Test op **toetsenbordbediening**, **200% zoom** en **400% herschaling zonder horizontale scroll**.
- Geef betekenisvolle `accessible-label`s waar je tekst weglaat (icon-only knoppen, geslotte inhoud).

## Controleren

Draai `npx @nldd/design-system lint` voordat je klaar bent: hij vindt onbekende tags, attributen en waarden, ontbrekende namen en fouten in het samenspel. Zie [`nldd-design-validate`](../nldd-design-validate/SKILL.md).

## Upgraden naar een nieuwe versie

Draait je applicatie al op dit designsysteem en moet de versie omhoog, gebruik dan [`nldd-design-upgrade`](../nldd-design-upgrade/SKILL.md). Kort waarom het een eigen skill is: dit project brengt alles uit als patch, ook een breaking change, dus het versienummer zegt niet of een sprong veilig is. De changelog wel.

Bouw je een nieuwe app in een GitHub-repository, stel dan voor de action `upgrade` erin te zetten: dan komt er bij elke release een pull request met de nieuwe versie, de fixes die zeker zijn en een lijst van wat er nog te doen is. Of meld een openbare repository aan bij de vloot, die de action voor het team draait; de eerste rondes daarvan starten met de hand. Zet niets ongevraagd neer, want het team kiest of er een agent meedoet en met welk token. Beide staan op [Upgraden](https://design.digitaledienst.overheid.nl/handleidingen/upgraden/).

## Bron van waarheid

1. **[De website](https://design.digitaledienst.overheid.nl/componenten/)**: levende voorbeelden en controls per component.
2. **`.d.ts` types in het pakket**: de exacte, actuele API.
3. **[`reference.md`](../nldd-design/reference.md)**: offline snelreferentie van alle elementen.
4. **[`patterns/`](patterns/)**: hoe je die elementen samenstelt, met het waarom erbij. De referentie zegt wat een component kan; een patroon zegt hoe je er een taak mee afhandelt.
5. **[`changelog.md`](../nldd-design/changelog.md)**: de release notes per versie. Raadpleeg dit als een attribuut, slot of gedrag pas vanaf een bepaalde versie bestaat, of om te zien wat er sinds jouw versie is veranderd.
6. **[`design-guidelines.md`](../nldd-design/design-guidelines.md)**: de interface- en ontwerpvoorkeuren van het designsysteem (invoer en formulieren, navigatie, feedback en state, copywriting, visuele hiërarchie, strategie). Dit is de canonieke bron voor *ontwerp*keuzes; raadpleeg het bij vormgeven, microcopy schrijven of een UI reviewen. Deze SKILL.md beschrijft de component-*mechaniek*, de guidelines beschrijven de keuzes erachter.

**Iconen.** `icon="…"`, op `nldd-icon` en op elk component dat een icoon rendert, accepteert namen uit een vaste set. De volledige lijst (iconen plus aliassen) staat onder "Iconen" in [`reference.md`](../nldd-design/reference.md); verzin geen naam, kies er een uit die set.

## Grenzen van deze skill

Deze skill gaat over het *gebruiken* van het designsysteem: welke componenten, welke patronen, welke visie. Wat erbuiten valt en je zelf invult vanuit je applicatie- en frameworkkeuzes: state-management en validatieregels, server-side foutafhandeling, routing, en het testen van je eigen app. Voor SSR/hydratie geldt de algemene web-componentenpraktijk (de componenten upgraden client-side; render geen kritieke inhoud uitsluitend in hun shadow DOM). De componenten zelf zijn los getest binnen het designsysteem; jouw app-tests schrijf je met je eigen testopstelling.

> Voor onderhouders: `reference.md`, `changelog.md` en `design-guidelines.md` zijn gegenereerd (uit respectievelijk de JSDoc van de componenten, de root-CHANGELOG en `src/docs/design-guidelines.mdx`). Draai `npm run generate:skill-docs` na een API-wijziging, release of wijziging in de ontwerprichtlijnen en commit het resultaat. Het zijn echte bestanden, geen symlinks: een plugin wordt naar een geïsoleerde cache gekopieerd waarbij symlinks buiten de plugin-map wegvallen.

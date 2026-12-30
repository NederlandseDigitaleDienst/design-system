# Browserondersteuning

De componenten werken in de huidige versies van Chrome, Edge, Firefox en Safari, op de computer en op de telefoon. Wat ze van een browser vragen, toetsen we aan [Baseline](https://web.dev/baseline): de status die de WebDX Community Group van het W3C aan elke webfeature geeft. Een feature is nieuw beschikbaar zodra hij in al die browsers zit, en breed beschikbaar 30 maanden later, als bijna iedereen een versie heeft die hem ondersteunt.

## Wat we gebruiken

Wat breed beschikbaar is, gebruiken we gewoon. Wat nieuwer is, gebruiken we zo dat het component ook zonder werkt: je mist dan een overgang, een vervaging of een detail van de opmaak, maar geen functie. Op één plek geldt dat nog niet, en die staat hieronder.

De twee lijsten op deze pagina worden gecontroleerd. Een test leest de stylesheets en scripts van de componenten en zoekt elke feature op in de data achter Baseline, het pakket [`web-features`](https://github.com/web-platform-dx/web-features). Gebruikt een component een feature die nog niet breed beschikbaar is en die hier niet staat, dan faalt de build. Is een feature inmiddels breed beschikbaar, dan zegt de test dat hij van de lijst af kan.

## Wat een component nodig heeft

Een invoerveld laat een schermlezer zijn beschrijving voorlezen: wat er mis is en de helptekst. Die tekst staat in de light DOM en het veld zelf in een shadow root. Een `aria-describedby` met een id komt daar niet overheen, en daarom wijst het veld met `ariaDescribedByElements` naar de elementen zelf.

Dat kan in Chrome en Edge vanaf versie 135, Firefox vanaf 136 en Safari vanaf 16.4. In een oudere browser werkt het veld, maar hoort een schermlezer de beschrijving niet.

## Nieuw beschikbaar

Werkt in alle grote browsers, maar is nog geen 30 maanden beschikbaar.

| Feature | Waar | Zonder |
| --- | --- | --- |
| `aria-attribute-reflection` | Elk invoerveld, [`nldd-form-field`](/componenten/form-field/), [`nldd-tab-bar`](/componenten/tab-bar/) | Een schermlezer hoort de beschrijving van een veld niet (zie hierboven), en een tab heeft geen relatie met zijn paneel als dat in een andere shadow root staat. |
| `backdrop-filter` | [`nldd-activity-indicator`](/componenten/activity-indicator/) over een vlak | Wat eronder ligt, wordt gedimd maar niet vervaagd. |
| `content-visibility` | [`nldd-accordion`](/componenten/accordion/), [`nldd-admonition`](/componenten/admonition/), een `<details>` in [`nldd-rich-text`](/componenten/rich-text/) | Openen en sluiten gaan zonder overgang. |
| `contrast-color` | Tekst op een gekleurd vlak, zoals in [`nldd-badge`](/componenten/badge/) | Een fallback in de tokens maakt dezelfde keuze: zwart of wit, met minstens 4,5:1 contrast. Je ziet geen verschil. |
| `details-content` | [`nldd-accordion`](/componenten/accordion/), [`nldd-admonition`](/componenten/admonition/), een `<details>` in [`nldd-rich-text`](/componenten/rich-text/) | Openen en sluiten gaan zonder overgang. |
| `fetch-priority` | [`nldd-image`](/componenten/image/) met `fetchpriority` | De browser bepaalt zelf wanneer de afbeelding laadt. |
| `field-sizing` | [`nldd-multi-line-text-field`](/componenten/multi-line-text-field/), [`nldd-message-composer`](/componenten/message-composer/) | Het veld groeit niet mee met de tekst. Het houdt de hoogte van `rows`, en de tekst scrolt erin. |
| `hyphenate-limit-chars` | [`nldd-rich-text`](/componenten/rich-text/) en tekst die afbreekt | De browser breekt woorden af met zijn eigen grenzen. |
| `input-file-webkitdirectory` | [`nldd-file-field`](/componenten/file-field/) | Van een bestand uit een map toont het veld de naam, niet het pad. |
| `overflow-anchor` | [`nldd-message-list`](/componenten/message-list/) | Geen verschil. De lijst houdt zelf haar plek vast als er berichten bijkomen, en zet daarvoor alleen uit wat de browser anders zou doen. |
| `scroll-driven-animations` | Wat scrolt in [`nldd-menu`](/componenten/menu/), [`nldd-popover`](/componenten/popover/), de zijbalk van [`nldd-sidebar-section`](/componenten/sidebar-section/), [`nldd-multi-line-text-field`](/componenten/multi-line-text-field/), [`nldd-rich-text-editor`](/componenten/rich-text-editor/) met `max-rows`, [`nldd-message-list`](/componenten/message-list/) en de tekst en de rij bijlagen van [`nldd-message-composer`](/componenten/message-composer/), en [`nldd-top-navigation-bar`](/componenten/top-navigation-bar/) en [`nldd-status-bar`](/componenten/status-bar/) in Safari | Geen vervaging aan de rand waar meer inhoud wacht, en geen kleur boven de pagina als je voorbij de bovenkant scrolt. |
| `scrollbar-width` | [`nldd-collection`](/componenten/collection/), [`nldd-time-picker`](/componenten/time-picker/), [`nldd-rich-text`](/componenten/rich-text/) | In [`nldd-rich-text`](/componenten/rich-text/) de gewone scrollbalk van de browser, in plaats van een smalle. In [`nldd-collection`](/componenten/collection/) en [`nldd-time-picker`](/componenten/time-picker/) blijft hij verborgen. |
| `starting-style` | [`nldd-tooltip`](/componenten/tooltip/), [`nldd-popover`](/componenten/popover/), [`nldd-activity-indicator`](/componenten/activity-indicator/), [`nldd-just-in-time-education`](/componenten/just-in-time-education/), [`nldd-message-composer`](/componenten/message-composer/) | Het verschijnt zonder in te faden. |
| `text-box` | De toetsen van [`nldd-keyboard-shortcut`](/componenten/keyboard-shortcut/), ook in [`nldd-button`](/componenten/button/) | De letter staat in een kleine toets tot 1px te hoog. |
| `user-select` | Knoppen en andere bediening | Een oudere Safari kent alleen `-webkit-user-select`, en dat staat er steeds naast. |

## Nog niet overal

Nog niet in elke grote browser. Een deel ervan heeft alleen op een telefoon of alleen op een computer betekenis.

| Feature | Waar | Zonder |
| --- | --- | --- |
| `autocapitalize` | [`nldd-one-time-code-field`](/componenten/one-time-code-field/) met `uppercase` | Het toetsenbord van de telefoon schakelt niet vanzelf naar hoofdletters. |
| `box-decoration-break` | Een mention in [`nldd-text`](/componenten/text/), [`nldd-rich-text`](/componenten/rich-text/) en [`nldd-rich-text-editor`](/componenten/rich-text-editor/) | Loopt een mention over meer regels, dan krijgen de regels niet afzonderlijk ronde hoeken en een rand. |
| `cursor` | Wat je kunt aanklikken of slepen | De gewone cursor. Een touchscreen heeft er geen. |
| `customizable-select` | De open lijst van [`nldd-dropdown`](/componenten/dropdown/) en een smalle [`nldd-pagination`](/componenten/pagination/), bij muis en trackpad | De keuzelijst van het apparaat, in de kleuren van het systeem. |
| `execcommand` | Opgemaakte tekst plakken in [`nldd-message-composer`](/componenten/message-composer/) zonder editor | Undo haalt de geplakte tekst niet in één stap terug. |
| `forced-colors` | [`nldd-text`](/componenten/text/), [`nldd-rich-text`](/componenten/rich-text/), [`nldd-swatch-picker`](/componenten/swatch-picker/) en de cellen | `forced-color-adjust` speelt alleen bij geforceerde kleuren, en die kent Safari niet. |
| `grid-lanes` | [`nldd-collection`](/componenten/collection/) en [`nldd-container`](/componenten/container/) met `layout="lanes"` | Een gewoon raster in de collectie en kolommen in de container, in plaats van banen waarin elk item onder het kortste komt. |
| `interpolate-size` | [`nldd-accordion`](/componenten/accordion/), [`nldd-admonition`](/componenten/admonition/), een `<details>` in [`nldd-rich-text`](/componenten/rich-text/) | Openen en sluiten gaan zonder overgang. |
| `overscroll-behavior` | [`nldd-page`](/componenten/page/), [`nldd-message-list`](/componenten/message-list/) | Scrol je voorbij het einde van een pagina in een paneel, dan kan wat eromheen staat meebewegen. |
| `resize` | [`nldd-multi-line-text-field`](/componenten/multi-line-text-field/), [`nldd-code-editor`](/componenten/code-editor/), [`nldd-rich-text-editor`](/componenten/rich-text-editor/) | Geen greep om het veld groter te slepen. Op een telefoon is die er nooit. |
| `selection` | [`nldd-one-time-code-field`](/componenten/one-time-code-field/), [`nldd-rich-text-editor`](/componenten/rich-text-editor/) | Geselecteerde tekst krijgt de kleur van de browser. |
| `text-size-adjust` | De reset van het document, [`nldd-code-viewer`](/componenten/code-viewer/) | Een telefoon kan de tekst zelf vergroten als je hem draait. Op een computer speelt het niet. |
| `text-wrap-pretty` | Tekst in de meeste componenten | De browser breekt de regels af zoals hij gewend is, en de laatste regel kan één los woord hebben. |
| `transition-behavior` | [`nldd-activity-indicator`](/componenten/activity-indicator/), [`nldd-message-composer`](/componenten/message-composer/) | Het vlak erover verschijnt en verdwijnt zonder te faden. |

## Voorkeuren van de gebruiker

De componenten volgen wat iemand in het besturingssysteem of de browser instelt:

- **`prefers-reduced-motion`**: overgangen en animaties staan uit of worden kort.
- **`forced-colors`**: randen, toestanden en de focusring blijven zichtbaar, in de kleuren die de gebruiker koos.
- **`prefers-color-scheme`**: zonder eigen keuze volgt de pagina de lichte of donkere weergave van het systeem. Hoe je die vastlegt, staat bij [Thema's](/handleidingen/themas/).

## Waarmee we testen

- **Automatisch:** de tests van de componenten en de controle met axe over de website draaien in Chromium.
- **Met de hand:** met het toetsenbord, met VoiceOver in Safari, op 200% tekstgrootte en met geforceerde kleuren. Wat we verder doen, staat bij [Toegankelijkheid](/handleidingen/toegankelijkheid/).

Werkt iets niet in een browser die hierboven staat, of mist een schermlezer iets? [Meld het dan in een issue](https://github.com/NederlandseDigitaleDienst/design-system/issues), met de browser, de versie en wat je deed.

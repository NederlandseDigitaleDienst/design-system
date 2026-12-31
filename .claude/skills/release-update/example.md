#### Design system 0.35 t/m 0.37

De laatste van het jaar! 🎆 Met dank aan Anne, die het automatisch upgraden, `nldd compare` en de uitbreiding van `nldd lint` bouwde.

- **`nldd upgrade` brengt je project naar een nieuwe versie.** De opdracht verhoogt de versie, werkt de lockfile bij, past elke zekere fix toe en schrijft op wat er overblijft. Het kan ook automatisch, zie onderaan.
- **`nldd compare` laat zien wat een upgrade in beeld verandert.** Hij fotografeert twee versies van je site en omlijnt elk component dat anders is.
- **`nldd lint` leest meer**: een draaiende pagina met `--url`, markup in strings van Python en JavaScript, en met `--types` ook expressies in JSX.
- **Wat je selecteert heeft een rand en een lichte tint** in plaats van een vol vlak. Een geselecteerde knop concurreert zo niet meer met de primaire knop, en een emoji of afbeelding houdt zijn kleuren. Een checkbox, radio button en switch blijven gevuld.
- **Thema's passen beter en hebben duidelijkere namen.** In `lichtblauw`, `roze` en `mintgroen` heeft een selectie nu ook in light mode de themakleur, en het grijs van de meeste thema's heeft een eigen tint. Alle stylesheets importeer je onder `@nldd/design-system/styles`, en `coolgray` heet `neutral`.
- **`nldd-just-in-time-education` blijft staan tot de app hem sluit**, tenzij je `dismissible` of `light-dismiss` toevoegt. De tekst staat rechtop, de pijl is nieuw en de pagina verspringt niet meer als de tip opent.
- **De open lijst van `nldd-dropdown` heeft de kleuren van het thema** en lijkt op `nldd-menu`. Het blijft een native `<select>`, en op touch houd je de kiezer van het apparaat.
- **Lange nummers in leesbare groepen.** Met `format` toont `nldd-text-field` een IBAN als `NL91 ABNA 0417 1643 00`, en het formulier krijgt hem zonder spaties.
- **Nieuw patroon *Uitleg bij een vraag***, voor een toelichting in een formulier. De andere patronen zijn ongeveer 40% korter.
- **13 nieuwe iconen**: `bicycle`, `brain`, `bus`, `bus-stop`, `car`, `metro`, `person-rolling-in-wheelchair`, `person-walking`, `ship`, `taxi`, `ticket`, `train` en `tram`. Elk thema heeft nu ook app-iconen voor op het beginscherm.
- **12 toegankelijkheidsverbeteringen**. Een schermlezer hoort de actieve optie in een keuzelijst, het `accessible-label` van een badge met een getal, de namen in `nldd-avatar-group` in Vue, en de juiste rol van rijen in een lijst die verhuist. Een `<label>` bedient en benoemt een checkbox en switch, spraakinvoer komt aan in `nldd-combo-box` en `nldd-token-field`, en de spatiebalk kiest een radio button bij het loslaten. Tab blijft in een open popover, focus komt goed terecht als een overlay opent, en een link in de pagina belandt niet meer achter de balken. Elk item van `nldd-collection` is bereikbaar, en de tekst in `nldd-file-field` heeft in elk thema genoeg contrast.
- **35 issues opgelost**: [#440](https://github.com/NederlandseDigitaleDienst/design-system/issues/440), [#441](https://github.com/NederlandseDigitaleDienst/design-system/issues/441), [#489](https://github.com/NederlandseDigitaleDienst/design-system/issues/489), [#525](https://github.com/NederlandseDigitaleDienst/design-system/issues/525), [#549](https://github.com/NederlandseDigitaleDienst/design-system/issues/549), [#550](https://github.com/NederlandseDigitaleDienst/design-system/issues/550), [#555](https://github.com/NederlandseDigitaleDienst/design-system/issues/555), [#556](https://github.com/NederlandseDigitaleDienst/design-system/issues/556), [#558](https://github.com/NederlandseDigitaleDienst/design-system/issues/558), [#560](https://github.com/NederlandseDigitaleDienst/design-system/issues/560), [#567](https://github.com/NederlandseDigitaleDienst/design-system/issues/567), [#568](https://github.com/NederlandseDigitaleDienst/design-system/issues/568), [#571](https://github.com/NederlandseDigitaleDienst/design-system/issues/571), [#572](https://github.com/NederlandseDigitaleDienst/design-system/issues/572), [#573](https://github.com/NederlandseDigitaleDienst/design-system/issues/573), [#575](https://github.com/NederlandseDigitaleDienst/design-system/issues/575), [#577](https://github.com/NederlandseDigitaleDienst/design-system/issues/577), [#578](https://github.com/NederlandseDigitaleDienst/design-system/issues/578), [#580](https://github.com/NederlandseDigitaleDienst/design-system/issues/580), [#582](https://github.com/NederlandseDigitaleDienst/design-system/issues/582), [#584](https://github.com/NederlandseDigitaleDienst/design-system/issues/584), [#585](https://github.com/NederlandseDigitaleDienst/design-system/issues/585), [#586](https://github.com/NederlandseDigitaleDienst/design-system/issues/586), [#587](https://github.com/NederlandseDigitaleDienst/design-system/issues/587), [#596](https://github.com/NederlandseDigitaleDienst/design-system/issues/596), [#597](https://github.com/NederlandseDigitaleDienst/design-system/issues/597), [#599](https://github.com/NederlandseDigitaleDienst/design-system/issues/599), [#601](https://github.com/NederlandseDigitaleDienst/design-system/issues/601), [#602](https://github.com/NederlandseDigitaleDienst/design-system/issues/602), [#603](https://github.com/NederlandseDigitaleDienst/design-system/issues/603), [#604](https://github.com/NederlandseDigitaleDienst/design-system/issues/604), [#606](https://github.com/NederlandseDigitaleDienst/design-system/issues/606), [#607](https://github.com/NederlandseDigitaleDienst/design-system/issues/607), [#614](https://github.com/NederlandseDigitaleDienst/design-system/issues/614) en [#623](https://github.com/NederlandseDigitaleDienst/design-system/issues/623). Dank voor het melden, Robbert, Anne en Ruben!

**Kleine wijzigingen**
- **`nldd-box`**: vult de hoogte van zijn gridcel, net als `nldd-card`.
- **`nldd-button`**: `size="inherit"` voor een knop in een zin, en `shortcut` staat er als toetsen in.
- **`nldd-button`, `nldd-icon-button` en `nldd-split-button`**: `name` en `value`, voor een formulier met meer dan één verzendknop.
- **`nldd-checkbox-field`, `nldd-radio-button-field` en `nldd-switch-field`**: `**vet**` in het label.
- **`nldd-collection`**: `lazy-load` werkt weer, en `max-items` werkt alleen nog met `show-load-more`.
- **`nldd-combo-box` en `nldd-token-field`**: de beste match staat bovenaan, en zoeken negeert accenten.
- **`nldd-date-picker`**: vandaag heeft een dunne, neutrale rand.
- **`nldd-dropdown`**: is in een `nldd-form-field-row` zo breed als zijn langste optie.
- **`nldd-file-field`**: `width`.
- **`nldd-icon-cell`**: verdwijnt niet meer in een te volle rij.
- **`nldd-keyboard-shortcut`**: grotere tekens in de toetsen.
- **`nldd-menu` en `nldd-popover`**: laten in Safari geen lege scrollruimte meer achter als ze dicht zijn.
- **`nldd-message`**: de naam kan een link of knop zijn, en de volgorde in `actions` bepaalt welke knoppen in beeld blijven.
- **`nldd-message-composer`**: `send-key` kiest of Enter of Cmd/Ctrl+Enter verstuurt.
- **`nldd-modal-dialog`, `nldd-inline-dialog` en `nldd-banner`**: de knoppen blijven in beeld, ook met meer inhoud ervoor.
- **`nldd-navigation-split-view`**: de events `open` en `close`, voor als een pane als sheet verschijnt.
- **`nldd-pagination`**: de huidige pagina heeft de kleur van de huidige tab.
- **`nldd-rich-text-editor`**: Cmd/Ctrl+Shift+Enter vinkt een taak af.
- **`nldd-step-cell`**: `decorative` en `accessible-label` bepalen wat een schermlezer hoort.
- **`nldd-tab-bar-item`**: een `badge`-slot voor een aantal of een stip.
- **`nldd-toolbar`**: een item uit het overflowmenu komt terug zodra het weer past.
- **`nldd-tooltip`**: de shortcut staat tussen haakjes achter de tekst.
- **`nldd-top-title-bar`**: een klik op de titel scrolt naar boven, en `back-in-pane` houdt de terugknop in beeld.

**Automatisch upgraden? Meld je aan bij de vloot.** Je krijgt dan na een release vanzelf een pull request met de nieuwe versie, de zekere fixes en een lijst van wat er nog te doen is. Een agent kan die lijst eerst voor je afwerken. [Meld je openbare repository aan](https://github.com/NederlandseDigitaleDienst/design-system-fleet#aanmelden), of zet de action in [je eigen workflow](https://design.digitaledienst.overheid.nl/handleidingen/upgraden/) als hij besloten is.

Liever met de hand? Dit doet dezelfde upgrade in je project:
`npx @nldd/design-system@0.37.0 upgrade`

[Volledige changelog](https://github.com/NederlandseDigitaleDienst/design-system/blob/main/CHANGELOG.md)

<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier

Een formulier verzamelt de gegevens die nodig zijn om een taak uit te voeren of een aanvraag te versturen. Vraag alleen wat nodig is, leg onduidelijke vragen uit en vertel wat er na het verzenden gebeurt. Zet de vragen in de volgorde van het gedachteproces en niet van de database, zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren). Er zijn vijf patronen voor een formulier. Welk je kiest, hangt af van hoe je de vragen ordent: hoeveel het er zijn, hoe ze samenhangen en of ze afhangen van een eerder antwoord.

## Welke vorm

Verdeel de vragen naar hoe ze samenhangen. Een paar vragen passen op één pagina, en veel vragen over hetzelfde onderwerp ook, in secties. Veel vragen over verschillende onderwerpen verdeel je over stappen. Een vraag die afhangt van een eerder antwoord, kan op dezelfde pagina verschijnen. Hangt er een hele reeks vragen van af, dan past een volgende pagina vaak beter. De vorm volgt daaruit:

| Het formulier heeft | Patroon |
|---|---|
| Eén pagina, zonder secties | [Formulier op één pagina](form-one-page.md) |
| Eén pagina, met secties | [Formulier met secties](form-with-sections.md) |
| 2 tot en met 7 stappen | [Formulier met step-bar](form-with-step-bar.md) |
| Meer dan 7 stappen | [Formulier met step-list](form-with-step-list.md) |
| Subpagina's, hoeveel stappen ook | [Formulier met subpagina's](form-with-subpages.md) |

De aantallen komen uit de componenten: tot en met 7 stappen passen in een step-bar, daarboven krijgt het formulier een zijbalk. Een stap is een pagina van het formulier. De [samenvatting](form-summary.md) telt mee als stap, de [bevestiging](form-confirmation.md) na het versturen niet. Zes pagina's met vragen en een samenvatting passen dus nog in een step-bar, zeven niet. Heeft één pagina subpagina's, dan krijgt het hele formulier de zijbalk, ook als het minder dan zeven stappen heeft: een step-bar heeft geen plek voor een tweede niveau.

**Of een formulier in een sheet komt, kies je zelf.** Op één pagina, met secties of met een step-bar past het goed, zie [bewerken in een sheet](edit-in-a-sheet.md). Met een zijbalk kan het ook, maar de zijbalk vraagt ruimte die een sheet niet altijd heeft.

## Compositie

Elke vorm is opgebouwd uit dezelfde delen:

```
nldd-form                              name, method, label-alignment
  ├─ nldd-form-field                   label, optional, supporting-label, help-text
  │    ├─ het invoerveld               nldd-text-field, nldd-dropdown, …
  │    └─ nldd-validation-list         de eisen aan de waarde
  └─ nldd-form-actions
       └─ nldd-button-group            de primaire actie, type="submit"
```

## Waarom zo

**Het veld regelt de koppelingen, jij zet alleen de onderdelen erin.** Een [`nldd-form-field`](../../nldd-design/reference.md#nldd-form-field) vindt het invoerveld tussen zijn kinderen en koppelt het label, de eisen en de hulptekst eraan. Geen `for` en geen `id`: zet je die zelf, dan ga je ertegen in.

**Korte velden die samen één vraag zijn, staan in een rij.** Zoals postcode en huisnummer: een [`nldd-form-field-row`](../../nldd-design/reference.md#nldd-form-field-row) met een [`nldd-form-field`](../../nldd-design/reference.md#nldd-form-field) per vak, elk met zijn eigen label erboven. De meldingen en de hulptekst staan onder de hele rij, zodat een smal vak geen lange melding hoeft te dragen.

**Elk formulier begint met wat iemand nodig heeft, en met wat je al weet.** Bovenaan de eerste pagina, boven de eerste vraag, ook in een formulier met stappen. Hoe, staat bij [start](form-start.md).

**Leg een moeilijk begrip uit in de hulptekst, niet in het label.** Bij één begrip in een popover, bij meer begrippen in een sheet, zie [uitleg bij een vraag](form-explanation.md).

**Een adres vraag je met de postcode en het huisnummer.** Zoek de straat en de plaats erbij op, en laat zien wat je vond. Hoe, en wat er gebeurt als de opzoeking niets vindt, staat bij [adres](form-address.md).

**Zet `label-alignment` op het formulier, niet per veld.** Het [`nldd-form`](../../nldd-design/reference.md#nldd-form) geeft die door aan elk veld en aan de acties, zodat de knoppen onder de velden uitkomen en niet onder de labels. Daarom staan de acties in een [`nldd-form-actions`](../../nldd-design/reference.md#nldd-form-actions) en niet los onder het formulier.

**Eén primaire actie, zonder "Annuleer" ernaast.** Een uitweg pal naast de knop die verstuurt kan bij een misklik alles kosten wat er is ingevuld. Heeft het formulier een uitweg nodig, zet die dan op afstand, bijvoorbeeld in de titelbalk. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

**Zeg onder de knop dat het formulier bewaart wat iemand invult.** Een korte `nldd-text` met `size="sm"` en `color="secondary"` in de [`nldd-form-actions`](../../nldd-design/reference.md#nldd-form-actions), onder de button group: "We bewaren wat je invult. Log je opnieuw in, dan ga je verder waar je was." Daar lees je het op het moment dat je een stap afrondt en je afvraagt of je kunt stoppen. Bovenaan zou het ruimte kosten die de vragen nodig hebben. Een knop om het formulier af te sluiten is dan niet nodig, want wie weggaat, raakt niets kwijt. Schrijf het alleen als je dienst het echt doet.

**Verwijderen staat onderaan in de zijbalk, zonder eigen vlak.** Een formulier met een zijbalk zet onder de stappen eerst de vraag en de gevolgen, in kleine secondary tekst: "Wil je stoppen met deze aanvraag? Dan verwijderen we alles wat je hebt ingevuld. Dat kun je niet terugdraaien." Daaronder staat de knop "Aanvraag verwijderen", met `size="sm"` en `appearance="neutral-base"`. Zo leest iemand wat er gebeurt voordat die klikt. Geen vlak eromheen, en zeker geen rood zoals bij een [onomkeerbare actie](irreversible-action.md): het staat er bij elke stap, en een vlak trekt dan elke keer de aandacht weg van de vragen.

Dat het onder een lange lijst uit beeld zakt, is geen bezwaar, want het is een handeling die zelden nodig is. Een klik opent de bevestiging uit [onomkeerbare actie](irreversible-action.md). Een formulier zonder zijbalk heeft deze knop nog niet. Die komt als er een dienst is die hem nodig heeft.

**De knop naar de volgende stap noemt die stap.** "Verder naar het dak", met `end-icon="chevron-right"`, en niet "Volgende" of "Volgende stap": zo weet iemand voor het klikken waar die heen gaat, en de chevron zegt dat het formulier doorloopt. De knop op de laatste stap zegt wat hij doet, zoals "Verstuur aanvraag", zonder chevron.

**Een antwoord staat op zichzelf.** Schrijf een keuze als een antwoord dat je zonder de vraag begrijpt: bij "Is het dak eerder geïsoleerd?" zijn de keuzes "Ja, het dak is eerder geïsoleerd" en "Nee, het dak is nog niet geïsoleerd", en niet een kaal "Ja" en "Nee". Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#copywriting).

**Zet de actie in een button group, ook als het er één is.** De [`nldd-button-group`](../../nldd-design/reference.md#nldd-button-group) kijkt naar de eigen breedte: een rij, en bij 480px of smaller gestapeld over de volle breedte. Dat scheelt je een `width="full"` die je in een breder formulier weer niet wilt, en komt er later een tweede knop bij, dan hoeft er niets te veranderen.

**De knop hoort in het formulier.** Binnen `nldd-form` verstuurt `type="submit"` het formulier zelf, met de validatie en de foutafhandeling die daarbij horen. Moet de knop er toch buiten staan, bijvoorbeeld in een sticky footer, geef het [`nldd-form`](../../nldd-design/reference.md#nldd-form) dan een `id` en de knop een `form` die daarnaar wijst. Zonder een van die twee is het een knop zonder formulier, en die doet niets.

**Markeer wat optioneel is, niet wat verplicht is.** `optional` op het veld toont zelf het label "Optioneel". Waarom dat zo is, staat in de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

**De eisen staan in een validation list.** Een [`nldd-validation-list`](../../nldd-design/reference.md#nldd-validation-list) toont een eis pas als de waarde er niet aan voldoet, en koppelt de fout aan het veld. Schrijf een item als eis en niet als opdracht, zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#copywriting): dezelfde regel staat er vooraf als wat het veld wil en achteraf als wat er nog niet klopt, dus hij moet op allebei die momenten kloppen. Tekst die niemand tegenhoudt, zoals "We sturen een bevestigingsmail naar dit adres", is geen eis maar een `help-text` op het veld. Een optioneel veld is niet `required`, en een lege waarde komt door elke eis heen. Een formaateis mag er dus wel onder: een telefoonnummer dat je mag weglaten, moet nog steeds een telefoonnummer zijn als je het invult.

**Importeer de globale stylesheet.** [`nldd-form`](../../nldd-design/reference.md#nldd-form) staat in de light DOM, dus zijn opmaak, ook de afstand tussen de secties, zit in `@nldd/design-system/styles` en niet in een shadow root. Laat je die stylesheet weg, dan lijkt het formulier kapot.

## Toegankelijkheid

Wat het formulier zelf regelt: de koppeling van label en veld, de groepsnaam van een rij met een `label`, van een veld met `group` en van elke form section, de fout die aan het veld gekoppeld wordt, en de focus die bij het versturen naar het eerste veld gaat dat niet klopt.

Wat jij nog moet doen: `autocomplete` per veld, want de browser kan niet raden wat een veld betekent, en een `type` die bij de invoer past, zoals `email` of `tel`.

## Regels

`nldd lint` controleert dit:

- `button-submit-needs-form`: Put this button in the form, or give the nldd-form an `id` and point `form` at it. As it stands it submits nothing.
- `combo-box-needs-name`: nldd-combo-box needs `accessible-label` or a labeled nldd-form-field around it, or it has no accessible name.
- `editor-needs-name`: An editor needs `accessible-label`, `input-id`, a labeled nldd-form-field or a named nldd-message-composer around it, or it has no accessible name (WCAG SC 4.1.2).
- `form-field-needs-input`: nldd-form-field holds no form input, so the label cannot name anything or move focus into it.
- `form-field-no-optional-and-required`: Drop `required`, or `optional`: the field cannot be both.
- `multi-line-text-field-needs-name`: nldd-multi-line-text-field needs `accessible-label`, `input-id` or a labeled nldd-form-field around it, or it has no accessible name.
- `number-field-needs-name`: nldd-number-field needs `accessible-label` or a labeled nldd-form-field around it, or a screen reader cannot announce its purpose.
- `radio-button-group-needs-name`: nldd-radio-button-group needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.
- `switch-needs-name`: nldd-switch needs `accessible-label`, a `<label>` or a labeled nldd-form-field around it, or use nldd-switch-field. Without one it has no accessible name.

Hints: zo is het bedoeld. Die laten niets falen.

- `action-exit-goes-away-from-primary`: Move this away from the primary action, for example to the title bar, so a misclick does not cost what was entered.
- `form-action-goes-in-form-actions`: Put the actions in nldd-form-actions, which lines them up with the fields instead of the labels.
- `form-actions-needs-button-group`: Put the action in an nldd-button-group, also when there is only one.
- `form-field-no-manual-for-id`: Drop `for`: nldd-form-field finds the input among its children and connects the list itself.
- `form-field-no-marker-in-label`: Set `optional` on the fields that may stay empty, which shows the badge, and write no marker in the label.
- `form-field-no-own-label-alignment`: Set `label-alignment` on nldd-form, which passes it to every field and to the actions, so the buttons line up with the fields.
- `form-title-goes-in-form-section`: Put the title in the header slot of an nldd-form-section around the fields it is about: the section puts the distances of a form around it.
- `text-field-needs-type`: Set the `type` that fits, `email` or `tel`, which brings the right keyboard and validation.

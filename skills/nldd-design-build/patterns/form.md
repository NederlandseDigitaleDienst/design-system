<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier

Een formulier verzamelt de gegevens die nodig zijn om een taak uit te voeren of een aanvraag te versturen. Vraag alleen wat nodig is, in een volgorde die voor de invuller logisch is. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

Deze pagina helpt je een vorm kiezen en geeft de regels die voor elk formulier gelden.

## Welke vorm

Kijk hoeveel vragen er zijn en hoe ze samenhangen:

| Het formulier heeft | Patroon |
|---|---|
| Een paar vragen over één ding | [Formulier op één pagina](form-one-page.md) |
| Meer vragen over hetzelfde onderwerp | [Formulier met secties](form-with-sections.md) |
| Verschillende onderwerpen, in 2 tot en met 7 stappen | [Formulier met step-bar](form-with-step-bar.md) |
| Verschillende onderwerpen, in meer dan 7 stappen | [Formulier met step-list](form-with-step-list.md) |
| Stappen die zelf uit pagina's bestaan | [Formulier met subpagina's](form-with-subpages.md) |

**Zo tel je de stappen.** Elke pagina van het formulier is een stap, ook de [samenvatting](form-summary.md). De [bevestiging](form-confirmation.md) na het versturen telt niet mee. Zes pagina's met vragen en een samenvatting zijn dus 7 stappen.

**Hangt een vraag af van een eerder antwoord?** Eén vraag kan op dezelfde pagina verschijnen. Een hele reeks vragen past beter op een volgende pagina.

**Een formulier kan ook in een sheet.** Dat past goed bij één pagina, secties of een step-bar, zie [bewerken in een sheet](edit-in-a-sheet.md). Een zijbalk vraagt meer ruimte dan een sheet vaak heeft.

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

Voor een aantal vaste onderdelen is er een eigen patroon:

- [Start](form-start.md): wat iemand nodig heeft en wat je al weet, boven de eerste vraag
- [Uitleg bij een vraag](form-explanation.md): een moeilijk begrip of voorwaarden
- [Adres](form-address.md): een adres opzoeken met de postcode en het huisnummer
- [Samenvatting](form-summary.md): alles controleren voor het versturen
- [Bevestiging](form-confirmation.md): wat er na het versturen gebeurt

## De vragen

**Schrijf een antwoord dat je zonder de vraag begrijpt.** Bij "Is het dak eerder geïsoleerd?" zijn de keuzes "Ja, het dak is eerder geïsoleerd" en "Nee, het dak is nog niet geïsoleerd". Je kiest dan minder snel verkeerd, en het antwoord is ook in de samenvatting duidelijk. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#copywriting).

**Markeer wat optioneel is, niet wat verplicht is.** Zet `optional` op het veld. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

**Schrijf een eis als eis, niet als opdracht.** Bijvoorbeeld "Een KvK-nummer moet 8 cijfers bevatten". Die zin klopt vooraf als uitleg en achteraf als foutmelding. Zet eisen in een [`nldd-validation-list`](../../nldd-design/reference.md#nldd-validation-list). Tekst die niemand tegenhoudt, zoals "We sturen een bevestigingsmail naar dit adres", is een `help-text`.

**Zet korte velden die samen één vraag zijn in een rij.** Bijvoorbeeld de postcode en het huisnummer, in een [`nldd-form-field-row`](../../nldd-design/reference.md#nldd-form-field-row).

## De knoppen

**Geef het formulier één primaire actie.** Zet er geen "Annuleer" naast: een misklik kan dan alles kosten wat iemand heeft ingevuld. Is er een uitweg nodig, zet die dan op afstand, bijvoorbeeld in de titelbalk.

**Zeg in de knop wat er gebeurt.** Op de laatste pagina is dat bijvoorbeeld "Verstuur aanvraag". Een knop naar de volgende stap noemt die stap, zoals "Verder naar het dak", met een chevron. "Volgende" zegt niet waar je heen gaat.

**Zeg onder de knop dat je bewaart wat iemand invult.** "We bewaren wat je invult. Log je opnieuw in, dan ga je verder waar je was." Iemand leest dat op het moment dat die zich afvraagt of stoppen kan. Een aparte knop om het formulier te sluiten is dan niet nodig. Schrijf dit alleen als je dienst het echt doet.

## Formulieren met stappen

Dit geldt voor de step-bar, de step-list en subpagina's:

**Maak van elke stap een eigen formulier.** De knop controleert en verstuurt alleen de vragen van deze stap. Iemand hoort dan meteen wat er niet klopt, en niet pas bij de samenvatting.

**Laat iemand terug naar elke stap die af is.** Die stappen zijn een link. Een stap die nog komt niet, want daar kom je als de stappen ervoor kloppen. Wat iemand al had ingevuld, blijft bewaard.

**Geef elke stap een eigen adres.** Verversen en de terugknop van de browser doen dan wat iemand verwacht.

**Noem de stap in de kop.** De kop van de pagina is "Het dak", niet de naam van het hele formulier. Met een schermlezer kom je dan direct bij de vragen van deze stap.

**Zet "Aanvraag verwijderen" onderaan in de zijbalk.** Schrijf erboven wat er gebeurt: "Wil je stoppen met deze aanvraag? Dan verwijderen we alles wat je hebt ingevuld. Dat kun je niet terugdraaien." Houd het klein en zonder rood vlak, want het staat bij elke stap en leidt anders steeds af van de vragen. Een klik opent de bevestiging uit [onomkeerbare actie](irreversible-action.md).

## Gedrag dat je zelf schrijft

- **De stylesheet:** importeer `@nldd/design-system/styles`. De opmaak van [`nldd-form`](../../nldd-design/reference.md#nldd-form) staat daarin. Zonder die stylesheet lijkt het formulier kapot.
- **Een knop buiten het formulier:** geef het formulier een `id` en de knop een `form` dat daarnaar wijst, bijvoorbeeld bij een knop in een sticky footer. Anders verstuurt de knop niets.

## Toegankelijkheid

Zorg zelf voor:

- `autocomplete` op elk veld dat de browser kan invullen, zoals een naam of een e-mailadres
- een `type` dat bij de invoer past, zoals `email` of `tel`

Bij een formulier met stappen komt daarbij:

- de stap in de `<title>` van het document, voor de naam van het formulier: "Het dak, Aanvraag dakisolatie"
- focus op de kop van de stap, als de volgende stap verschijnt zonder dat de pagina herlaadt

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

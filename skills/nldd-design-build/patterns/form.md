<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: formulier

Een formulier verzamelt de gegevens die nodig zijn om een taak uit te voeren of een aanvraag te versturen. Gebruik het als iemand informatie moet invullen of keuzes moet doorgeven. Vraag alleen wat nodig is, leg onduidelijke vragen uit en vertel wat er na het verzenden gebeurt.

## Compositie

```
nldd-form                              name, method, label-alignment
  ├─ nldd-form-section                 een deel van het formulier
  │    ├─ nldd-title                   slot="header", heading-level
  │    └─ nldd-form-field              label, optional
  │         ├─ het invoerveld          nldd-text-field, nldd-dropdown, …
  │         ├─ nldd-validation-list    de eisen aan de waarde
  │         └─ help-text               uitleg die niets tegenhoudt
  └─ nldd-form-actions
       └─ nldd-button-group            de primaire actie, type="submit"
```

```html
<nldd-form
  name="aanvraag"
  method="post"
>
  <nldd-form-field label="Je vraag">
    <nldd-multi-line-text-field
      name="vraag"
      required
    ></nldd-multi-line-text-field>
    <nldd-validation-list>
      <nldd-validation-item required>Je vraag is nodig om te kunnen versturen.</nldd-validation-item>
    </nldd-validation-list>
  </nldd-form-field>

  <nldd-form-section>
    <nldd-title
      slot="header"
      text="Je contactgegevens"
      supporting-text="We gebruiken je gegevens alleen om je vraag te beantwoorden."
      heading-level="2"
      size="display-4"
    ></nldd-title>

    <nldd-form-field
      label="Naam"
      optional
    >
      <nldd-text-field
        name="naam"
        autocomplete="name"
      ></nldd-text-field>
    </nldd-form-field>

    <nldd-form-field label="E-mailadres">
      <nldd-text-field
        name="email"
        type="email"
        autocomplete="email"
        required
      ></nldd-text-field>
      <nldd-validation-list>
        <nldd-validation-item required>Een e-mailadres is nodig om te kunnen antwoorden.</nldd-validation-item>
        <nldd-validation-item match="@">Een e-mailadres bevat een apenstaartje.</nldd-validation-item>
      </nldd-validation-list>
    </nldd-form-field>

  </nldd-form-section>

  <nldd-form-actions>
    <nldd-button-group>
      <nldd-button
        appearance="primary"
        type="submit"
        text="Verstuur aanvraag"
      ></nldd-button>
    </nldd-button-group>
  </nldd-form-actions>
</nldd-form>
```

De volgorde volgt het gedachteproces en niet de database, zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

## Waarom zo

**Het veld regelt de koppelingen, jij zet alleen de onderdelen erin.** Een [`nldd-form-field`](../../nldd-design/reference.md#nldd-form-field) vindt het invoerveld tussen zijn kinderen en koppelt het label, de eisen en de hulptekst eraan. Geen `for` en geen `id`: zet je die zelf, dan ga je ertegen in.

**Een form section is een deel van het formulier, onder een kop.** Een [`nldd-form-section`](../../nldd-design/reference.md#nldd-form-section) zet de velden in het ritme van een formulier en houdt afstand tot wat ervoor en erna komt. De kop is een [`nldd-title`](../../nldd-design/reference.md#nldd-title) in het slot `header`, met het `heading-level` dat bij de pagina past: zo staat hij in de kopstructuur en springt een schermlezer ernaartoe. Eén vraag met meer dan één invoerveld, zoals een postcode en een huisnummer, is geen sectie maar een [`nldd-form-field`](../../nldd-design/reference.md#nldd-form-field) met `group`; zet de hulptekst van zo'n veld in de slot `help-text`, want het attribuut leest niet elke schermlezer voor.

**Zet `label-alignment` op het formulier, niet per veld.** Het [`nldd-form`](../../nldd-design/reference.md#nldd-form) geeft die door aan elk veld en aan de acties, zodat de knoppen onder de velden uitkomen en niet onder de labels. Daarom staan de acties in een [`nldd-form-actions`](../../nldd-design/reference.md#nldd-form-actions) en niet los onder het formulier.

**Eén primaire actie, zonder "Annuleer" ernaast.** Een uitweg pal naast de knop die verstuurt kost bij een misklik alles wat er is ingevuld. Heeft het formulier een uitweg nodig, zet die dan op afstand, bijvoorbeeld in de titelbalk. Zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

**Zet de actie in een button group, ook als het er één is.** De [`nldd-button-group`](../../nldd-design/reference.md#nldd-button-group) kijkt naar de eigen breedte: een rij, en bij 480px of smaller gestapeld over de volle breedte. Dat scheelt je een `width="full"` die je in een breder formulier weer niet wilt, en komt er later een tweede knop bij, dan hoeft er niets te veranderen.

**De knop hoort in het formulier.** Binnen `nldd-form` verstuurt `type="submit"` het formulier zelf, met de validatie en de foutafhandeling die daarbij horen. Moet de knop er toch buiten staan, bijvoorbeeld in een sticky footer, geef het [`nldd-form`](../../nldd-design/reference.md#nldd-form) dan een `id` en de knop een `form` die daarnaar wijst. Zonder een van die twee is het een knop zonder formulier, en die doet niets.

**Markeer wat optioneel is, niet wat verplicht is.** `optional` op het veld toont zelf het label "Optioneel". Waarom dat zo is, staat in de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#invoer-en-formulieren).

**De eisen staan in een validation list.** Een [`nldd-validation-list`](../../nldd-design/reference.md#nldd-validation-list) toont een eis pas als de waarde er niet aan voldoet, en koppelt de fout aan het veld. Schrijf een item als eis en niet als opdracht, zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md#copywriting): dezelfde regel staat er vooraf als wat het veld wil en achteraf als wat er nog niet klopt, dus hij moet op allebei die momenten kloppen. Tekst die niemand tegenhoudt, zoals "We sturen een bevestigingsmail naar dit adres", is geen eis maar een `help-text` op het veld. Een optioneel veld is niet `required`, en een lege waarde komt door elke eis heen. Een formaateis mag er dus wel onder: een telefoonnummer dat je mag weglaten, moet nog steeds een telefoonnummer zijn als je het invult.

**Importeer de globale stylesheet.** [`nldd-form`](../../nldd-design/reference.md#nldd-form) staat in de light DOM, dus zijn opmaak, ook de afstand tussen de secties, zit in `@nldd/design-system/styles` en niet in een shadow root. Laat je die stylesheet weg, dan lijkt het formulier kapot.

## Toegankelijkheid

Wat je gratis krijgt: de koppeling van label en veld, de groepsnaam van elke form section, de fout die aan het veld gekoppeld wordt, en de focus die bij het versturen naar het eerste veld gaat dat niet klopt.

Wat jij nog moet doen: `autocomplete` per veld, want de browser kan niet raden wat een veld betekent, en een `type` die bij de invoer past, zoals `email` of `tel`.

## Gezien in

Een form field met een invoerveld erin is een van de meest voorkomende composities op dit designsysteem. De form section juist niet, terwijl apps de groepering wel met de hand nabouwen: daarom staat die hier in de compositie.

## Regels

`nldd lint` controleert dit:

- `button-submit-needs-form`: Put this button in the form, or give the nldd-form an `id` and point `form` at it. As it stands it submits nothing.
- `combo-box-needs-name`: nldd-combo-box needs `accessible-label` or a labeled nldd-form-field around it, or it has no accessible name.
- `editor-needs-name`: An editor needs `accessible-label`, `input-id` or a labeled nldd-form-field around it, or it has no accessible name (WCAG SC 4.1.2).
- `form-field-needs-input`: nldd-form-field holds no form input, so the label cannot name anything or move focus into it.
- `form-field-no-optional-and-required`: Drop `required`, or `optional`: the field cannot be both.
- `multi-line-text-field-needs-name`: nldd-multi-line-text-field needs `accessible-label`, `input-id` or a labeled nldd-form-field around it, or it has no accessible name.
- `number-field-needs-name`: nldd-number-field needs `accessible-label` or a labeled nldd-form-field around it, or a screen reader cannot announce its purpose.
- `radio-button-group-needs-name`: nldd-radio-button-group needs `accessible-label`, `accessible-labeled-by` or a labeled nldd-form-field around it, or it has no accessible name.
- `switch-needs-name`: nldd-switch needs `accessible-label` or a labeled nldd-form-field around it, or use nldd-switch-field. Without one it has no accessible name.

Hints: zo is het bedoeld. Die laten niets falen.

- `action-exit-goes-away-from-primary`: Move this away from the primary action, for example to the title bar, so a misclick does not cost what was entered.
- `form-action-goes-in-form-actions`: Put the actions in nldd-form-actions, which lines them up with the fields instead of the labels.
- `form-actions-needs-button-group`: Put the action in an nldd-button-group, also when there is only one.
- `form-field-no-manual-for-id`: Drop `for`: nldd-form-field finds the input among its children and connects the list itself.
- `form-field-no-marker-in-label`: Set `optional` on the fields that may stay empty, which shows the badge, and write no marker in the label.
- `form-field-no-own-label-alignment`: Set `label-alignment` on nldd-form, which passes it to every field and to the actions, so the buttons line up with the fields.
- `form-title-goes-in-form-section`: Put the title in the header slot of an nldd-form-section around the fields it is about: the section puts the distances of a form around it.
- `text-field-needs-type`: Set the `type` that fits, `email` or `tel`, which brings the right keyboard and validation.

<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/form-confirmation/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: bevestiging

Na het versturen zegt een eigen pagina dat het gelukt is. Elk [formulier](form.md) heeft er een, ook een vraag op één pagina. De bevestiging komt na het formulier en telt niet mee als stap.

Kies uit twee vormen:

- **Eenvoudig:** zegt alleen dat het gelukt is.
- **Uitgebreid:** vertelt ook wat er nu gebeurt. Gebruik die als iemand nog ergens op wacht, zoals een beoordeling of een besluit.

## Compositie

Eenvoudig:

```
nldd-shell
  └─ nldd-page
       └─ nldd-simple-section
            └─ nldd-inline-dialog      variant="success", heading-level="1", wat er gelukt is,
                 │                     met het nummer en het adres als supporting-text
                 └─ nldd-button         slot="actions", href, appearance="secondary": waar je verder gaat
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-inline-dialog
        variant="success"
        text="We hebben je aanvraag ontvangen"
        supporting-text="Je aanvraagnummer is A-1042. We sturen een bevestiging naar naam@voorbeeld.nl."
        heading-level="1"
      >
        <nldd-button
          slot="actions"
          appearance="secondary"
          href="#aanvragen"
          text="Naar mijn aanvragen"
        ></nldd-button>
      </nldd-inline-dialog>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

Uitgebreid:

```
nldd-shell
  └─ nldd-page
       └─ nldd-simple-section
            ├─ nldd-icon               icon="success", color="success", size="48"
            ├─ nldd-title              heading-level="1", wat er gelukt is
            ├─ nldd-text               het nummer en het adres
            ├─ nldd-title              "Wat er nu gebeurt", heading-level="2"
            ├─ nldd-list               dividers="never"
            │    └─ nldd-list-item     per moment
            │         ├─ nldd-step-cell     het versturen af, wat er nu gebeurt current, de rest nog te doen
            │         └─ nldd-text-cell     wat er gebeurt, en wie het doet
            └─ nldd-button-group
                 └─ nldd-button        href, appearance="secondary": waar je verder gaat
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-icon
        icon="success"
        color="success"
        size="48"
      ></nldd-icon>
      <nldd-spacer size="8"></nldd-spacer>
      <nldd-title
        text="We hebben je aanvraag ontvangen"
        heading-level="1"
        size="display-3"
      ></nldd-title>
      <nldd-spacer size="8"></nldd-spacer>
      <nldd-text
        text="Je aanvraagnummer is A-1042. We sturen een bevestiging naar naam@voorbeeld.nl."
      ></nldd-text>

      <nldd-spacer size="32"></nldd-spacer>
      <nldd-title
        text="Wat er nu gebeurt"
        heading-level="2"
        size="display-5"
      ></nldd-title>
      <nldd-spacer size="12"></nldd-spacer>
      <nldd-list
        dividers="never"
        accessible-label="Wat er nu gebeurt"
      >
        <nldd-list-item>
          <nldd-step-cell
            status="past"
            size="md"
            position="first"
            icon="check-mark"
          ></nldd-step-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-text-cell text="Aanvraag ontvangen"></nldd-text-cell>
        </nldd-list-item>
        <nldd-list-item>
          <nldd-step-cell
            status="current"
            size="md"
            text="2"
          ></nldd-step-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-text-cell
            text="Beoordeling"
            supporting-text="Team Uitvoering bekijkt of je aanvraag compleet is."
          ></nldd-text-cell>
        </nldd-list-item>
        <nldd-list-item>
          <nldd-step-cell
            status="future"
            size="md"
            position="last"
            text="3"
          ></nldd-step-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-text-cell
            text="Besluit"
            supporting-text="Je krijgt het besluit per e-mail."
          ></nldd-text-cell>
        </nldd-list-item>
      </nldd-list>

      <nldd-spacer size="32"></nldd-spacer>
      <nldd-button-group>
        <nldd-button
          appearance="secondary"
          href="#aanvragen"
          text="Naar mijn aanvragen"
        ></nldd-button>
      </nldd-button-group>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

## Waarom zo

**Zeg in de kop wat er gebeurd is.** Schrijf "We hebben je aanvraag ontvangen" en niet "Gelukt!" of "Bedankt". Wie de pagina later terugvindt, weet dan meteen waar die over gaat.

**Zet het nummer en het e-mailadres direct onder de kop.** Met het nummer kan iemand bellen of mailen over de aanvraag. Aan het adres ziet iemand waar de bevestiging heen gaat, en valt een typfout meteen op.

**Vertel wat er nu gebeurt en wie het doet.** Daar gaan de meeste vragen na het versturen over. Zet de momenten onder elkaar, met het versturen als eerste stap die af is. Noem alleen een termijn die je kunt waarmaken.

**Geef één weg verder.** Meestal is dat het overzicht van iemands aanvragen, zoals "Naar mijn aanvragen".

**Laat de balk, de terugknop en de step-bar weg.** Het formulier is af. Teruggaan zou alleen leiden tot opnieuw versturen, of tot een leeg formulier.

## Gedrag dat je zelf schrijft

**Voorkom dat een aanvraag twee keer wordt verstuurd.** Geef de bevestiging een eigen adres en laat de server daar na het versturen naar doorsturen. Verversen verstuurt het formulier dan niet opnieuw.

## Toegankelijkheid

Zorg zelf voor:

- de uitkomst in de `<title>` van het document: "Aanvraag ontvangen, Aanvraag dakisolatie"
- focus op de kop, als de bevestiging verschijnt zonder dat de pagina herlaadt. Een schermlezer leest dan meteen dat het gelukt is

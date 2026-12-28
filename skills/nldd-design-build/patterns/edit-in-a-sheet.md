<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/edit-in-a-sheet/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: bewerken in een sheet

In een sheet past iemand iets aan zonder de pagina te verlaten. Gebruik hem voor een korte bewerking, waarbij je wilt blijven zien waar je was. Zijn er veel velden of is er veel uitleg nodig, kies dan een eigen pagina. Hoe je de velden en de knop opbouwt, staat bij [formulier](form.md).

## Compositie

```
nldd-shell
  └─ nldd-page               de lijst of het detail waar de sheet vandaan komt

nldd-sheet                     open, placement, width; in de document-root
  └─ nldd-page               sticky-header, zodat de balk in beeld blijft
       ├─ nldd-top-title-bar   slot="header", met text, dismiss-text en collapse-anchor
       └─ nldd-simple-section
            ├─ nldd-title      slot="header", het id waar de balk naar wijst
            └─ nldd-form
                 ├─ nldd-form-field    per veld, met de waarde die er al staat
                 └─ nldd-form-actions
                      └─ nldd-button-group  de actie, onder het laatste veld
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title
        slot="header"
        size="display-2"
        text="Aanvragen"
        heading-level="1"
      ></nldd-title>
      <nldd-list
        appearance="box-base"
        accessible-label="Aanvragen"
      >
        <nldd-list-item button>
          <nldd-text-cell
            text="Aanvraag A-1042"
            supporting-text="Dakisolatie, in behandeling"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
        <nldd-list-item button>
          <nldd-text-cell
            text="Aanvraag A-1043"
            supporting-text="Warmtepomp, afgerond"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>

<nldd-sheet
  placement="right"
  width="480px"
>
  <nldd-page sticky-header>
    <nldd-top-title-bar
      slot="header"
      text="Aanvraag A-1042 bewerken"
      dismiss-text="Annuleer"
      collapse-anchor="aanvraag-titel"
    ></nldd-top-title-bar>

    <nldd-simple-section>
      <nldd-title
        id="aanvraag-titel"
        slot="header"
        size="display-2"
        text="Aanvraag A-1042 bewerken"
        heading-level="1"
      ></nldd-title>
      <nldd-form name="aanvraag">
        <nldd-form-field label="Titel">
          <nldd-text-field
            name="titel"
            value="Dakisolatie"
          ></nldd-text-field>
        </nldd-form-field>
        <nldd-form-field
          label="Toelichting"
          optional
        >
          <nldd-multi-line-text-field
            name="toelichting"
            value="De isolatie wordt aan de binnenzijde aangebracht."
          ></nldd-multi-line-text-field>
        </nldd-form-field>
        <nldd-form-actions>
          <nldd-button-group>
            <nldd-button
              appearance="primary"
              type="submit"
              text="Bewaar"
            ></nldd-button>
          </nldd-button-group>
        </nldd-form-actions>
      </nldd-form>
    </nldd-simple-section>
  </nldd-page>
</nldd-sheet>
```

## Waarom zo

**Zet "Annuleer" bovenin en "Bewaar" onder het laatste veld.** Je komt bij "Bewaar" uit als je klaar bent. Omdat de twee ver uit elkaar staan, kost een misklik niet wat je hebt ingevuld.

**Noem in de titel wat je bewerkt.** Schrijf "Aanvraag A-1042 bewerken" en niet "Aanvraag bewerken". Een sheet opent vaak vanaf een rij tussen rijen die op elkaar lijken.

**Houd de titel in beeld.** Zet hem boven het formulier en in de [`nldd-top-title-bar`](../../nldd-design/reference.md#nldd-top-title-bar), met dezelfde woorden. Met `sticky-header` op de pagina en `collapse-anchor` op de balk verschijnt hij daar pas als je scrolt.

**Zet de sheet direct in de `body`.** Staat hij in een split view, dan neemt hij daar ruimte in van het paneel. In een framework verplaats je hem met een teleport of een portal.

## Een stap verder

Vraagt een veld om een eigen scherm, zoals een team kiezen uit een lijst, ga dan in dezelfde sheet een stap verder:

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title
        slot="header"
        size="display-2"
        text="Aanvragen"
        heading-level="1"
      ></nldd-title>
      <nldd-list
        appearance="box-base"
        accessible-label="Aanvragen"
      >
        <nldd-list-item button>
          <nldd-text-cell
            text="Aanvraag A-1042"
            supporting-text="Dakisolatie, in behandeling"
          ></nldd-text-cell>
          <nldd-spacer-cell size="12"></nldd-spacer-cell>
          <nldd-icon-cell
            size="20"
            color="secondary"
            icon="chevron-right"
          ></nldd-icon-cell>
        </nldd-list-item>
      </nldd-list>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>

<nldd-sheet
  placement="right"
  width="480px"
>
  <nldd-page
    id="aanvraag"
    sticky-header
  >
    <nldd-top-title-bar
      slot="header"
      text="Aanvraag A-1042 bewerken"
      dismiss-text="Annuleer"
      collapse-anchor="aanvraag-titel"
    ></nldd-top-title-bar>
    <nldd-simple-section>
      <nldd-title
        id="aanvraag-titel"
        slot="header"
        size="display-2"
        text="Aanvraag A-1042 bewerken"
        heading-level="1"
      ></nldd-title>
      <nldd-form name="aanvraag">
        <nldd-form-field label="Titel">
          <nldd-text-field
            name="titel"
            value="Dakisolatie"
          ></nldd-text-field>
        </nldd-form-field>
        <nldd-list
          appearance="box-base"
          accessible-label="Behandeling"
        >
          <nldd-list-item
            id="team-kiezen"
            button
          >
            <nldd-text-cell
              text="Team"
              supporting-text="Uitvoering"
            ></nldd-text-cell>
            <nldd-spacer-cell size="12"></nldd-spacer-cell>
            <nldd-icon-cell
              size="20"
              color="secondary"
              icon="chevron-right"
            ></nldd-icon-cell>
          </nldd-list-item>
        </nldd-list>
        <nldd-form-actions>
          <nldd-button-group>
            <nldd-button
              appearance="primary"
              type="submit"
              text="Bewaar"
            ></nldd-button>
          </nldd-button-group>
        </nldd-form-actions>
      </nldd-form>
    </nldd-simple-section>
  </nldd-page>
  <nldd-page
    id="team"
    parent="aanvraag"
    sticky-header
    hidden
  >
    <nldd-top-title-bar
      slot="header"
      text="Team kiezen"
      dismiss-text="Annuleer"
      collapse-anchor="team-titel"
    ></nldd-top-title-bar>
    <nldd-simple-section>
      <nldd-title
        id="team-titel"
        slot="header"
        size="display-2"
        text="Team kiezen"
        heading-level="1"
      ></nldd-title>
      <nldd-list
        appearance="box-base"
        accessible-label="Teams"
      >
        <nldd-list-item
          button
          selected
        >
          <nldd-text-cell text="Uitvoering"></nldd-text-cell>
        </nldd-list-item>
        <nldd-list-item button>
          <nldd-text-cell text="Beleid"></nldd-text-cell>
        </nldd-list-item>
      </nldd-list>
    </nldd-simple-section>
  </nldd-page>
</nldd-sheet>
```

**Open geen tweede sheet over de eerste.** Je hebt dan twee sluitknoppen, en geen van beide zegt waar je uitkomt. Bij een stap noemt de terugknop de pagina waar je vandaan kwam. "Annuleer" sluit in elke stap de hele sheet.

**Geef de stap geen eigen adres.** De terugknop van de browser gaat er dan niet doorheen. Heeft een stap wel een adres nodig, maak er dan een gewone pagina van.

## Gedrag dat je zelf schrijft

Elke stap is een [`nldd-page`](../../nldd-design/reference.md#nldd-page) in dezelfde sheet, met `parent` naar de vorige.

- **Wisselen:** zet `hidden` op de pagina die weggaat en haal het weg bij de pagina die komt. De terugknop stuurt het event `back`.
- **Alle stappen laten staan:** render ze niet een voor een. Anders verdwijnt wat iemand in de eerste stap invulde, en heeft de terugknop geen titel.
- **De focus:** zet hem bij een stap verder in de nieuwe pagina, en bij terug op de rij die de stap opende. Onthoud die rij bij de klik, want in Safari krijgt een rij door een klik geen focus.

## Toegankelijkheid

Zorg zelf voor een `text` op de titelbalk die zegt waar de sheet over gaat, en een `dismiss-text` voor een zichtbare knop om te sluiten.

## Regels

`nldd lint` controleert dit:

- `page-parent-not-found`: `parent` needs the id of an nldd-page beside this one, or the step has no page to go back to.
- `popover-no-steps`: A step with `parent` sits in an nldd-popover, which hides its title bar and so its back button. Put the steps in an nldd-sheet.
- `sheet-needs-dismiss`: Set `dismiss-text` on the title bar, so the sheet has a visible way out.
- `sheet-no-nested`: An nldd-sheet opens over another nldd-sheet. Show the next step in the same sheet, as an nldd-page with `parent`.
- `split-view-no-sheet`: Render nldd-sheet at the document root: as a slotted child it takes the height of the pane, and a sticky footer comes loose.

Hints: zo is het bedoeld. Die laten niets falen.

- `accordion-item-no-form`: Do not fold a form away in place. Open it in an nldd-sheet from a row.
- `sheet-form-max-one-action`: Keep one action under the form. The way out is `dismiss-text` on the title bar.
- `sheet-title-bar-needs-anchor`: Put an nldd-title above the form and point `collapse-anchor` at it: the bar stays quiet until the heading scrolls away.

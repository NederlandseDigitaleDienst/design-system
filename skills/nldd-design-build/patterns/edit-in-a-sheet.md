<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/edit-in-a-sheet/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: bewerken in een sheet

Met een sheet kan iemand iets aanpassen zonder de pagina waarop diegene werkt te verlaten. Gebruik deze vorm voor een korte, afgebakende bewerking waarbij de huidige context van belang blijft. Is de bewerking uitgebreid of vraagt die om veel uitleg, kies dan een aparte pagina.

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

**De uitweg staat bovenin, de primaire actie onder het laatste veld.** "Annuleer" zit in de [`nldd-top-title-bar`](../../nldd-design/reference.md#nldd-top-title-bar), "Bewaar" staat in `nldd-form-actions` waar je kijkt als je klaar bent met het laatste veld. Zo staan ze niet naast elkaar, en gaat niemand op de automatische piloot naar de uitweg. Zet dus geen tweede knop naast "Bewaar"; zie de [ontwerprichtlijnen](../../nldd-design/design-guidelines.md). Wordt het formulier langer dan de sheet, dan kan de actie met `sticky-footer` op de pagina in beeld blijven, maar dat is de uitzondering: de knop staat dan buiten het formulier en heeft een `form` nodig die ernaar wijst, zie [formulier](form.md).

**Noem waar de sheet over gaat.** "Aanvraag A-1042 bewerken" in plaats van "Aanvraag bewerken": een sheet opent meestal vanaf een rij tussen rijen die op elkaar lijken. De ingevulde velden zeggen het ook, maar alleen zolang ze in beeld zijn.

**De titel staat in de inhoud, de balk neemt die over bij het scrollen.** Zet een [`nldd-title`](../../nldd-design/reference.md#nldd-title) boven het formulier en laat de [`nldd-top-title-bar`](../../nldd-design/reference.md#nldd-top-title-bar) daarnaar wijzen met `collapse-anchor`. Zolang de kop in beeld staat is de balk stil, met alleen de uitweg erin; zodra je eroverheen scrolt, schuift de titel de balk in. Dat werkt alleen met `sticky-header` op de pagina: zonder scrolt de balk met de inhoud mee weg, en komt hij niet meer terug. Allebei dezelfde woorden dus, want de balk verbergt zijn eigen titel dan voor een schermlezer: die zou anders dezelfde titel twee keer tegenkomen.

**Zet de sheet in de document-root.** Die hoort niet in de inhoud van een split view: als slotted kind pikt die daar de hoogte van het paneel in, waarna een sticky footer los in het scherm komt te hangen. In een framework teleporteer je die naar `document.body`; [`nldd-sheet`](../../nldd-design/reference.md#nldd-sheet) legt uit waarom.

## Een stap verder

Soms vraagt een veld om een eigen scherm, zoals een team kiezen uit een lijst. Open daarvoor geen tweede sheet over de eerste. Ga in dezelfde sheet een stap verder: een tweede [`nldd-page`](../../nldd-design/reference.md#nldd-page) naast de eerste, met `parent` naar de pagina waar hij vandaan komt en `hidden` tot hij aan de beurt is.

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

**De terugknop zegt waar je heen gaat.** De pagina met `parent` geeft zijn titelbalk een terugknop met de titel van de ouder, hier "Aanvraag A-1042 bewerken". Twee sheets over elkaar hebben elk een eigen sluitknop, en die zegt niet waar je uitkomt. "Annuleer" sluit hier de hele sheet, in elke stap.

**Welke pagina in beeld is, houd je zelf bij.** Zet `hidden` op de pagina die weggaat en haal hem weg bij de pagina die komt. Bij een stap verder zet je de focus in de nieuwe pagina, bij terug weer op de rij die de stap opende. Onthoud die rij bij de klik, niet via de focus: in Safari geeft een klik op een rij geen focus. De terugknop vuurt `back`; een keuze in de stap gaat dezelfde weg terug, en de gekozen waarde zet je zelf in de eerste pagina.

**Houd beide pagina's in de DOM.** Render de stappen met `hidden`, niet een voor een met een conditie. Anders vindt de stap geen ouder om de titel van te nemen, en is wat in de eerste stap stond weg.

**Geen eigen adres.** Een stap komt niet in de URL, en de terugknop van de browser gaat er niet doorheen. Verdient een stap een adres, dan is hij een pagina van de applicatie, met `back-href` op de titelbalk.

## Toegankelijkheid

Wat je gratis krijgt: de dialoogrol, sluiten met Esc en met een klik naast de sheet, de focus die binnen de sheet blijft en daarna terugkeert naar de knop die de sheet opende, en de naam uit de titelbalk.

Wat jij nog moet doen: een `text` op de titelbalk die zegt waar de sheet over gaat, en een `dismiss-text`, zodat er een zichtbare uitweg is.

## Gezien in

Deze compositie komt voor in vrijwel elke applicatie op dit designsysteem, in Vue, Angular en server-gerenderde templates.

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

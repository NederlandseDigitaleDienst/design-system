<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/list/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: lijst

Een lijst toont vergelijkbare items die je snel kunt scannen en openen. Gebruik hem als mensen items willen bekijken, vergelijken of kiezen.

- Zijn er maar een paar duidelijke keuzes, dan kunnen kaarten beter passen.
- Is de lijst lang, combineer hem dan met zoeken of [filters](filtering.md).

## Compositie

```
nldd-list                      accessible-label, appearance, type
  └─ nldd-list-item            size, en hoogstens één van href, button, checkbox, radio
       └─ cellen, in de volgorde waarin ze staan
            nldd-icon-cell     een icoon vooraan
            nldd-spacer-cell   de ruimte tussen twee cellen
            nldd-text-cell     text, overline, supporting-text; vult de rij
            nldd-cell          een badge, een checkbox, wat de rij verder draagt
            nldd-text-cell     width="fit-content", komt daardoor achteraan
            nldd-icon-cell     de chevron van een rij die iets opent
```

```html
<nldd-list accessible-label="Dossiers">
  <nldd-list-item href="#dossier-d-318">
    <nldd-icon-cell icon="document"></nldd-icon-cell>
    <nldd-spacer-cell size="8"></nldd-spacer-cell>
    <nldd-text-cell
      hide-below="md"
      text="Dossier D-318"
      supporting-text="Team Uitvoering"
    ></nldd-text-cell>
    <nldd-text-cell
      hide-above="sm"
      supporting-text="Team Uitvoering"
    >
      <p>
        Dossier D-318
        <nldd-badge
          size="sm"
          color="neutral"
          text="In behandeling"
        ></nldd-badge>
      </p>
    </nldd-text-cell>
    <nldd-spacer-cell
      size="8"
      hide-below="md"
    ></nldd-spacer-cell>
    <nldd-cell hide-below="md">
      <nldd-badge
        color="neutral"
        decorative
      ></nldd-badge>
    </nldd-cell>
    <nldd-spacer-cell
      size="8"
      hide-below="md"
    ></nldd-spacer-cell>
    <nldd-text-cell
      hide-below="md"
      width="fit-content"
      text="In behandeling"
    ></nldd-text-cell>
    <nldd-spacer-cell size="12"></nldd-spacer-cell>
    <nldd-icon-cell
      size="20"
      color="secondary"
      icon="chevron-right"
    ></nldd-icon-cell>
  </nldd-list-item>

  <nldd-list-item href="#dossier-d-319">
    <nldd-icon-cell icon="document"></nldd-icon-cell>
    <nldd-spacer-cell size="8"></nldd-spacer-cell>
    <nldd-text-cell
      hide-below="md"
      text="Dossier D-319"
      supporting-text="Team Beleid"
    ></nldd-text-cell>
    <nldd-text-cell
      hide-above="sm"
      supporting-text="Team Beleid"
    >
      <p>
        Dossier D-319
        <nldd-badge
          size="sm"
          color="success"
          text="Afgerond"
        ></nldd-badge>
      </p>
    </nldd-text-cell>
    <nldd-spacer-cell
      size="8"
      hide-below="md"
    ></nldd-spacer-cell>
    <nldd-cell hide-below="md">
      <nldd-badge
        color="success"
        decorative
      ></nldd-badge>
    </nldd-cell>
    <nldd-spacer-cell
      size="8"
      hide-below="md"
    ></nldd-spacer-cell>
    <nldd-text-cell
      hide-below="md"
      width="fit-content"
      text="Afgerond"
    ></nldd-text-cell>
    <nldd-spacer-cell size="12"></nldd-spacer-cell>
    <nldd-icon-cell
      size="20"
      color="secondary"
      icon="chevron-right"
    ></nldd-icon-cell>
  </nldd-list-item>
</nldd-list>
```

## Waarom zo

**Zet links wat het item is en rechts hoe het ervoor staat.** Links staan een icoon, de naam en een korte toelichting. Rechts staan de status en wat je ermee kunt. Vermijd een derde kolom ertussen: je oog moet dan bij elke rij opnieuw zoeken, en op een smal scherm is er geen plek voor. Zet extra informatie liever onder de naam, of als [`nldd-tag`](../../nldd-design/reference.md#nldd-tag) erachter.

**Laat aan het eind van de rij zien wat er gebeurt.** Een chevron zegt dat er een pagina achter zit. Een potlood zegt dat je iets gaat wijzigen, zoals in een [samenvatting](form-summary.md).

**Toon een status met een stip en een woord.** De kleur helpt bij het scannen, het woord zegt wat de status is. Op een smal scherm verhuist de status naar de naam, als [`nldd-badge`](../../nldd-design/reference.md#nldd-badge) met tekst.

**Maak de hele rij klikbaar als er één actie is.** Dat is een groter doel dan een link of een knop in de rij.

**Zet alles in een cel.** Een cel als [`nldd-text-cell`](../../nldd-design/reference.md#nldd-text-cell) regelt het lettertype, de kleur en de uitlijning. Losse tekst in een rij krijgt die niet. De ruimte tussen cellen zet je met een [`nldd-spacer-cell`](../../nldd-design/reference.md#nldd-spacer-cell).

## Meer acties per rij

Kun je met een rij meer dan één ding doen, dan staan de acties in een menu achteraan:

```html
<nldd-list accessible-label="Aanvragen">
  <nldd-list-item>
    <nldd-list-item-segment
      href="#aanvraag-a-1042"
      width="full"
    >
      <nldd-text-cell
        text="Aanvraag A-1042"
        supporting-text="Dakisolatie"
      ></nldd-text-cell>
    </nldd-list-item-segment>
    <nldd-list-item-segment
      button
      popovertarget="acties-a-1042"
      accessible-label="Acties voor Aanvraag A-1042"
    >
      <nldd-icon-cell
        size="20"
        color="secondary"
        icon="ellipsis"
      ></nldd-icon-cell>
    </nldd-list-item-segment>
  </nldd-list-item>

  <nldd-list-item>
    <nldd-list-item-segment
      href="#aanvraag-a-1043"
      width="full"
    >
      <nldd-text-cell
        text="Aanvraag A-1043"
        supporting-text="Warmtepomp"
      ></nldd-text-cell>
    </nldd-list-item-segment>
    <nldd-list-item-segment
      button
      popovertarget="acties-a-1043"
      accessible-label="Acties voor Aanvraag A-1043"
    >
      <nldd-icon-cell
        size="20"
        color="secondary"
        icon="ellipsis"
      ></nldd-icon-cell>
    </nldd-list-item-segment>
  </nldd-list-item>
</nldd-list>

<nldd-menu id="acties-a-1042">
  <nldd-menu-item
    icon="eye"
    text="Bekijken"
  ></nldd-menu-item>
  <nldd-menu-item
    icon="edit"
    text="Bewerken"
  ></nldd-menu-item>
  <nldd-menu-item
    icon="copy"
    text="Dupliceer"
  ></nldd-menu-item>
  <nldd-menu-divider></nldd-menu-divider>
  <nldd-menu-item
    icon="trash"
    text="Verwijderen"
    destructive
  ></nldd-menu-item>
</nldd-menu>

<nldd-menu id="acties-a-1043">
  <nldd-menu-item
    icon="eye"
    text="Bekijken"
  ></nldd-menu-item>
  <nldd-menu-item
    icon="edit"
    text="Bewerken"
  ></nldd-menu-item>
  <nldd-menu-item
    icon="copy"
    text="Dupliceer"
  ></nldd-menu-item>
  <nldd-menu-divider></nldd-menu-divider>
  <nldd-menu-item
    icon="trash"
    text="Verwijderen"
    destructive
  ></nldd-menu-item>
</nldd-menu>
```

**Houd de belangrijkste actie op de rij zelf.** De rest staat achter de knop met de drie puntjes. Die knop is een eigen [`nldd-list-item-segment`](../../nldd-design/reference.md#nldd-list-item-segment), en opent met `popovertarget` een [`nldd-menu`](../../nldd-design/reference.md#nldd-menu). Zet het menu buiten de lijst, anders leest een schermlezer het voor als deel van de rij.

## Een boom

Horen rijen onder een andere rij, zoals dossiers onder een team, dan klapt de chevron ze open en dicht:

```html
<nldd-list
  type="tree"
  accessible-label="Dossiers per team"
>
  <nldd-list-item expanded>
    <nldd-list-item-segment
      button
      disclosure
      accessible-label="Team Uitvoering"
    >
      <nldd-icon-cell
        size="20"
        color="secondary"
        icon="chevron-right"
        disclosure
        divider-start
      ></nldd-icon-cell>
    </nldd-list-item-segment>
    <nldd-list-item-segment
      href="#team-uitvoering"
      width="full"
    >
      <nldd-text-cell text="Team Uitvoering"></nldd-text-cell>
    </nldd-list-item-segment>

    <nldd-list-item
      slot="children"
      href="#dossier-d-318"
    >
      <nldd-spacer-cell size="44"></nldd-spacer-cell>
      <nldd-spacer-cell
        size="8"
        divider-start
      ></nldd-spacer-cell>
      <nldd-icon-cell icon="document"></nldd-icon-cell>
      <nldd-spacer-cell size="8"></nldd-spacer-cell>
      <nldd-text-cell text="Dossier D-318"></nldd-text-cell>
    </nldd-list-item>
  </nldd-list-item>

  <nldd-list-item>
    <nldd-list-item-segment
      button
      disclosure
      accessible-label="Team Beleid"
    >
      <nldd-icon-cell
        size="20"
        color="secondary"
        icon="chevron-right"
        disclosure
        divider-start
      ></nldd-icon-cell>
    </nldd-list-item-segment>
    <nldd-list-item-segment
      href="#team-beleid"
      width="full"
    >
      <nldd-text-cell text="Team Beleid"></nldd-text-cell>
    </nldd-list-item-segment>

    <nldd-list-item
      slot="children"
      href="#dossier-d-319"
    >
      <nldd-spacer-cell size="44"></nldd-spacer-cell>
      <nldd-spacer-cell
        size="8"
        divider-start
      ></nldd-spacer-cell>
      <nldd-icon-cell icon="document"></nldd-icon-cell>
      <nldd-spacer-cell size="8"></nldd-spacer-cell>
      <nldd-text-cell text="Dossier D-319"></nldd-text-cell>
    </nldd-list-item>
  </nldd-list-item>
</nldd-list>
```

**Maak twee knoppen als de rij twee dingen doet.** In dit voorbeeld opent de naam de pagina van het team en klapt de chevron alleen de dossiers open. Elk is een eigen segment. Klapt de rij alleen open en dicht, maak dan de hele rij de knop.

**Laat een rij eronder rechts van de naam van de ouder beginnen.** Begint hij precies onder die naam, dan lijkt het hetzelfde niveau.

## Een lege lijst

Staat er niets in de lijst, dan zegt de lijst dat zelf:

```html
<nldd-list accessible-label="Dossiers">
  <nldd-inline-dialog
    slot="empty"
    text="Nog geen dossiers"
    supporting-text="Zodra er een aanvraag binnenkomt, verschijnt die hier."
  ></nldd-inline-dialog>
  <nldd-inline-dialog
    slot="no-results"
    text="Geen dossiers gevonden"
    supporting-text="Pas je zoekopdracht of filters aan."
  ></nldd-inline-dialog>
</nldd-list>
```

**Maak verschil tussen niets en niets gevonden.** Vul `slot="empty"` als er nog niets is, en zeg wat iemand kan doen. Vul `slot="no-results"` als een filter of zoekopdracht niets overlaat. Laat het zoekveld en de filters dan staan, want daarmee kan iemand terug.

**Verberg een lege lijst niet.** Dan verdwijnt die uitleg ook.

## Toegankelijkheid

Zorg zelf voor:

- een `accessible-label` op de lijst
- het `type` dat past bij wat de rijen doen, zoals `navigation` of `tree`
- een `accessible-label` op een segment met alleen een icoon, dat de rij noemt. "Meer" is in 20 rijen 20 keer hetzelfde

## Regels

`nldd lint` controleert dit:

- `list-form-no-action-rows`: type="form" says the rows are not actions and the controls inside them are, so its rows carry no keyboard of their own. This one is a link, a button, a checkbox or a set of segments. Use type="list" for rows you activate, and put the action in a cell if it belongs to a form row.
- `list-item-children-needs-tree`: `slot="children"` nests rows, which only carries meaning in an nldd-list with type="tree" or type="navigation". Elsewhere the group has no owner and assistive technology cannot read the hierarchy.
- `list-item-needs-list`: nldd-list-item needs a parent nldd-list, which gives the row its type and keyboard behaviour.
- `list-item-no-other-children`: A row takes cells and segments. Anything else sits outside its layout.
- `list-item-segment-disclosure-needs-button`: Add `button`: `disclosure` only marks which control opens the branch, and without it there is no hover, focus or keyboard.
- `list-item-segment-expanded-no-effect`: `disclosure` takes aria-expanded from the row, so a screen reader never hears the `expanded` on this action. Drop one of the two.
- `list-item-segment-icon-needs-name`: Give the segment an `accessible-label` that names the row: it holds only an icon.
- `list-item-segment-no-control-in-listbox`: A segment in a type="listbox" list renders as a plain container: an `option` may not contain interactive descendants. Move the segment out of the listbox, or drive selection from the option itself.
- `row-max-one-control`: A row is one control: keep one of `href`, `button`, `checkbox` and `radio`.
- `row-no-control-around-segments`: Move the `href` or `button` to a segment: both together put a control in a control.

Hints: zo is het bedoeld. Die laten niets falen.

- `cell-no-own-css`: Use the attributes of the cell, such as `color`, and an nldd-spacer-cell for the space next to it.
- `list-item-segment-no-vague-label`: Name the row in the label, such as "Acties voor Dossier D-318": in twenty rows this says the same thing twenty times.
- `list-needs-name`: Give the list an `accessible-label` that says what is in it, so several of them on a page can be told apart.
- `list-no-hidden`: Leave the list in place and fill `slot="empty"` and `slot="no-results"`: hidden, the empty state goes with it.
- `row-action-goes-in-segment`: Use an nldd-list-item-segment, so the hover looks like the rest of the row and not like a surface on top of it.
- `row-link-needs-chevron`: End the row with an nldd-icon-cell with icon="chevron-right", which says there is more behind it without the word "openen".
- `status-dot-needs-decorative`: Set `decorative` on the dot and put the word next to it in an nldd-text-cell: the word carries the meaning.

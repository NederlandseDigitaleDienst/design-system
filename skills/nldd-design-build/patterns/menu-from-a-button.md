<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/menu-from-a-button/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: menu bij een knop

Een menu bij een knop bundelt acties of keuzes die bij elkaar horen, zoals wat je met één dossier kunt doen.

- Is een actie belangrijk en vaak nodig, laat hem dan direct zien.
- Is er maar één actie, gebruik dan een losse knop.
- Hoort het menu bij een werkbalk, zie dan [werkbalk met acties](toolbar-with-actions.md).

## Compositie

```
nldd-button (of nldd-icon-button)   expandable
  └─ nldd-menu                      slot="popup"
       ├─ nldd-menu-item            text, icon, shortcut, href
       ├─ nldd-menu-divider
       └─ nldd-menu-group           text, een kopje boven een groep items
```

```html
<nldd-button
  text="Acties"
  expandable
>
  <nldd-menu slot="popup">
    <nldd-menu-item
      text="Bewerk"
      icon="edit"
      shortcut="Cmd+E"
    ></nldd-menu-item>
    <nldd-menu-item
      text="Dupliceer"
      icon="copy"
    ></nldd-menu-item>
    <nldd-menu-divider></nldd-menu-divider>
    <nldd-menu-item
      text="Verwijder"
      icon="delete"
      destructive
    ></nldd-menu-item>
  </nldd-menu>
</nldd-button>
```

## Waarom zo

**Zet een destructieve actie onderaan, achter een lijn.** Hij staat dan niet tussen de acties waar iemand snel op klikt. Zet er `destructive` op, en zeg in de tekst wat er gebeurt. Kan het niet terug, vraag dan een [bevestiging](irreversible-action.md).

**Zet het menu in de knop.** Met `slot="popup"` opent en sluit de [`nldd-button`](../../nldd-design/reference.md#nldd-button) het menu zelf. Moet het menu ergens anders staan, geef het dan een `id` en wijs er vanaf de knop naar met `popovertarget`.

## Een keuze in het menu

Kiest iemand een waarde in plaats van een actie, dan laat het menu zien wat er gekozen is:

```html
<nldd-button
  text="Nieuwste eerst"
  start-icon="sort"
  expandable
>
  <nldd-menu slot="popup">
    <nldd-menu-item
      type="radio"
      text="Nieuwste eerst"
      selected
    ></nldd-menu-item>
    <nldd-menu-item
      type="radio"
      text="Oudste eerst"
    ></nldd-menu-item>
    <nldd-menu-item
      type="radio"
      text="Naam (A-Z)"
    ></nldd-menu-item>
  </nldd-menu>
</nldd-button>
```

**Gebruik `type="radio"` voor één keuze uit een set en `type="checkbox"` voor iets dat aan of uit staat.** Zet `selected` op wat gekozen is. Zet geen vinkje in de tekst, want een schermlezer weet dan niet dat het een keuze is.

## Toegankelijkheid

Handel de toetsen van een `shortcut` zelf af. Het menu toont alleen de combinatie.

## Regels

Hints: zo is het bedoeld. Die laten niets falen.

- `menu-item-destructive-goes-last`: Put the destructive item last, behind an nldd-menu-divider, away from the actions people click through.
- `menu-needs-two-actions`: Use a plain button for a single action.
- `menu-no-manual-anchor`: Nest it in the `popup` slot of the button, or point `popovertarget` on the button or list segment at its id: both anchor it and open it. `anchor` is for a trigger that is not an nldd component.
- `menu-no-manual-choice`: Use type="radio" or type="checkbox" with `selected`, which gives the item the role and the state a screen reader reads out.

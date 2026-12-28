# Menu bij een knop

Een menu bij een knop bundelt acties of keuzes die bij elkaar horen, zoals wat je met één dossier kunt doen.

- Is een actie belangrijk en vaak nodig, laat hem dan direct zien.
- Is er maar één actie, gebruik dan een losse knop.
- Hoort het menu bij een werkbalk, zie dan [werkbalk met acties](/patronen/toolbar-with-actions/).

## Compositie

```
nldd-button (of nldd-icon-button)   expandable
  └─ nldd-menu                      slot="popup"
       ├─ nldd-menu-item            text, icon, shortcut, href
       ├─ nldd-menu-divider
       └─ nldd-menu-group           text, een kopje boven een groep items
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Zet een destructieve actie onderaan, achter een lijn.** Hij staat dan niet tussen de acties waar iemand snel op klikt. Zet er `destructive` op, en zeg in de tekst wat er gebeurt. Kan het niet terug, vraag dan een [bevestiging](/patronen/irreversible-action/).

**Zet het menu in de knop.** Met `slot="popup"` opent en sluit de [`nldd-button`](/componenten/button/) het menu zelf. Moet het menu ergens anders staan, geef het dan een `id` en wijs er vanaf de knop naar met `popovertarget`.

## Een keuze in het menu

Kiest iemand een waarde in plaats van een actie, dan laat het menu zien wat er gekozen is:

<!-- voorbeeld: Keuzemenu -->

**Gebruik `type="radio"` voor één keuze uit een set en `type="checkbox"` voor iets dat aan of uit staat.** Zet `selected` op wat gekozen is. Zet geen vinkje in de tekst, want een schermlezer weet dan niet dat het een keuze is.

## Toegankelijkheid

Handel de toetsen van een `shortcut` zelf af. Het menu toont alleen de combinatie.

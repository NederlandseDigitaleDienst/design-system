<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/irreversible-action/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: onomkeerbare actie

Vraag een bevestiging voor een actie die je niet kunt terugdraaien, zoals een dossier definitief verwijderen of een aanvraag intrekken. Kan iemand de actie makkelijk ongedaan maken, dan is een bevestiging meestal niet nodig.

## Compositie

```
nldd-box                     background="critical", de zone waar de actie woont
  └─ nldd-container          padding, gap
       ├─ nldd-title         heading-level, wat de zone is
       ├─ nldd-rich-text     wat er gebeurt als je de knop gebruikt
       └─ nldd-button        appearance="destructive", opent de dialoog

nldd-modal-dialog            open, variant="alert", text, supporting-text
  ├─ nldd-button             slot="actions", de uitweg, appearance="primary"
  └─ nldd-button             slot="actions", de actie, appearance="destructive"
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-box background="critical">
        <nldd-container padding="16">
          <nldd-title
            size="display-5"
            text="Dossier verwijderen"
            heading-level="2"
          ></nldd-title>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-rich-text>
            <p>Het dossier en alle documenten erin verdwijnen. Collega's die eraan werken raken hun kopie kwijt.</p>
          </nldd-rich-text>
          <nldd-spacer size="8"></nldd-spacer>
          <nldd-button
            id="dossier-verwijderen"
            appearance="destructive"
            text="Verwijder dossier"
          ></nldd-button>
        </nldd-container>
      </nldd-box>
    </nldd-simple-section>

    <nldd-modal-dialog
      variant="alert"
      text="Verwijder 'Dossier D-318'?"
      supporting-text="Dit dossier en alle documenten erin worden verwijderd. Dit kan niet ongedaan worden gemaakt."
    >
      <nldd-button
        slot="actions"
        appearance="primary"
        text="Behoud dossier"
      ></nldd-button>
      <nldd-button
        slot="actions"
        appearance="destructive"
        text="Verwijder dossier"
      ></nldd-button>
    </nldd-modal-dialog>
  </nldd-page>
</nldd-shell>
```

## Waarom zo

**Zet de actie apart van de gewone acties.** Een [`nldd-box`](../../nldd-design/reference.md#nldd-box) met `background="critical"` laat zien dat het hier om iets anders gaat. Iemand klikt er dan niet per ongeluk op. Zet er een kop in, en een zin die zegt wat er gebeurt.

**Noem in de dialoog wat er verdwijnt.** De titel zegt om welk dossier het gaat, want dat wil iemand op dat moment controleren. Alleen "Verwijder definitief" zegt dat niet.

**Maak van de uitweg de primaire knop.** Wie snel doorklikt, kiest vaak de primaire knop, en dan gaat er niets verloren. De actie zelf staat eronder, als `destructive`.

**Zeg in de knop wat er gebeurt.** Gebruik op de pagina en in de dialoog dezelfde woorden. "OK" zegt niet waar iemand ja tegen zegt.

## Toegankelijkheid

Geef de kop van het vlak een `heading-level` dat past bij de andere koppen op de pagina.

## Regels

`nldd lint` controleert dit:

- `modal-dialog-destructive-goes-last`: Put the way out above the destructive action: reaching it should not mean passing the button to avoid.
- `modal-dialog-exit-needs-primary`: Give the way out appearance="primary": autopilot should end at the safe choice, not at the irreversible one.
- `modal-dialog-needs-two-actions`: One action leaves nothing to choose. Tell the user with an nldd-notification or an inline message, or give the dialog a real choice.

Hints: zo is het bedoeld. Die laten niets falen.

- `modal-dialog-destructive-needs-alert`: Set variant="alert" on a dialog about a destructive action, which brings the icon and color that go with it.

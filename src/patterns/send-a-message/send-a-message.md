# Bericht sturen

Met dit patroon stuurt iemand een kort bericht op de pagina waar het over gaat: een vraag over een dossier, of een reactie aan de behandelaar van een aanvraag. Gaat het gesprek snel heen en weer, gebruik dan een [chat](/patronen/chat/).

## Compositie

```
nldd-shell
  └─ nldd-page
       └─ nldd-simple-section
            ├─ nldd-title               slot="header", waar het over gaat
            ├─ nldd-title               heading-level="2", "Berichten"
            ├─ nldd-spacer              size="16"
            ├─ nldd-message-list        variant="plain", no-avatars
            │    └─ nldd-message        een per bericht
            │         └─ nldd-attachment     slot="attachments", een per bestand of foto
            ├─ nldd-spacer              size="24"
            └─ nldd-message-composer    attachable als er een bestand mee mag
                 ├─ nldd-attachment     slot="attachments", dismissible, een per gekozen bestand, describable op een foto
                 ├─ nldd-rich-text-editor    alleen als opmaak nodig is
                 └─ nldd-toolbar        slot="formatting-toolbar", met de editor; de composer krijgt dan no-collapse
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Zet de berichten op de pagina waar ze over gaan.** Een vraag over een aanvraag stel je bij die aanvraag. Op een algemene contactpagina denkt iemand eerder aan algemene vragen.

**Laat het bericht na het versturen in de lijst zien.** Een aparte pagina "Gelukt" is niet nodig. Wie zijn bericht niet terugziet, stuurt het nog een keer.

**Zeg wanneer er antwoord komt.** Zet het boven de berichten, of in een eerste bericht van de organisatie.

**Zet het veld onder de berichten.** Je leest eerst wat er gezegd is en schrijft daarna.

**Laat de berichten meescrollen met de pagina.** Ze horen bij de rest van de inhoud. Gebruik daarom een [`nldd-message-list`](/componenten/message-list/) met `variant="plain"` en geen [`nldd-messenger`](/componenten/messenger/), die een eigen scrollvlak heeft.

**Zeg in het veld aan wie het bericht gaat.** "Bericht aan team Uitvoering" zegt wie het leest, "Typ hier" zegt niets.

**Sta bijlagen alleen toe als ze bij het bericht horen.** Bijvoorbeeld als de behandelaar om een foto van het dak vraagt. Zet dan `attachable` op de [`nldd-message-composer`](/componenten/message-composer/). Hoe je met bestanden en foto's omgaat, staat bij [chat](/patronen/chat/#bestanden-en-fotos).

## Met opmaak

Een gewoon tekstvak is genoeg voor de meeste berichten. Heeft een bericht een lijst, een link of nadruk nodig, voeg dan een editor met een werkbalk toe:

<!-- voorbeeld: MetOpmaak -->

**Houd de werkbalk kort.** Toon alleen de opmaak die een bericht nodig heeft, niet alles wat de [`nldd-rich-text-editor`](/componenten/rich-text-editor/) kan.

**Houd het veld even hoog.** Zet `no-collapse` op de composer. Anders groeit hij als iemand erin klikt, en schuift alles eronder weg.

## Gedrag dat je zelf schrijft

Zet getypte tekst veilig om voor je hem toont, ook als het Markdown is. Hoe dat werkt, staat bij [chat](/patronen/chat/#gedrag-dat-je-zelf-schrijft).

## Toegankelijkheid

Zorg zelf voor:

- een `accessible-label` op de composer dat zegt aan wie het bericht gaat
- een kop boven de berichten, zodat iemand er met een schermlezer naartoe kan springen

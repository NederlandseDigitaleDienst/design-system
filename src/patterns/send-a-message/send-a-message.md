# Bericht sturen

Een bericht sturen gebruik je als iemand op een pagina iets kort moet kunnen zeggen tegen een ander: een reactie aan de behandelaar van een aanvraag, een vraag over een dossier, een opmerking bij een stuk. De berichten staan op de pagina van waar ze over gaan, met het veld eronder. Gaat het gesprek snel heen en weer, gebruik dan een [chat](/patronen/chat/), die ook als blok op een pagina past.

## Compositie

```
nldd-page
  └─ nldd-simple-section
       ├─ nldd-title               slot="header", waar het over gaat
       ├─ nldd-title               heading-level="2", "Berichten"
       ├─ nldd-message             variant="plain", een per bericht
       ├─ nldd-spacer
       └─ nldd-message-composer
            └─ nldd-rich-text-editor    alleen als opmaak nodig is
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Een eenvoudig veld, tenzij opmaak echt nodig is.** De [`nldd-message-composer`](/componenten/message-composer/) heeft een eigen tekstvak dat meegroeit, met een verstuurknop die verschijnt zodra er tekst staat. Enter verstuurt, Shift+Enter begint een nieuwe regel, en op een touchscreen maakt Enter een nieuwe regel en verstuurt de knop. Dat is genoeg voor de meeste berichten.

**De berichten zijn `plain`, zonder lijst.** Op een pagina die over iets anders gaat, horen de berichten bij de rest van de inhoud: [`nldd-message`](/componenten/message/) met `variant="plain"`, alle aan de beginkant, onder elkaar in de sectie. Gebruik hier geen [`nldd-messenger`](/componenten/messenger/): daarin scrollen de berichten in een eigen vlak, en hier lees en scrol je ze mee met de pagina.

**De tekst van een bericht is een [`nldd-rich-text`](/componenten/rich-text/) met `spacing="tight"`.** Zo blijven de regeleinden staan die iemand typt. Bij [chat](/patronen/chat/) staat hoe je getypte tekst veilig omzet.

**Het veld staat onder de berichten.** Zo lees je eerst wat er gezegd is, en schrijf je daarna. Het nieuwste bericht staat het dichtst bij het veld. Komt een bericht binnen, dan zet de app het er net boven.

**Een label dat zegt aan wie.** "Bericht aan team Uitvoering" in `accessible-label` en als placeholder zegt wie het leest. Een placeholder als "Typ hier" zegt niets wat het veld niet al zegt.

## Met opmaak

<!-- voorbeeld: MetOpmaak -->

Moet een bericht een lijst, een link of nadruk kunnen bevatten, zet dan een [`nldd-rich-text-editor`](/componenten/rich-text-editor/) in de composer. De editor neemt de plek van het tekstvak in, met een werkbalk erboven en de knoppen eronder. De composer maakt hem `embedded`, zet `enter-sends` aan en geeft hem zijn label en placeholder. Houd de werkbalk kort: de opmaak die een bericht nodig heeft, niet alles wat de editor kan. Wat niet past, gaat vanzelf in "Meer". De waarde van de composer is dan Markdown: zet die om met een Markdown-renderer en haal de HTML door een sanitizer voor je hem toont.

## Toegankelijkheid

Wat je gratis krijgt: het label en de placeholder op het tekstvak of de editor, de sneltoets in de tooltip van de verstuurknop, en een veld dat zijn focusring alleen toont als de tekst focus heeft.

Wat jij nog moet doen: een `accessible-label` op de composer die zegt aan wie het bericht gaat, en een kop boven de berichten zodat iemand er met een schermlezer naartoe kan springen.

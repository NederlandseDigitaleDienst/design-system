# Bericht sturen

Een bericht sturen gebruik je als iemand op een pagina iets kort moet kunnen zeggen tegen een ander: een reactie aan de behandelaar van een aanvraag, een vraag over een dossier, een opmerking bij een stuk. De berichten staan op de pagina van waar ze over gaan, met het veld eronder. Gaat het gesprek snel heen en weer, gebruik dan een [chat](/patronen/chat/), die ook als blok op een pagina past.

## Compositie

```
nldd-page
  └─ nldd-simple-section
       ├─ nldd-title               slot="header", waar het over gaat
       ├─ nldd-title               heading-level="2", "Berichten"
       ├─ nldd-spacer              size="16"
       ├─ nldd-message-list        variant="plain", no-scroll
       │    └─ nldd-message        een per bericht
       ├─ nldd-spacer              size="24"
       └─ nldd-message-composer
            └─ nldd-rich-text-editor    alleen als opmaak nodig is
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Een eenvoudig veld, tenzij opmaak echt nodig is.** De [`nldd-message-composer`](/componenten/message-composer/) heeft een eigen tekstvak dat meegroeit. Dat is genoeg voor de meeste berichten.

**De berichten zijn `plain`, in een lijst die niet zelf scrolt.** Op een pagina die over iets anders gaat, horen de berichten bij de rest van de inhoud: alle aan de beginkant, onder elkaar in de sectie. Een [`nldd-message-list`](/componenten/message-list/) met `no-scroll` groeit met zijn berichten en laat het scrollen aan de pagina, maar groepeert ze wel: twee berichten van dezelfde persoon kort na elkaar lezen als één. Met `variant="plain"` op de lijst hoeft het niet op elk bericht. Gebruik hier geen [`nldd-messenger`](/componenten/messenger/): daarin scrollen de berichten in een eigen vlak, en hier lees en scrol je ze mee met de pagina.

**De tekst van een bericht is een [`nldd-rich-text`](/componenten/rich-text/).** Zo blijven de regeleinden staan die iemand typt. Bij [chat](/patronen/chat/) staat hoe je getypte tekst veilig omzet.

**Het veld staat onder de berichten.** Zo lees je eerst wat er gezegd is, en schrijf je daarna. Het nieuwste bericht staat het dichtst bij het veld. Komt een bericht binnen, dan zet de app het achteraan in de lijst.

**Een label dat zegt aan wie.** "Bericht aan team Uitvoering" in `accessible-label` en als placeholder zegt wie het leest. Een placeholder als "Typ hier" zegt niets wat het veld niet al zegt.

## Met opmaak

<!-- voorbeeld: MetOpmaak -->

Moet een bericht een lijst, een link of nadruk kunnen bevatten, zet dan een [`nldd-rich-text-editor`](/componenten/rich-text-editor/) in de composer. Houd de werkbalk kort: de opmaak die een bericht nodig heeft, niet alles wat de editor kan. De waarde van de composer is dan Markdown: zet die om met een Markdown-renderer en haal de HTML door een sanitizer voor je hem toont.

## Toegankelijkheid

Wat je gratis krijgt: het label en de placeholder op het tekstvak of de editor, de sneltoets in de tooltip van de verstuurknop, en een nieuw bericht van een ander dat een schermlezer één keer hoort.

Wat jij nog moet doen: een `accessible-label` op de composer die zegt aan wie het bericht gaat, en een kop boven de berichten zodat iemand er met een schermlezer naartoe kan springen.

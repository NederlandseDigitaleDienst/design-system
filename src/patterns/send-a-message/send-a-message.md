# Bericht sturen

Een bericht sturen gebruik je als iemand op een pagina iets kort moet kunnen zeggen tegen een ander: een reactie aan de behandelaar van een aanvraag, een vraag over een dossier, een opmerking bij een stuk. De berichten staan op de pagina van waar ze over gaan, met het veld eronder. Gaat het gesprek snel heen en weer, gebruik dan een [chat](/patronen/chat/), die ook als blok op een pagina past.

## Compositie

```
nldd-shell
  └─ nldd-page
       └─ nldd-simple-section
            ├─ nldd-title               slot="header", waar het over gaat
            ├─ nldd-title               heading-level="2", "Berichten"
            ├─ nldd-spacer              size="16"
            ├─ nldd-message-list        variant="plain", no-scroll, no-avatars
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

**Begin een gesprek op de pagina waar het over gaat.** Een vraag over een aanvraag stel je op de pagina van die aanvraag. Op een algemene contactpagina denkt iemand aan algemene vragen. Na het versturen staat het bericht in de lijst, zonder pagina "Gelukt" ertussen: wie zijn bericht niet terugziet, stuurt het nog een keer. Zeg erbij wanneer er antwoord komt, in een tekst boven de berichten of in een eerste bericht van de organisatie.

**Een eenvoudig veld, tenzij opmaak echt nodig is.** De [`nldd-message-composer`](/componenten/message-composer/) heeft een eigen tekstvak dat meegroeit. Dat is genoeg voor de meeste berichten.

**De berichten zijn `plain`, in een lijst die niet zelf scrolt.** Op een pagina die over iets anders gaat, horen de berichten bij de rest van de inhoud: alle aan de beginkant, onder elkaar in de sectie. Een [`nldd-message-list`](/componenten/message-list/) met `no-scroll` groeit met zijn berichten en laat het scrollen aan de pagina, maar groepeert ze wel: twee berichten van dezelfde persoon kort na elkaar lezen als één. Met `variant="plain"` op de lijst hoeft het niet op elk bericht. Gebruik hier geen [`nldd-messenger`](/componenten/messenger/): daarin scrollen de berichten in een eigen vlak, en hier lees en scrol je ze mee met de pagina.

**De tekst van een bericht is een [`nldd-rich-text`](/componenten/rich-text/).** Zo blijven de regeleinden staan die iemand typt. Bij [chat](/patronen/chat/) staat hoe je getypte tekst veilig omzet, ook als het Markdown is.

**Het veld staat onder de berichten.** Zo lees je eerst wat er gezegd is, en schrijf je daarna. Het nieuwste bericht staat het dichtst bij het veld. Komt een bericht binnen, dan zet de app het achteraan in de lijst.

**Een bestand gaat mee als het bij het bericht hoort.** Vraagt de ander om iets dat je laat zien, zoals een foto van het dak, zet dan `attachable` op de composer: wat iemand kiest, sleept of plakt, staat boven de tekst en gaat met het bericht mee. Gaat het gesprek alleen over tekst, laat het dan weg. Hoe je uploadt en een foto een `alt` geeft, staat bij [chat](/patronen/chat/#bestanden-en-fotos).

**Een label dat zegt aan wie.** "Bericht aan team Uitvoering" in `accessible-label` en als placeholder zegt wie het leest. Een placeholder als "Typ hier" zegt niets wat het veld niet al zegt.

## Met opmaak

<!-- voorbeeld: MetOpmaak -->

Moet een bericht een lijst, een link of nadruk kunnen bevatten, zet dan een [`nldd-rich-text-editor`](/componenten/rich-text-editor/) in de composer, en de werkbalk met de opmaak in `slot="formatting-toolbar"` van de composer. De waarde van de composer is dan Markdown, met `==tekst==` voor gemarkeerde tekst: leest je renderer dat niet, zet dan `no-text-highlight` op de editor. Houd de werkbalk kort: de opmaak die een bericht nodig heeft, niet alles wat de editor kan. Zet `no-collapse` op de composer: hier staat hij niet onderaan een messenger, dus een composer die bij focus openklapt, groeit naar beneden en duwt weg wat eronder staat.

## Toegankelijkheid

Wat je gratis krijgt: het label en de placeholder op het tekstvak of de editor, de sneltoets in de tooltip van de verstuurknop, en een nieuw bericht van een ander dat een schermlezer één keer hoort.

Wat jij nog moet doen: een `accessible-label` op de composer die zegt aan wie het bericht gaat, een kop boven de berichten zodat iemand er met een schermlezer naartoe kan springen, en `describable` op een foto die iemand toevoegt en de `alt` die hij schrijft op de foto in het bericht.

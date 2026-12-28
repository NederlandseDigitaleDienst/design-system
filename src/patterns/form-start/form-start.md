# Start

Elk formulier begint met wat het doet, wat iemand nodig heeft en, na inloggen, wat je al weet. Zo ziet iemand voor de eerste vraag of die eraan kan beginnen. De start staat bovenaan de eerste pagina, in welke vorm het [formulier](/patronen/form/) ook is.

## Compositie

```
nldd-simple-section
  ├─ nldd-title                        slot="header", heading-level="1": de naam van het formulier,
  │                                    met als supporting-text wat het doet en hoe lang het duurt
  ├─ nldd-title                        "Wat je nodig hebt", heading-level="2"
  ├─ nldd-rich-text
  │    ├─ ul                           wat iemand bij de hand moet hebben
  │    └─ p                            aan welke eisen iemand moet voldoen
  ├─ nldd-title                        "Dit weten we van je", heading-level="2", alleen na inloggen
  ├─ nldd-text                         waar de gegevens vandaan komen,
  │                                    en wat iemand doet als ze niet kloppen
  ├─ nldd-list                         appearance="box-tinted"
  │    └─ nldd-list-item               per gegeven, zonder href: vanaf md het label links
  │                                    en de waarde rechts, op sm het label als overline
  └─ nldd-form                         begint met de eerste vraag
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Zeg vooraf wat iemand nodig heeft.** Wie halverwege een offerte moet gaan zoeken, komt niet altijd terug. Zet het in een lijst, zodat iemand die kan afvinken. Een eis waar je niets voor hoeft te pakken, zoals "een woning waar je zelf woont", staat eronder als zin. Vraagt het formulier er toch naar, laat hem hier dan weg. Zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#invoer-en-formulieren).

**Zeg onder de titel wat het formulier doet en hoe lang het duurt.** Eén of twee zinnen is genoeg. Noem alleen een tijd die je hebt gemeten.

**Laat wat je al weet zien als tekst.** Een ingevuld veld lijkt een vraag, en dan gaat iemand het overtypen. Gebruik dezelfde rijen als in de [samenvatting](/patronen/form-summary/), maar zonder link en potlood: iemand wijzigt deze gegevens niet in het formulier.

**Zeg waar de gegevens vandaan komen, en wat iemand doet als ze niet kloppen.** Zet dat boven de gegevens. Komen ze uit meer bronnen, maak dan een groep per bron. Iemand ziet dan per groep waar die iets kan laten aanpassen.

**Zet de eerste vraag op dezelfde pagina.** Een aparte pagina "Voordat je begint" vraagt niets en kost een klik. In een formulier met stappen staat de start boven de eerste stap. Hij telt zelf niet als stap.

**Zet de start boven het formulier, niet erin.** Er staat niets in dat iemand invult of verstuurt. Het [`nldd-form`](/componenten/form/) begint met de eerste vraag.

## Zonder inloggen

Is iemand niet ingelogd, dan weet je nog niets en is de start korter:

<!-- voorbeeld: ZonderInloggen -->

**Laat "Dit weten we van je" weg.** Vraag de gegevens op de plek waar ze in het formulier horen.

## Toegankelijkheid

Geef de lijst met wat je al weet een `accessible-label` met dezelfde tekst als de kop erboven.

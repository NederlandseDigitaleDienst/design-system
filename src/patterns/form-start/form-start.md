# Start

Het begin van elk formulier: wat het formulier doet, wat iemand nodig heeft om het af te ronden en, na inloggen, wat je al weet. Zo ziet iemand voor de eerste vraag of die eraan kan beginnen. Het staat bovenaan de eerste pagina, in welke vorm het [formulier](/patronen/form/) ook is.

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

**Zeg vooraf wat iemand nodig heeft.** Wie halverwege een offerte of een IBAN moet gaan zoeken, verlaat het formulier en komt niet altijd terug, zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#invoer-en-formulieren). Noem het in een lijst, zodat iemand hem kan afvinken. Een eis die niet bij de hand te houden is, zoals "een woning waar je zelf woont", staat eronder als zin.

**Noem het hier alleen.** Het IBAN zelf vraag je op de plek waar het in het formulier hoort, niet bij de start. En een eis die het formulier toch vraagt, zoals of iemand eigenaar is, hoeft niet in de lijst.

**Zeg onder de titel wat het formulier doet en hoe lang het duurt.** In de `supporting-text` van de [`nldd-title`](/componenten/title/), in één of twee zinnen. Noem alleen een tijd die je hebt gemeten.

**Laat zien wat je al weet, als tekst.** Een ingevuld veld ziet eruit als een vraag, en dan gaat iemand het controleren of overtypen, zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#invoer-en-formulieren). Zet de gegevens in een [`nldd-list`](/componenten/list/) met `appearance="box-tinted"`, met dezelfde rijen als de [samenvatting](/patronen/form-summary/): vanaf md het label links in secondary en de waarde rechts, op sm het label als overline boven de waarde. Zo ziet iemand aan het eind dezelfde vorm terug. Alleen de link en het potlood vallen weg, want wat je al weet, wijzigt iemand niet in het formulier.

**Zeg boven de gegevens waar ze vandaan komen, en wat iemand doet als ze niet kloppen.** De bron bepaalt hoe iemand de gegevens leest, en waar die heen gaat als er iets niet klopt. Het is dus de inleiding van de lijst, in gewone tekst, en geen voetnoot eronder. Kan iemand de gegevens niet in het formulier wijzigen, noem dan waar het wel kan.

**Komen de gegevens uit meer bronnen, maak dan een groep per bron.** Elke groep krijgt een [`nldd-title`](/componenten/title/) met `heading-level="3"` en de bron, de zin met de uitweg en een lijst met alleen wat uit die bron komt. Zo hoeft niemand per regel uit te zoeken waar die iets moet laten aanpassen. Mag iemand een ander gegeven opgeven, zoals een postadres, dan is dat een eigen vraag verderop, zie [adres](/patronen/form-address/).

**De start staat boven het formulier, niet erin.** Er staat niets in dat iemand invult of verstuurt: wat je al weet, heeft je dienst al. Zo begint elk [`nldd-form`](/componenten/form/) met zijn eerste vraag, in welke vorm ook, en lijnt een `label-alignment` op het formulier de gegevens niet uit met de velden.

**De eerste vraag staat op dezelfde pagina.** Een eigen pagina "Voordat je begint" vraagt niets en kost een klik. In een formulier met stappen staat de start op de eerste stap, en de kop van die stap komt eronder, zoals "Je woning" hier. De start telt niet als stap in de [`nldd-step-bar`](/componenten/step-bar/) of de zijbalk.

## Zonder inloggen

Is iemand niet ingelogd, dan weet je nog niets en is de start korter:

<!-- voorbeeld: ZonderInloggen -->

**Zonder inloggen valt "Dit weten we van je" weg.** De rest blijft gelijk. Vraag de gegevens dan op de plek waar ze in het formulier horen.

## Toegankelijkheid

Wat de componenten zelf regelen: de lijst in `nldd-rich-text` blijft een lijst, dus een schermlezer noemt het aantal punten. De `nldd-list` met wat je al weet krijgt zijn naam van `accessible-label`.

Wat jij nog moet doen: geef de lijst met wat je al weet een `accessible-label` met dezelfde tekst als de kop erboven.

# Naslag bij een upgrade

Hoort bij [`nldd-design-upgrade`](SKILL.md): wat je opzoekt als een stap daar meer vraagt.

## Het versienummer waarschuwt, de changelog vertelt

Zolang de major 0 is, geeft een breaking change een nieuwe minor en is elke andere release een patch: `feat`, `fix`, `refactor` en `docs`. Zo leest npm het ook: `^0.9.0` neemt 0.9.x mee, maar niet 0.10.0. Een breaking change komt dus nooit ongevraagd binnen; die haal je zelf op door de minor te verhogen.

Dat geldt vanaf 0.9.0. Daarvoor kwam alles uit als patch, ook een breaking change: `0.8.80` naar `0.8.90` ziet eruit als tien onschuldige patches en kan een verwijderd attribuut bevatten.

Een nieuwe minor zegt alleen dát er iets breekt, niet wat. Gebruik daarom de changelog van de doelversie als je upgradepad: `https://github.com/NederlandseDigitaleDienst/design-system/blob/v<doelversie>/CHANGELOG.md`. Die bevat elke versie tot en met je doel. [`changelog.md`](../nldd-design/changelog.md) in deze skill hoort bij de versie van de plugin, en die kan ouder zijn dan je doel.

## Waar de versie staat

De opdracht hoogt de versie op waar hij zeker weet dat het die van het pakket is: de naam als sleutel in JSON, een adres of opdracht met `@nldd/design-system@<versie>` erin, het adres van de tarball, en een eigen JSON-bestand dat de versie vastlegt. Staat er een hash bij, dan gaat de versie alleen omhoog als dat de hash van het pakket is, en krijgt hij die van de nieuwe versie. Een adres in een tag met `integrity` laat hij staan, want dat is de hash van één bestand. Onder "Wat al gedaan is" in het verslag staat elke plek, en onder "De versie" wat hij liet staan: een bereik als `>=0.13`, `workspace:*` of een tag is een keuze van het project.

Zoek daarna zelf nog één keer op het oude versienummer door de repository. Een versie in een Dockerfile, in een variabele van een workflow of in lopende tekst herkent de opdracht niet. Staat de versie op meer plekken, dan vergelijkt de build ze vaak en weigert hij als ze verschillen.

## Waar de linter niet komt

De linter leest sjablonen, componenten en strings in Python en JavaScript. Dit ziet hij niet of maar half:

- **Voorbeelden in Markdown.** `nldd upgrade` leest in elk Markdown-bestand de markup die een pagina rendert. Een codeblok is documentatie en slaat hij over, omdat daar ook voorbeelden staan die bewust fout zijn. Noem het bestand om ook die te lezen: `nldd lint docs/index.md`. Een gewone `nldd lint` leest Markdown alleen als je het noemt.
- **Markup in een string van een taal zonder lezer**, zoals PHP, Ruby of Go. Python en JavaScript leest hij: elke string met een component erin, met `{naam}`, `${naam}` en `%s` als ingevulde waarde. Een string met een quote achter een backslash leest hij ook, alleen schrijft `--fix` daar niets. Een rauwe string in Python (`r'…'`) met zo'n quote slaat hij over, en dat meldt hij als `file-not-read`.
- **Wat over meer strings of bestanden verdeeld is.** Van een element dat in de ene string opent en in de andere sluit, beoordeelt hij alleen de attributen.
- **Wat pas bij het bouwen ontstaat.** Lint daarom ook de gebouwde site: `nldd lint <buildmap>`. Daar staat alle markup bij elkaar, waar hij ook vandaan kwam.

Een bevinding in de gebouwde site wijst naar een pagina, niet naar de bron. Zoek het element terug in de repository en herstel het daar.

In een app met React, Vue of een ander framework komt er een vierde plek bij: **wat een expressie of een variabele invult**. De linter ziet `{naam}` als inhoud en `color={kleur}` als waarde, en kan geen van beide beoordelen. Hij meldt dan niets, ook als het fout is. Een app hield na `lint --fix` 13 bevindingen over en had ruim 300 keer tekst in een `nldd-text` via een expressie, die sinds 0.25.0 in een `<p>` of `<span>` hoort. Twee dingen vinden dat wel.

**De compiler.** Het pakket levert getypeerde elementen: `import '@nldd/design-system/react'` of `'@nldd/design-system/vue'`. Een waarde die niet meer bestaat is dan een typefout, ook als ze uit een variabele komt. Draai je typecontrole direct na het ophogen van de versie.

**De draaiende pagina.** `nldd lint --url` opent je app in een browser en leest de pagina zoals ze daar staat, met dezelfde regels en dezelfde uitvoer als op de bron:

```sh
npx @nldd/design-system@<doelversie> lint --url http://localhost:5173 / /aanvragen /instellingen
```

Met `--crawl` volgt hij ook de links naar pagina's van dezelfde site. Een bevinding wijst naar een regel in wat de browser heeft gebouwd, met het element erbij. In een dev-build van React of Vue staat er ook welk onderdeel van je app het tekende, en daar zoek je in de bron. `--statistics` geeft een telling per regel. Die telt wat er getekend is: één regel in een rij van een lijst telt voor elke rij mee. Staat je app achter een inlog, geef dan een opgeslagen sessie mee met `--storage-state`. De opdracht heeft Playwright met Chromium nodig, in je project of met `--playwright <module>`.

Een pagina die een 404 geeft, niet laadt of een script mist, telt niet als gecontroleerd: de opdracht noemt haar en eindigt met exitcode 1. De groep `pure` draait hier niet, want op de pagina staat ook wat de componenten zelf schrijven.

`nldd upgrade --url` doet hetzelfde en zet de uitkomst in het verslag.

Een eventnaam die via een eigen functie loopt, zoals een hook `useEvent(ref, naam, toon)` met de naam als tekst, vindt de linter als de naam van die functie over events gaat. Hij meldt het en herstelt het niet, want hij kan niet zien of je functie luistert of verstuurt. Heet je functie anders, zoek dan zelf op de oude namen.

## De linter in je eigen CI

Draait je project `nldd lint` van de vastgepinde versie, dan krijg je met de upgrade ook de regels van elke versie ertussen. Dat zijn bevindingen over markup die al zo stond, naast wat de upgrade breekt. Los ze op, of neem ze bewust op in de baseline met `--update-baseline`. Een fout (`error`) los je op: die zegt dat iets niet werkt.

De linter herkent de gebundelde scripts van het designsysteem, waar een build ze ook neerzet. Tot en met 0.34.0 deed hij dat alleen in een map die `dist` of `build` heet. Lint je project met zo'n versie in de buildmap zelf, of heet die map anders, dan meldt hij de stijlen van de componenten als overschrijvingen van jou. Een `"exclude"` in `.nldd-lint.json` voor de map met de bundel was daar het antwoord op, en kan na deze upgrade weg.

## Voor en na vergelijken

`nldd compare` opent elke pagina van beide versies op 1280 en op 390 pixels breed. Per pagina die verschilt schrijft hij één beeld, met voor en na naast elkaar. Met `--label-before <oude versie> --label-after <nieuwe versie>` staan de versies erboven. Geef je geen paden, dan zijn het alle pagina's van twee gebouwde sites, of precies de twee adressen van draaiende. Een pad hoort onder het adres dat je geeft: met `http://localhost:5173/oud/` en `/over/` opent hij `/oud/over/`. Een venster of een menu fotografeert hij pas als je erbij zegt waar hij op klikt, als selector van Playwright: `'/berichten -> text=Bericht van Anna'`. Neem de vensters mee waarin je iets veranderde.

Inhoud die alleen lager op de pagina kwam te staan, telt niet. Een pagina is pas gelijk als elke pixel dezelfde kleur heeft, op een verschil na dat je niet ziet (4 van de 255 per kleurkanaal). Scrolt de app binnen de pagina, zoals in een `nldd-shell`, dan staat ook de rest op het beeld.

Lees ook wat er níet vergeleken is. Het verslag noemt een pagina die niet laadde, een script of stylesheet dat ontbrak, een pagina die naar een andere leidde (een inlog bijvoorbeeld), een pagina zonder één component (een app waarvan de backend niet draait, bijvoorbeeld), en een pagina die maar één van de twee versies heeft. Kon hij niets vergelijken, dan eindigt de opdracht met exitcode 1.

## Wat er stil misgaat

Componenten waarschuwen in een dev-build over een verkeerde compositie, maar een onbekend attribuut, een verdwenen CSS-variabele en een verwijderd slot zien ze niet. Inhoud met `slot="indicator"` verdwijnt bijvoorbeeld stil, sinds die slot van `nldd-activity-indicator` weg is.

- **Hernoemde CSS-variabelen zijn de meest gemiste val.** Je eigen CSS verwijst dan naar een naam die niet meer bestaat, zonder foutmelding: de declaratie valt gewoon weg. `nldd lint` vangt dit voor `--primitives-*`, `--semantics-*`, `--components-*` en de `--context-*`-variabelen met een default (`token-not-found`) en noemt de opvolger als die er is. De changelog zet zo'n token onder `Breaking`. Een `--_*` of `--components-*` hoort niet in je eigen CSS: die zijn van één component en bewegen met dat component mee.
- **Een bestand of import die weg is, meldt `nldd lint` als `package-path-not-found`.** Zoek de oude naam in de changelog: daar staat de nieuwe. Leest je project bestanden uit `dist/components/`, zoek dan een import of het manifest (`custom-elements.json`) die hetzelfde geeft, want die map kan in elke versie anders zijn.
- **Een hernoemd event breekt ook stil.** De listener op de oude naam wordt nooit meer aangeroepen, terwijl het component zijn eigen deel nog doet: een tabbalk kiest zijn tab, maar het paneel wisselt niet. `nldd lint` vangt dit (`event-renamed`) in `addEventListener`, in `@…` en `v-on:` van Vue, Lit en Alpine, in `(…)=` van Angular en in `hx-on`, en `--fix` hernoemt het waar de naam letterlijk staat. Hij vindt de naam ook in een eigen functie die over events gaat, zoals een hook, en hernoemt hem daar als het project die functie definieert en de naam alleen aan `addEventListener` geeft. Een naam die je zelf samenstelt (`addEventListener(prefix + 'change')`) ziet hij niet; zoek daarvoor op de oude namen uit de changelog.
- **Controleer de versie die je echt draait**, niet de versie in `package.json`. Een `^0.8.44` in `package.json` met een lockfile van maanden oud draait iets anders dan je denkt. `npm ls @nldd/design-system` geeft het antwoord.

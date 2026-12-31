---
name: release-update
description: Schrijf het wekelijkse Mattermost-bericht over de releases van het design system, uit CHANGELOG.md. Gebruik bij "/release-update 0.22", "schrijf de release-update", "Mattermost-bericht over de laatste versies" of als iemand vraagt wat er sinds het vorige bericht is uitgekomen. Het argument is de versie van het vorige bericht.
user-invocable: true
---

# Release-update

Schrijft een Nederlands Mattermost-bericht over alle releases sinds het vorige bericht. De bron is `CHANGELOG.md`; de changelog zelf blijft Engels.

## Gebruik

```
/release-update 0.22
```

Het argument is de versie van het vorige bericht. Het nieuwe bericht gaat over alle versieblokken in `CHANGELOG.md` die **boven** die versie staan. Bij `0.22` zijn dat dus 0.23 tot en met de nieuwste. Ontbreekt het argument, vraag dan naar de versie van het vorige bericht; gok hem niet.

## Wanneer

**Eén bericht per week, op donderdag.** Daarin staan alle releases sinds het vorige bericht samen, niet per versie. Alleen een securityfix of een fix voor iets wat in productie stukgaat, gaat meteen.

## Werkwijze

1. Lees `CHANGELOG.md` en neem elk versieblok boven de versie uit het argument. Lees ze helemaal: Highlights, Breaking, Added, Changed en Fixed.
2. Verdeel de punten over de grote punten en de kleine wijzigingen. Groepeer per thema, niet per versie: een onderwerp dat over drie releases verspreid staat, wordt één punt.
3. Schrijf het bericht volgens [Formaat](#formaat) en [Stijl](#stijl). [Zo ziet het eruit](#zo-ziet-het-eruit) laat het geheel zien.
4. Zoek de opgeloste issues, de melders en wie wat bouwde op (zie [Opgeloste issues](#opgeloste-issues) en [Opening](#opening)).
5. Lever het bericht in één ```markdown-kopieerblok, zonder verslag eromheen. Verandert er daarna iets, geef dan weer het hele bericht. Het bericht noemt mensen bij naam en is voor interne kanalen: zet het niet in deze repository, die is openbaar.

## Formaat

### Kop

```
#### Design system <van> t/m <tot>
```

`<van>` en `<tot>` zijn de eerste en de nieuwste versie in het bericht, zonder patchnummer als dat 0 is (`0.23 t/m 0.25`). Bij één release staat alleen dat versienummer in de kop.

### Opening

Eén of twee zinnen onder de kop, alleen als er iets te zeggen is:

- **Een aanleiding**, zoals een feestdag of de laatste release van het jaar. Een uitroepteken en een emoji mogen hier.
- **Dank aan wie iets groots bouwde**, met wat het was: "Met dank aan <naam>, die het automatisch upgraden bouwde." Dat staat hier en niet onderaan, want daar valt het weg. Een kleine bijdrage noem je niet, en wie het bericht plaatst, bedankt zichzelf niet.

Kijk per commit na wie iets bouwde, met `gh api --paginate repos/NederlandseDigitaleDienst/design-system/pulls/<nummer>/commits`. De naam boven een pull request en de auteur van de squash-commit zeggen het niet: er kan werk van meer mensen in zitten.

### Grote punten

Direct onder de opening, zonder kopje, in deze volgorde:

1. **Nieuwe componenten.** De tag vet in backticks, en in een zin of twee wat het doet.
2. **De highlights**, gegroepeerd per thema. Elk punt begint met een vette kern en legt daarna in een zin of twee uit wat je ermee kunt. Iets dat het hele pakket raakt, zoals het laden op de server of de linter, hoort hier.
3. **Iconen**, als één geteld punt met alle namen op alfabet: "**3 nieuwe iconen**: …". Zijn er ook bestaande iconen hertekend, dan komen die erachter, ook geteld: "**3 nieuwe en 2 hertekende iconen**: … Hertekend zijn …". Tel met `git diff --name-status -M v<vorige> v<nieuwste> -- src/components/content/icon/icons`: `A` is nieuw, `M` is hertekend. Een icoon dat in deze reeks nieuw is en daarna is hertekend, telt alleen als nieuw. Zijn alle bestanden herschreven zonder dat de tekening veranderde, tel die dan niet mee.
4. **Toegankelijkheidsverbeteringen**, als één geteld punt: "**4 toegankelijkheidsverbeteringen**: …". Niet "fixes", want niet alles was stuk. Tel alles wat iets oplost voor hulptechnologie, toetsenbord, zoom of contrast, ook als het onder Changed of Fixed staat. Die punten komen dan niet ook nog bij de kleine wijzigingen.
5. **Opgeloste issues**, altijd als laatste.

### Opgeloste issues

Het aantal en de nummers, oplopend en elk met een link, met daarachter dank aan de melders:

```
- **3 issues opgelost**: [#525](https://github.com/NederlandseDigitaleDienst/design-system/issues/525), [#549](…) en [#550](…). Dank voor het melden, <naam>, <naam> en <naam>!
```

- Neem de issues over uit de regels "issues closed" in de changelog, en vul aan met `gh issue list --state closed --limit 300 --json number,title,closedAt,stateReason,author`: niet elke release heeft zo'n regel. Tel alles wat na de release van het vorige bericht en tot en met de nieuwste is opgelost.
- Alleen `COMPLETED` telt. Een duplicaat, een issue dat niet gepland is en een pull request tellen niet mee.
- De melders staan met hun voornaam, wie het meest meldde eerst. Een bot of app en wie het bericht plaatst noem je niet. In de changelog staan geen melders, in dit bericht wel.
- Geen issues opgelost, dan geen regel.

### Kleine wijzigingen

Onder het kopje **Kleine wijzigingen**: één regel per component, op alfabet, met de tag vet in backticks en een dubbele punt: `- **\`nldd-tag\`**: …`. Meerdere kleine punten van één component komen samen in één regel. Twee componenten met dezelfde wijziging mogen één regel delen (`**\`nldd-date-field\` en \`nldd-time-field\`**`).

Interne wijzigingen die een consument niet merkt (tests, build, refactors zonder gevolg) laat je weg.

### Upgradeblok

Alleen als er een brekende release in de reeks zit: een minor-bump, zoals 0.24 naar 0.25. Bij alleen patches valt het blok weg, want dan is er niets te migreren. Zo zegt het blok ook iets: staat het er, dan moet je iets doen.

Het staat onderaan, direct boven de changelog-link, en is positief geformuleerd. Gebruik geen woorden als "breken" of "stukgaan". Letterlijk:

```
**Automatisch upgraden? Meld je aan bij de vloot.** Je krijgt dan na een release vanzelf een pull request met de nieuwe versie, de zekere fixes en een lijst van wat er nog te doen is. Een agent kan die lijst eerst voor je afwerken. [Meld je openbare repository aan](https://github.com/NederlandseDigitaleDienst/design-system-fleet#aanmelden), of zet de action in [je eigen workflow](https://design.digitaledienst.overheid.nl/handleidingen/upgraden/) als hij besloten is.

Liever met de hand? Dit doet dezelfde upgrade in je project:
`npx @nldd/design-system@<nieuwste> upgrade`
```

`<nieuwste>` is het volledige versienummer van de nieuwste release (`0.25.0`). Automatisch upgraden staat voorop, want wie zich aanmeldt krijgt elke volgende release vanzelf.

### Afsluiting

Altijd als laatste regel:

```
[Volledige changelog](https://github.com/NederlandseDigitaleDienst/design-system/blob/main/CHANGELOG.md)
```

## Stijl

- Nederlands, kort: één zin of twee per punt. Een kleine wijziging is één zin, zonder uitleg.
- De vette kern is een hele bewering die op zichzelf klopt, geen onderwerp: "**Een geselecteerd item heeft een rand en een lichte tint**", niet "**Selectie**". Wie alleen de vette tekst leest, weet wat er nieuw is.
- De zin erna zegt wat je eraan hebt of wat je ervan merkt. Is iets anders dan voorheen, zeg dan ook wat hetzelfde blijft of hoe je het oude gedrag terugkrijgt.
- Tegenwoordige tijd, met het component als onderwerp: "`nldd-menu` sluit nu met Escape", niet "Er is toegevoegd dat".
- Gewone woorden. Geen reclametaal ("krachtig", "naadloos") en geen Engelse zinnen uit de changelog letterlijk vertaald.
- Zes tot twaalf grote punten. Zijn het er meer, voeg dan samen per thema of zet de kleinste bij de kleine wijzigingen.
- Geen gedachtestreep. Een uitroepteken alleen in de opening en bij de dank aan de melders.
- Schrijf wat iemand ermee kan, niet hoe het gebouwd is. Een tag, attribuut of commando staat in backticks.
- Heb je de gebruikersskill `schrijfstijl`, lees hem dan voordat je schrijft.

## Zo ziet het eruit

Een ingekort bericht met verzonnen versies en nummers. Neem de opbouw en de toon over, niet de inhoud.

```
#### Design system 0.12 t/m 0.14

Met dank aan <naam>, die `nldd compare` bouwde.

- **`nldd-file-field` is een nieuw component voor het kiezen van bestanden.** Je sleept een bestand erin of kiest het met de knop, en het veld zegt zelf wat er niet past.
- **`nldd compare` laat zien wat een upgrade in beeld verandert.** Hij fotografeert twee versies van je site en omlijnt elk component dat anders is.
- **Een tip blijft staan tot de app hem sluit.** Wil je dat een klik ernaast hem sluit, zet dan `light-dismiss`.
- **3 nieuwe iconen**: `bicycle`, `bus` en `train`.
- **2 toegankelijkheidsverbeteringen**. Een schermlezer hoort de actieve optie in een keuzelijst, en Tab blijft in een open popover.
- **2 issues opgelost**: [#101](https://github.com/NederlandseDigitaleDienst/design-system/issues/101) en [#102](https://github.com/NederlandseDigitaleDienst/design-system/issues/102). Dank voor het melden, <naam> en <naam>!

**Kleine wijzigingen**
- **`nldd-date-picker`**: vandaag heeft een dunne, neutrale rand.
- **`nldd-dropdown`**: is in een `nldd-form-field-row` zo breed als zijn langste optie.

(hier het upgradeblok, als er een minor-bump in de reeks zit)

[Volledige changelog](https://github.com/NederlandseDigitaleDienst/design-system/blob/main/CHANGELOG.md)
```

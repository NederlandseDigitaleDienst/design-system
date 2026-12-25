---
name: nldd-design-upgrade
description: "Verhoog de versie van @nldd/design-system in een bestaande applicatie: lees het upgradepad uit de changelog, vind de breaking changes en pas ze toe, met `nldd upgrade` voor wat zeker is. Ook om de pull request van de upgrade-action af te maken. Triggers: 'nldd upgrade', 'upgraden naar een nieuwe versie', 'maak deze upgrade-PR af', 'werk de lijst van de upgrade af', 'nldd bijwerken', 'nldd-versie verhogen', 'wat is er veranderd sinds versie x', 'npm update @nldd/design-system', een afhankelijkheid die een paar versies achterloopt. Voor een nieuwe app bouwen: nldd-design-build. Voor een frontend die nog niet op dit designsysteem zit: nldd-design-migrate."
metadata:
  type: reference
---

# Een bestaande applicatie naar een nieuwere versie brengen

Voor een applicatie die al op `@nldd/design-system` draait. Een nieuwe app bouw je met [`nldd-design-build`](../nldd-design-build/SKILL.md), een frontend die er nog niet op zit zet je om met [`nldd-design-migrate`](../nldd-design-migrate/SKILL.md).

**Het doel:** na de upgrade ziet elke pagina eruit en werkt ze zoals ervoor, behalve waar het designsysteem bewust iets veranderde. Wat een upgrade breekt, geeft geen foutmelding: een attribuut, slot, event of CSS-variabele die niet meer bestaat, doet gewoon niets. Een groene linter is daarom niet genoeg. Je leest ook de brekende wijzigingen, en je kijkt.

## Werkwijze

### 1. Laat de opdracht het zekere deel doen

```sh
npx @nldd/design-system@<doelversie> upgrade --install full --report upgrade.md
```

De opdracht upgradet naar zijn eigen versie. Zoek de nieuwste op met `npm view @nldd/design-system version`, kies er één, en gebruik die in elke stap. Hij hoogt de versie op, herschrijft de lockfile, past elke fix toe die zeker is en schrijft de rest in `upgrade.md`. Nog een keer draaien mag altijd. Geef dan `--from <oude versie>` mee: het project staat al op de nieuwe, en zonder die optie mist het verslag de brekende wijzigingen.

Met `--install full` installeert hij ook, zonder scripts van afhankelijkheden. In een app met React en TypeScript levert dat meer op: met de typen van het project weet de linter dat `{rij.label}` tekst is.

Heeft het project een eigen bestand met de typen van de elementen, genereer dat nu opnieuw. Het script ervoor staat in `package.json` of `scripts/`. Draai daarna de typecontrole: die vindt ook een oude waarde die uit een variabele komt.

### 2. Werk de lijst af

| Deel van het verslag | Wat je doet |
|---|---|
| Nog te doen | Los elke fout op, en alles wat niet meer bestaat. Vraagt een waarschuwing om een ontwerpkeuze, los hem dan op of laat hem staan en noem hem in de pull request |
| Niet gelezen | De linter kan het bestand niet lezen. Zoek er zelf op de oude namen |
| Niet te beslissen in de bron | De inhoud komt uit een variabele of een onderdeel van de app. Kijk wat daar rendert: tekst hoort in zijn eigen element, een element mag blijven |
| Workarounds | Het issue is opgelost. Gebruik het component zoals het nu is, en kijk na of dat dekt wat de workaround deed |
| Stond er al | Hoort niet bij deze upgrade. Zie [de linter in je eigen CI](naslag.md#de-linter-in-je-eigen-ci) |

Loop ook na wat de opdracht zelf aanpaste. Een fix zet losse tekst in een `<p>`; een aantal, een datum of een bijschrift in een regel krijgt een `<span>`.

### 3. Zoek wat de linter niet ziet

Lees elke brekende wijziging in het verslag, onder "Achtergrond". Een wijziging met een vakje vindt geen enkele regel, dus die plek vind je alleen door te zoeken. Zoek bij elke wijziging die je app raakt op de oude naam, in het hele project:

- scripts die een attribuut, property of slot zetten of weghalen (`setAttribute`, `removeAttribute`, `querySelector`);
- je eigen CSS, met selectors op een component of een token dat weg is;
- eventnamen die je zelf samenstelt;
- het oude versienummer, in een Dockerfile, een workflow of lopende tekst.

Een andere maat of ander gedrag heeft vaak geen lintregel en staat alleen in de changelog. Wat de linter wel en niet leest, staat in [naslag](naslag.md#waar-de-linter-niet-komt).

Lees daarna de draaiende app, als die er is. Daar staat ook wat een expressie of variabele invult:

```sh
npx @nldd/design-system@<doelversie> upgrade --url http://localhost:5173 --crawl --report upgrade.md
```

### 4. Draai de controles van het project

Draai wat de CI op een pull request draait: de build, de tests, de linters. Wat nu faalt en eerst slaagde, komt door de upgrade.

Heeft de controle ongelijk en klopt de site, pas dan de controle aan. Wat het project uitlevert, en hoe, verandert daar niet voor.

### 5. Kijk

```sh
npx @nldd/design-system@<doelversie> compare <map of adres voor> <map of adres na> --out beelden --report beelden/compare.md
```

Bouw de site op de oude en op de nieuwe stand, of draai twee dev-servers naast elkaar. De opdracht fotografeert elke pagina op twee breedtes en omlijnt wat veranderde. Hij heeft Playwright met Chromium nodig.

| Kleur | Betekenis | Meestal |
|---|---|---|
| Rood | niet meer getekend | een fout uit de upgrade |
| Blauw | even groot, ziet er anders uit | een fout uit de upgrade, of een andere stijl |
| Roze | andere maat | een bewuste wijziging in het designsysteem |
| Groen | nieuw getekend | een element dat je zelf toevoegde |
| Grijs | andere pixels buiten een element | je eigen inhoud of CSS |

Verklaar elk soort verschil met een regel uit de changelog. Lukt dat niet, dan is het een fout.

Een site ging elf minors omhoog met alleen `lint --fix`, en leek klaar. De koppen waren te groot en twee knoppen grijs. Alle vijf de oorzaken stonden in de `Breaking`-secties.

## Kiezen

- **Houd wat de pagina deed.** Een titel die geen kop was, wordt er geen. Wat onder een titel stond, blijft daar.
- **Neem de kleinste wijziging die klopt.** Opruimen hoort in een andere pull request.
- **Controleer of iets bestaat voor je het gebruikt**, in [`reference.md`](../nldd-design/reference.md). Die hoort bij de versie van de plugin, en die kan ouder zijn dan je doel. `nldd lint` van de doelversie is dat nooit.
- **Zet de versie en de aanpassingen in één commit** als een hook of de CI de site bouwt. Met alleen de nieuwe versie is de site kapot.

## Klaar

- Het verslag heeft niets meer onder "Nog te doen" en "Niet gelezen". `nldd upgrade --since <json van de eerste run> --read <doelversie>` leest het project opnieuw zonder iets te veranderen; bewaar de eerste run daarvoor met `--format json`. `--read` zegt dat je de brekende wijzigingen hebt nagelopen, dus geef het pas als dat zo is.
- Elke brekende wijziging die de app raakt, is verwerkt.
- De versie is op elke plek gelijk, en `npm ls @nldd/design-system` noemt hem.
- `nldd lint` van de doelversie vindt niets nieuws, ook niet in de gebouwde site.
- De controles van het project slagen.
- Elk soort verschil tussen voor en na is verklaard.

## In de pull request

Schrijf op wat iemand wil weten voor het mergen, elk in een of twee zinnen:

- wat bezoekers anders zien;
- een keuze die het team ook anders had kunnen maken, en waarom;
- wat je met de hand veranderde in een script, een controle of een configuratie;
- wat nog faalt, en wat het team dan moet doen.

Wat slaagde en hoe je werkte, laat je weg. Zet de beelden erbij.

## Als het designsysteem in de weg staat

Kan iets na de upgrade niet goed binnen wat het designsysteem biedt, en is het alleen met een workaround te verhelpen, dan is dat een issue op het designsysteem, geen werk in de app. Het blokkeert de upgrade alleen als bezoekers iets niet meer kunnen doen, vinden of lezen, of als een pagina er kapot uitziet. Is iets een beetje slechter en werkt het nog, meld het dan ook, maar laat de upgrade doorgaan. Meld het zoals [`nldd-design-contribute`](../nldd-design-contribute/SKILL.md) zegt, met een titel die het component en het gedrag noemt, en zonder de app te noemen: het issue is openbaar. Bouw je toch een workaround, zet dan het issue in een commentaar ernaast (`NLDD #447`), zodat een volgende upgrade ziet wanneer hij weg kan. Werk je als agent in de action, schrijf het dan als bevinding zoals de opdracht van de action zegt: de action meldt het en houdt de pull request tegen.

## De volgende keer vanzelf

Staat er in `.github/workflows` nog geen stap met `NederlandseDigitaleDienst/design-system/upgrade`, stel dan voor die toe te voegen, of de repository aan te melden bij [de vloot van het designsysteem](https://github.com/NederlandseDigitaleDienst/design-system-fleet): dan komt de volgende upgrade als pull request, met dit deel al gedaan. Zet hem er niet ongevraagd in, want het team kiest of er een agent meedoet en met welk token. Hoe het moet, staat op [Upgraden](https://design.digitaledienst.overheid.nl/handleidingen/upgraden/). Werk je zelf als agent in die action, sla dit dan over.

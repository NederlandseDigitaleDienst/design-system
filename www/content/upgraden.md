# Upgraden

`nldd upgrade` brengt je project naar een nieuwe versie. Hij doet wat zeker is, en schrijft de rest op.

```bash
npx @nldd/design-system@latest upgrade
```

De opdracht upgradet naar zijn eigen versie. Wil je naar een bepaalde versie, noem die dan: `npx @nldd/design-system@{{version}} upgrade`.

## Wat hij doet

- Hij zet de nieuwe versie overal waar je project haar noemt: in `package.json`, in een vastgelegde versie en in de adressen van een CDN.
- Hij werkt de lockfile bij.
- Hij past elke fix toe die zeker is, zoals een hernoemd attribuut, een hernoemde tag of een hernoemd event.
- Wat overblijft, schrijft hij op als werklijst. Bij elke plek staat het bestand en de regel.

De opdracht draait de installatie van je package manager en laadt de TypeScript van je project, dus ook een `.pnpmfile.cjs`. Draai hem alleen in een project waarvan je de code vertrouwt.

Een keuze maakt hij nooit. Waar de bron niet zegt wat er komt te staan, staat de plek op de lijst.

## Het verslag

Met `--report` schrijft de opdracht het verslag naar een bestand. Dat is de tekst van een pull request.

```bash
npx @nldd/design-system@latest upgrade --install full --report upgrade.md
```

Bovenaan staat of de pull request klaar is, of wat er nog moet. Een deel dat niets te zeggen heeft, staat er niet. Kan een brekende wijziging je project raken en vindt geen lintregel de plek, dan staat ze er met een vakje bij, en is de pull request pas klaar als iemand haar naliep. Vink de vakjes aan als dat gebeurd is: staan ze allemaal aan, dan telt de volgende run van de action ze als nagelopen.

- **Nog te doen.** Plekken waar iemand moet kiezen. Een fout breekt iets, een waarschuwing hoort bij deze upgrade.
- **Niet te beslissen in de bron.** De inhoud van een element komt uit een variabele. Lees de draaiende app met `--url` om te zien wat er staat.
- **Achtergrond.** Ingeklapt: de brekende wijzigingen uit de changelog die je project kunnen raken (ze noemen een component dat je gebruikt, of ze gaan niet over een component en geen lintregel vindt ze, zoals een stylesheet die verhuisde), wat de opdracht al deed, en waarschuwingen die je project al had.

Met `--install full` installeert hij ook de afhankelijkheden, zonder hun scripts. Dan leest de linter de typen van je project. In een React-app maakt dat veel plekken op de lijst zeker.

## De lijst afwerken

Dat doe je zelf, of met de skill `nldd-design-upgrade` in Claude Code of Cursor. Bewaar de eerste run als JSON, dan zie je daarna wat er nog openstaat:

```bash
npx @nldd/design-system@latest upgrade --install full --format json > upgrade.json
# de lijst afwerken
npx @nldd/design-system@latest upgrade --since upgrade.json --read {{version}} --report upgrade.md
```

Met `--read` zeg je tot welke versie je de brekende wijzigingen zelf hebt nagelopen. Laat het weg zolang dat niet zo is. De tweede run verandert niets aan je project. Hij leest het opnieuw en zegt per regel hoeveel plekken er waren en hoeveel er nu zijn.

## Workarounds die weg kunnen

Bouw je om iets heen wat het designsysteem nog niet kan, zet dan het issue erbij, in een commentaar naast de workaround: `NLDD #447`, `design-system#447` of het adres van het issue.

```js
// Weg als NLDD #447 is opgelost: de zijbalk blijft nog niet staan bij scrollen.
```

`nldd upgrade` vindt die commentaren in elk bestand en vraagt GitHub naar het issue. Is het opgelost in de versie waar je heen gaat, dan staat de workaround onder "Workarounds" in het verslag: die kan weg. Kijk wel na of de oplossing dekt wat je workaround deed.

## Voor en na vergelijken

De linter ziet niet alles. `nldd compare` fotografeert twee versies van je site en omlijnt wat veranderde.

```bash
npx @nldd/design-system@latest compare oud/dist nieuw/dist --out vergelijking
```

Een versie is een map met een gebouwde site, of het adres van een draaiende app. Een pagina die niet laadde of niet helemaal op het beeld past, noemt het verslag apart: daar kan een verschil gemist zijn. Hiervoor moet Playwright in je project staan.

## Een pull request bij elke release

De action `upgrade` draait de opdracht in je repository en opent een pull request met het verslag als tekst. Staat die pull request nog open bij een nieuwere release, dan gaat de action erop verder: `main` gaat erin, de nieuwe versie komt erbovenop, en wat jij of de agent er al deed blijft staan. Botst `main` met de branch in `package.json` of een lockfile, dan voegt hij samen wat elke kant veranderde, en noemt hij de waarden waar die van `main` voorging. Botst er iets anders, dan gaat hij verder zonder `main` en zegt hij waar het conflict zit. Staat je project er al zonder deze pull request, dan sluit hij hem. Sluit je hem zelf zonder te mergen, dan vraagt hij het pas weer bij de volgende minor.

Een recente Yarn 4 en pnpm 11 weigeren standaard een versie die nog geen dag oud is. Op de dag van een release noemt de pull request de lockfile dan als niet bijgewerkt, en een run een dag later schrijft hem alsnog.

Gebruik je Dependabot of Renovate, dan zet de eerste pull request in hun configuratie een uitzondering voor `@nldd/design-system`. Zij zouden alleen de versie ophogen, zonder de fixes, en een release die iets breekt zou je build breken. De andere afhankelijkheden houden ze gewoon bij. Haal je de uitzondering in de pull request weer weg, dan zet de action haar niet terug. Stop je met de action, haal die uitzondering dan weer weg: anders hoogt niets het pakket nog op.

Zet dit in `.github/workflows/nldd-upgrade.yml`:

```yaml
on:
  schedule:
    - cron: '0 6 * * 1'
  workflow_dispatch:
jobs:
  upgrade:
    runs-on: ubuntu-latest
    concurrency: nldd-upgrade
    permissions:
      contents: write
      pull-requests: write
    steps:
      - uses: NederlandseDigitaleDienst/design-system/upgrade@v{{version}}
```

Zet daarna onder **Settings**, **Actions**, **General** het vinkje **Allow GitHub Actions to create and approve pull requests** aan. Dat staat standaard uit, en zonder dat mag de workflow geen pull request openen. Je organisatie kan het voor alle repositories uitzetten. Met een eigen app of token is het niet nodig.

Het token van een workflow mag geen bestand in `.github/workflows` wijzigen. Staat daar een versie van het designsysteem, zoals in een `npx`-regel, dan noemt de pull request welke regels je zelf ophoogt.

De action kloont je repository zelf, dus een checkout is niet nodig. De tag zegt hoe de upgrade wordt afgeleverd. Naar welke versie je project gaat, is `version`: standaard de nieuwste op npm. Verhoog de tag zelf, of laat Dependabot dat doen.

Zonder token van een app of een bot opent `github-actions[bot]` de pull request. Dan draait je eigen CI er niet op. Geef een token mee als je dat wel wilt, met `token`, of een app met `app-client-id` en `app-private-key`.

Je organisatie moet een action uit een andere organisatie toestaan. Dat staat onder **Settings**, **Actions**, **General**. Staat daar dat alleen eigen acties mogen, dan faalt de stap.

### Met een agent

Met `agent: true` werkt een agent de lijst af voordat de pull request opengaat. Hij volgt de skill van dezelfde versie, draait de CI van je project en zet zijn keuzes in het verslag. Daarna leest de opdracht je project opnieuw, zodat het verslag zegt wat de linter nog vindt.

```yaml
      - uses: NederlandseDigitaleDienst/design-system/upgrade@v{{version}}
        with:
          agent: true
          anthropic-api-key: ${{ secrets.ANTHROPIC_API_KEY }}
```

De agent krijgt geen token van je repository. Hij schrijft alleen in de kloon en in een eigen werkmap. Zijn opdrachten draaien daarbinnen in een sandbox, zodat ze de sleutel van het model niet kunnen lezen. Van het netwerk bereiken ze alleen GitHub en de registers van npm, PyPI, RubyGems, Go en Cargo. Docker is er voor zijn opdrachten niet. Verandert hij of een afhankelijkheid iets in `.github/workflows` of `.github/actions`, dan zet de action dat terug en houdt alleen de nieuwe versie: een workflow krijgt de geheimen van je repository, dus zo'n wijziging is aan jullie. Lukt de sandbox op je runner niet, dan start de agent niet en staat dat in de pull request. Sommige builds draaien niet in de sandbox. Zet dan `sandbox: false`, maar alleen voor een repository waarvan je de inhoud vertrouwt als je eigen, want dan kunnen zijn opdrachten bij de sleutel. Het model staat vast, standaard `claude-opus-5-6`, en de pull request noemt het. Bestanden die de agent toevoegt, staan in de pull request onder `Nieuwe bestanden`.

Code van je project draait zonder token en ziet geen variabelen die op een geheim lijken. Dat herkennen gaat op naam en op vorm, dus zet in de job van deze action geen geheimen die de action niet nodig heeft. Ook je `~/.npmrc` en `~/.gitconfig` zijn daar leeg. Het netwerk is wel dat van de machine. Op een eigen runner bereikt die code dus ook wat daar op `127.0.0.1` luistert, dus laat er niets draaien dat zonder wachtwoord werkt.

Wat de agent in je code verandert, draait daarna in je eigen CI, nog voordat iemand het las. Geef een workflow die op een pull request draait dus geen geheimen die hij niet nodig heeft.

Bouwt je project naar een statische site, dan komen er ook beelden van voor en na onder de pull request. De agent zoekt uit hoe je site bouwt, of je geeft het mee met `build` en `site`.

Laat je app zonder backend niets zien, dan zoekt de agent uit hoe hij met testgegevens start. Hij gebruikt je Dockerfile en je compose-bestand als recept, maar Docker zelf draait hij niet. Een volgende upgrade gebruikt hetzelfde commando. Lukt het hem niet, of wil je zelf bepalen wat er op het beeld komt, geef dan met `serve` het commando mee en met `pages` de pagina's:

```yaml
      - uses: NederlandseDigitaleDienst/design-system/upgrade@v{{version}}
        with:
          serve: ./scripts/start-met-testdata.sh
          pages: |
            /
            /aanvragen
            /aanvragen -> text=Aanvraag A-1042
```

- Het commando draait vanuit een schone checkout, zonder Docker, en installeert zelf wat het nodig heeft. Gebruikt het `nvm`, zet daar dan `unset npm_config_prefix` voor, want nvm stopt op die instelling van de action. Dat geldt ook voor `build`. Het blijft draaien tot de action het stopt.
- De app antwoordt op `127.0.0.1`, op de poort in `PORT`, en pas als hij klaar is: elk antwoord telt, ook een foutmelding. De poort is elke keer een andere.
- Beide versies draaien tegelijk. Gebruik voor een database of een backend dus de poorten `PORT+1` tot en met `PORT+99`, en geen vast nummer.
- Zet elke pagina op een eigen regel. Een venster, een menu of een tab zet je achter zijn pagina, als [selector van Playwright](https://playwright.dev/docs/other-locators): de action klikt erop en fotografeert wat er opengaat. Neem die ook mee, want een venster dat niemand opent, mist iedereen.
- Een pagina moet in beide versies hetzelfde adres en dezelfde inhoud hebben. Geef testgegevens dus een vast id.

De agent gebruikt hetzelfde commando om zijn werk te bekijken.

### Met een eigen app

Wil je liever je eigen app, gebruik dan de action in je eigen repository en geef die app mee:

```yaml
      - uses: NederlandseDigitaleDienst/design-system/upgrade@v{{version}}
        with:
          app-client-id: ${{ vars.UPGRADE_APP_CLIENT_ID }}
          app-private-key: ${{ secrets.UPGRADE_APP_KEY }}
```

Je app vraagt schrijfrechten op **Contents**, **Pull requests** en **Workflows**. Dat laatste is voor een versie die in een workflow staat, zoals in een `npx`-regel.

### Als het designsysteem in de weg staat

Soms kan een upgrade niet goed binnen wat het designsysteem biedt: na de upgrade ziet iets er slechter uit of werkt het minder, en dat is alleen met een workaround te verhelpen. Dan schrijft de agent een bevinding voor een issue op het designsysteem, zonder je app te noemen, en zegt hij of die de upgrade blokkeert.

- **Een blokkerende bevinding zet de pull request op concept**, met bovenaan dat hij wacht op het designsysteem. Merge hem niet eerder.
- **De eerste run na de release die het oplost**, zet hem weer op klaar. Tot dan staat de bevinding in de tekst van de pull request, met het issue erbij.
- **Een bevinding die niet blokkeert**, wordt alleen gemeld.

Komt het probleem terug in een versie van na het sluiten, dan blokkeert de bevinding weer. Is het issue gesloten als dubbel, dan telt het issue waar het naar verwijst.

Per bevinding krijg je een link die het issue ingevuld opent. Lees het na en open het. Draait de vloot de action voor je, dan opent zij het issue zelf, behalve als de bevinding je app noemt.

## Na een release, zonder eigen workflow

Is je repository openbaar, dan kan [de vloot van het designsysteem](https://github.com/NederlandseDigitaleDienst/design-system-fleet#aanmelden) de action voor je draaien. Je krijgt de pull request dan vanzelf: na een release die iets kan breken binnen een dag, en anders op maandag. Een eigenaar van je organisatie installeert daarvoor de app **NLDD Designsysteem**, en je meldt de repository aan met een formulier. Wat de app mag, welke repositories meedoen en hoe je je afmeldt, staat in de README van de vloot. Een besloten repository gebruikt de action in een eigen workflow, want de logs van de vloot zijn openbaar.

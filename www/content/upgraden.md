# Upgraden

`nldd upgrade` brengt je project naar een nieuwe versie. Hij doet wat zeker is, en schrijft de rest op.

```bash
npx @nldd/design-system@latest upgrade
```

De opdracht upgradet naar zijn eigen versie. Wil je naar een bepaalde versie, noem die dan: `npx @nldd/design-system@0.27.1 upgrade`.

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

Bovenaan staat of de pull request klaar is, of wat er nog moet. Een deel dat niets te zeggen heeft, staat er niet.

- **Nog te doen.** Plekken waar iemand moet kiezen. Een fout breekt iets, een waarschuwing hoort bij deze upgrade.
- **Niet te beslissen in de bron.** De inhoud van een element komt uit een variabele. Lees de draaiende app met `--url` om te zien wat er staat.
- **Achtergrond.** Ingeklapt: de brekende wijzigingen uit de changelog die een component noemen dat je gebruikt, wat de opdracht al deed, en waarschuwingen die je project al had.

Met `--install full` installeert hij ook de afhankelijkheden, zonder hun scripts. Dan leest de linter de typen van je project. In een React-app maakt dat veel plekken op de lijst zeker.

## De lijst afwerken

Dat doe je zelf, of met de skill `nldd-design-upgrade` in Claude Code of Cursor. Bewaar de eerste run als JSON, dan zie je daarna wat er nog openstaat:

```bash
npx @nldd/design-system@latest upgrade --install full --format json > upgrade.json
# de lijst afwerken
npx @nldd/design-system@latest upgrade --since upgrade.json --report upgrade.md
```

De tweede run verandert niets aan je project. Hij leest het opnieuw en zegt per regel hoeveel plekken er waren en hoeveel er nu zijn.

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

Een versie is een map met een gebouwde site, of het adres van een draaiende app. Hiervoor moet Playwright in je project staan.

## Een pull request bij elke release

De action `upgrade` draait de opdracht in je repository en opent een pull request met het verslag als tekst. Staat die pull request nog open bij een nieuwere release, dan gaat de action erop verder: `main` gaat erin, de nieuwe versie komt erbovenop, en wat jij of de agent er al deed blijft staan. Botst `main` met de branch buiten de lockfiles, dan gaat hij verder zonder `main` en zegt hij waar het conflict zit. Staat je project er al zonder deze pull request, dan sluit hij hem. Sluit je hem zelf zonder te mergen, dan vraagt hij het pas weer bij de volgende minor.

Gebruik je Dependabot of Renovate, dan zet de eerste pull request in hun configuratie een uitzondering voor `@nldd/design-system`. Zij zouden alleen de versie ophogen, zonder de fixes, en een release die iets breekt zou je build breken. De andere afhankelijkheden houden ze gewoon bij. Zet dit in `.github/workflows/nldd-upgrade.yml`:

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

De agent krijgt geen token van je repository. Hij schrijft alleen in de kloon en in een eigen werkmap. Zijn opdrachten draaien daarbinnen in een sandbox, zodat ze de sleutel van het model niet kunnen lezen. Van het netwerk bereiken ze alleen de registers van npm en PyPI. Docker is er voor zijn opdrachten niet. Verandert hij of een afhankelijkheid iets in `.github/workflows` of `.github/actions`, dan zet de action dat terug en houdt alleen de nieuwe versie: een workflow krijgt de geheimen van je repository, dus zo'n wijziging is aan jullie. Lukt de sandbox op je runner niet, dan start de agent niet en staat dat in de pull request. Sommige builds draaien niet in de sandbox. Zet dan `sandbox: false`, maar alleen voor een repository waarvan je de inhoud vertrouwt als je eigen, want dan kunnen zijn opdrachten bij de sleutel. Het model staat vast, standaard `claude-opus-5-6`, en de pull request noemt het. Bestanden die de agent toevoegt, staan in de pull request onder `Nieuwe bestanden`.

Code van je project draait zonder token en ziet geen variabelen die op een geheim lijken. Dat herkennen gaat op naam en op vorm, dus zet in de job van deze action geen geheimen die de action niet nodig heeft. Ook je `~/.npmrc` en `~/.gitconfig` zijn daar leeg.

Wat de agent in je code verandert, draait daarna in je eigen CI, nog voordat iemand het las. Geef een workflow die op een pull request draait dus geen geheimen die hij niet nodig heeft.

Bouwt je project naar een statische site, dan komen er ook beelden van voor en na onder de pull request. De agent zoekt uit hoe je site bouwt, of je geeft het mee met `build` en `site`.

### Als het designsysteem in de weg staat

Soms kan een upgrade niet goed binnen wat het designsysteem biedt: na de upgrade ziet iets er slechter uit of werkt het minder, en dat is alleen met een workaround te verhelpen. Dan schrijft de agent een bevinding voor een issue op het designsysteem, zonder je app te noemen, en zegt hij of die de upgrade blokkeert.

- **Een blokkerende bevinding zet de pull request op concept**, met bovenaan dat hij wacht op het designsysteem. Merge hem niet eerder.
- **De eerste run na de release die het oplost**, zet hem weer op klaar. Tot dan staat de bevinding in de tekst van de pull request, met het issue erbij.
- **Een bevinding die niet blokkeert**, wordt alleen gemeld.

Is het issue gesloten als dubbel, dan telt het issue waar het naar verwijst.

Draai je de action zelf, dan krijg je per bevinding een link die het issue ingevuld opent. Lees het na en open het. Staat je repository op de lijst van de vloot, dan doet de vloot dat voor je: zie hieronder.

## Na een release, zonder dat je iets doet

[De vloot van het designsysteem](https://github.com/NederlandseDigitaleDienst/design-system-fleet) kan je repository na elke release zelf een pull request sturen: binnen een dag na een release die iets kan breken, en op maandagochtend voor de kleinere releases van die week. Daarvoor installeer je de app en meld je je repository aan. De app **NLDD Designsysteem** opent die pull request, en daarom draait je eigen CI erop.

### De app installeren

Dit doet een eigenaar van je organisatie, één keer.

1. Open [github.com/apps/nldd-designsysteem](https://github.com/apps/nldd-designsysteem) en kies **Install**.
2. Kies je organisatie.
3. Kies **Only select repositories** en vink de repositories aan die het designsysteem gebruiken.
4. Kies **Install**.

Een repository erbij of eraf zet je later onder de instellingen van je organisatie, bij **GitHub Apps**.

### Aanmelden

Zet daarna je repository op de lijst. Dat kan op twee manieren:

- **Met [het formulier](https://github.com/NederlandseDigitaleDienst/design-system-fleet/issues/new?template=aanmelden.yml).** Een workflow controleert of de app op je repository staat en of je daar schrijfrechten hebt, en maakt er een pull request van.
- **Met een eigen pull request** die een regel toevoegt aan [`fleet.json`](https://github.com/NederlandseDigitaleDienst/design-system-fleet/blob/main/fleet.json), op alfabet.

Een regel ziet er zo uit:

```json
{ "repository": "jouw-organisatie/jouw-app", "agent": true }
```

| Veld | Betekenis |
|---|---|
| `repository` | De repository, als eigenaar/naam |
| `agent` | Een agent werkt de lijst af voordat de pull request opengaat. Standaard niet |
| `build` en `site` | Hoe je site bouwt vanaf een schone checkout, en naar welke map, voor beelden van voor en na |
| `sandbox` | Met `false` kunnen de opdrachten van de agent bij de sleutel van het model. Alleen voor een repository die de beheerders vertrouwen als hun eigen |

De beheerders zetten de automatische rondes aan met de variabele `NLDD_FLEET_AUTOMATIC` op de repository van de vloot. Zolang die uit staat, starten ze een ronde met de hand.

Een fout in de regel faalt in je pull request, niet bij de volgende release. Afmelden is de regel weer weghalen, of de app van je repository halen.

Welke repositories erop staan, zie je in [de README van de vloot](https://github.com/NederlandseDigitaleDienst/design-system-fleet#welke-repositories).

### Issues voor het designsysteem

Wat de agents in de hele vloot vinden, komt na elke ronde samen in één job. Die opent per probleem één issue bij het designsysteem, met het label `uit-upgrade`, en `blocking` als het een upgrade tegenhoudt. Vond een andere app hetzelfde, ook in andere woorden, dan komt het als reactie bij het issue dat er al is. Elke pull request die erop wacht, krijgt een reactie met het issue, en het issue toont die pull requests. Een issue met `blocking` krijgt voorrang bij de beheerders: zolang het openstaat, wachten upgrades erop.

### Wat de app mag

| Recht | Waarvoor |
|---|---|
| Inhoud, schrijven | De branch `nldd/design-system-upgrade` pushen, en de beelden van voor en na op `refs/nldd/pictures` |
| Pull requests, schrijven | De pull request openen, bijwerken of sluiten, op concept zetten, en de reacties eronder |
| Workflows, schrijven | Een versie bijwerken die in een workflow staat, zoals de versie in een `npx`-regel |
| Metadata, lezen | Dit vraagt elke app |

De app heeft geen webhook en luistert naar niets in je repository. Hij doet alleen iets na een release van het designsysteem, of als de beheerders van het designsysteem hem met de hand starten. Hij schrijft alleen op die ene branch, en je main raakt hij niet aan.

De vloot is alleen voor openbare repositories, want de logs en de beelden van een ronde zijn openbaar. Een besloten repository gebruikt de action in een eigen workflow.

Staat de agent aan voor je repository, dan krijgt die het token van de app niet. Hij werkt in een kloon zonder token, en de push gebeurt in een stap na hem.

### Met een eigen app

Wil je liever je eigen app, gebruik dan de action in je eigen repository en geef die app mee:

```yaml
      - uses: NederlandseDigitaleDienst/design-system/upgrade@v{{version}}
        with:
          app-client-id: ${{ vars.UPGRADE_APP_CLIENT_ID }}
          app-private-key: ${{ secrets.UPGRADE_APP_KEY }}
```

Je app vraagt dezelfde rechten als in de tabel hierboven.

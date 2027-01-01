# De upgrade-action

Brengt een repository naar een nieuwe versie van het designsysteem en opent daar een pull request voor. Hoe een team haar gebruikt, staat op [Upgraden](https://design.digitaledienst.overheid.nl/handleidingen/upgraden/). Dit bestand is voor wie haar onderhoudt.

De action staat in deze repository omdat ze code uit `lint/` deelt en bij dezelfde versie hoort als `nldd upgrade`.

## De stappen

`action.yml` roept per stap een script aan:

| Script | Wat het doet | Token |
|---|---|---|
| `prepare.sh` | Kiest de versie, zoekt de open pull request, installeert het gereedschap, kloont, vraagt op hoe de issues bij de workarounds staan (`issues.mjs`) | ja |
| `upgrade.sh` | Draait `nldd upgrade --install full` en zet de uitzondering voor Dependabot en Renovate | nee |
| `agent.sh` | Laat een agent de lijst afwerken, volgens `prompt.md` | alleen de sleutel van het model |
| `report.sh` | Leest het project opnieuw met `nldd upgrade --since` | nee |
| `weigh.sh` | Zoekt op hoe het met elke bevinding staat | ja, in de vloot een token dat alleen de issues van het designsysteem leest |
| `deliver.sh` | Commit, pusht en schrijft de pull request | ja |
| `compare.sh` | Bouwt de site van voor en na, en maakt de beelden | nee |
| `photograph.sh` | Start een app met een backend twee keer en fotografeert beide, ook voor de agent (`nldd-photograph`) | nee |
| `pictures.sh` | Zet de beelden onder de pull request | ja |

Een stap heeft een token of draait code van het project, nooit allebei. `confine` in `lib.sh` sluit de code van het project op. Een build kan er wel overal in de thuismap iets bijzetten, want elk gereedschap kiest daar zijn eigen plek (Astro `~/.config/astro`, Storybook `~/.storybook`). Wat er van de runner staat, is alleen te lezen, en wat erbij komt verdwijnt na de opdracht. Ook `npm install --global` en de gems van Bundler komen daar. De agent heeft zo'n thuismap niet, want Claude Code leest er zijn instellingen uit, met de sleutel erbij. Wat een latere stap nodig heeft, staat in een eigen bestand (`remember`) en niet in de omgeving van de job.

De tekst van de pull request zegt wat de linter na de agent nog vindt, niet wat de agent zegt te hebben gedaan. De agent schrijft alleen zijn keuzes op, en die komen er met `--notes` onder. Een verslag dat te lang is voor één tekst op GitHub, knipt `splitReport` op een sectie; de delen komen als reacties onder de pull request.

## Wie de pull request opent

Dat volgt uit wat de aanroeper meegeeft: een GitHub App (per repository een eigen token, dus één app voor elke organisatie die hem installeert), een token van een botaccount, of niets. In dat laatste geval is het `github-actions[bot]`, en draait de CI van de app niet. Het token van een GitHub App geldt een uur en de agent mag zo lang werken, dus na `report.sh` maakt `action.yml` een nieuw.

## Een pull request die openstaat

De volgende run gaat erop verder. Hij mergt de standaardbranch erin, doet de upgrade bovenop wat er stond en pusht zonder force. Een conflict in alleen `package.json` of lockfiles lost `manifest.mjs` op: per sleutel gaat erin wat één kant veranderde, en waar beide kanten hetzelfde veranderden wint de standaardbranch. Die waarden noemt de pull request. De lockfile is die van de standaardbranch, en `relock.mjs` schrijft hem opnieuw. Bij elk ander conflict gaat hij door zonder de standaardbranch.

Staat er zonder open pull request nog een branch van een eerdere, dan begint hij die opnieuw, met `--force-with-lease`: pusht iemand er tijdens de run iets op, dan stopt hij.

De tekst draagt een onzichtbaar blok met de stand (`state.mjs`):

- `from`: de versie waar het project vandaan kwam
- `places`: de plekken op de lijst die een agent naliep en liet staan, met de lockfiles die achterbleven. Is de lijst te lang voor de tekst van een pull request, dan alleen het aantal per regel
- `to`: de versie waar de pull request heen gaat
- `read`: tot welke versie een agent of het team de brekende wijzigingen naliep die geen regel vindt. Staan alle vakjes onder "Achtergrond" aan, dan is dat `to`. Loopt het verslag door in reacties, dan telt hij de vakjes daar mee
- `site`: hoe de site bouwt, of hoe de app start en welke pagina's op het beeld moeten. Een nieuwe pull request neemt dit over van de vorige. Werkt het commando niet meer, dan komen er geen beelden en zegt een waarschuwing bij de run dat, tot de agent het vervangt
- `added`: de bestanden die een agent toevoegde
- `bots`: waar de uitzondering voor Dependabot of Renovate in kwam. Is ze daar weg, dan haalde het team haar weg, en komt ze niet terug
- `stale`: de lockfiles die na een conflict niet opnieuw geschreven konden worden. Elke run probeert het weer, en tot het lukt is de pull request niet klaar
- `unfinished`: een agent startte niet of kwam niet klaar met de lijst. De pull request zegt dat, ook in een run zonder agent, tot er een de lijst afwerkt
- `lost`: de waarden in een `package.json` waar de standaardbranch voorging, zolang het team ze niet terugzette
- `text`: een hash van wat de action schreef. Verandert er niets en zegt een run hetzelfde, dan blijft de tekst staan, met wat het team erin afvinkte
- `pending`: de bevindingen die wachten, met hun tekst en met `seen`, de datum van de versie waarin ze het laatst gevonden zijn

De agent draait bij een plek die nieuw is, en bij een brekende wijziging van na `read`. Startte hij niet, kwam hij niet klaar of staat hij uit, dan onthoudt de stand de lijst niet als gezien. De volgende run met een agent pakt haar dan op, ook als er verder niets veranderde en ook als een team de agent pas later aanzet. Bij een nieuwe pull request draait hij als de versie omhooggaat of er iets openstaat. Loopt alleen een workflow achter, dan draait hij niet.

Een vervolgrun vindt de versie opgehoogd en de fixes gedaan. Daarom doet `upgrade.sh` dezelfde upgrade ook op een kopie van het project van voor de pull request, en vertelt het verslag daarmee (`--done`) wat de hele pull request deed.

Wat het team in de pull request terugdraait, doet de volgende run opnieuw als `--fix` er weer iets vindt. Wil het team een plek anders houden, dan hoort er een onderdrukking met een reden bij (`<!-- nldd-lint-disable-next-line <regel> -- <reden> -->`).

Mag het token geen workflow wijzigen, dan weigert GitHub de push. `deliver.sh` zet de workflows dan terug, levert de rest en noemt de regels in de pull request. Het token van een workflow mag dat nooit.

Sluit een team de pull request zonder te mergen, dan is dat een nee voor die minor: de patches ervan vragen het niet opnieuw.

## De agent

Hij draait opdrachten in andermans repository en krijgt dus zo weinig als het werk vraagt. Een token van de repository krijgt hij niet, want de push gebeurt in een latere stap. De sleutel voor het model blijft buiten elke opdracht die hij draait (`CLAUDE_CODE_SUBPROCESS_ENV_SCRUB`). Voor hij begint, draait hij één opdracht die zegt waar zo'n opdracht bij kan (`nldd-reach`). Is dat iets, dan start hij niet.

Claude Code draait zelf in dezelfde afscherming als code van het project (`seal` in `lib.sh`), want zijn eigen sandbox liet op een runner `/home` schrijfbaar. Die sandbox zit daarbinnen en houdt de sleutel weg. Niet elke build draait erin (esbuild niet): `sandbox: false` geeft de agent de sleutel, voor een repository die je vertrouwt als je eigen.

Het model staat vast (`claude-opus-5-6`, of de input `model`) en de pull request noemt het. Wat de action installeert (Claude Code, Playwright, `yaml`), staat met een lockfile in `tools/`, en Dependabot houdt dat bij. Het model niet, want dat is geen pakket. Een nieuwe Claude Code probeer je op een echte repository voor je hem merget: de tests hebben een stand-in voor de agent.

## Dependabot en Renovate

In dezelfde pull request zet `bots.mjs` een uitzondering voor het pakket in hun configuratie, met de bibliotheek `yaml` zodat het commentaar blijft staan. Een uitzondering die er al staat telt alleen als ze voor elke versie geldt, dus niet een voor alleen majors. Een JSON5-bestand van Renovate noemt hij alleen, met de regel erbij. Een open pull request van een bot voor het pakket noemt hij als dubbel.

De uitzondering blijft staan als een team stopt, en dan hoogt niets het pakket nog op. De pull request en de handleiding zeggen daarom dat die regel dan weg moet.

## Beelden

Een project dat naar een statische site bouwt, krijgt beelden van `nldd compare` onder de pull request. Hoe het bouwt, geeft de aanroeper mee of schrijft de agent op; de action voert het uit in een stap zonder token. Een app die zonder backend niets laat zien, start met `serve`: `photograph.sh` start beide versies tegelijk in de afscherming, elke keer op andere poorten, want die zijn van de hele machine. Een build stopt na 20 minuten en het fotograferen na 30, en dan komen er geen beelden. Geeft het team geen commando, dan zoekt de agent het uit en schrijft hij het in `site.json`. Docker draait er niet, want wie bij de socket van Docker kan, is root op de runner en kan bij de tokens van latere stappen. De agent leest een Dockerfile en een compose-bestand daarom als recept en start de onderdelen los. Laadt een pagina niet of niet helemaal, dan staat dat erbij, en telt ze niet als gelijk. Het token van een app mag geen bestand bijvoegen. De beelden staan dan in een commit op `refs/nldd/pictures`, een ref die geen branch is.

Lukt het maken van de beelden niet, dan gaat de pull request zonder open en probeert de volgende run het weer, ook als er verder niets veranderde. `prepare.sh` ziet dat aan de commit die onder de beelden staat: is dat niet de laatste van de pull request, dan maakt de run nieuwe.

## Bevindingen

Wat het designsysteem zelf niet kan, schrijft de agent als bevinding (`findings.mjs`): een titel, of hij de upgrade blokkeert, en de tekst van een issue zonder de app. Een bevinding die blokkeert, zet de pull request op concept.

In wat de agent onder "Keuzes" schrijft, in het verslag en in de tekst bij de beelden maakt `findings.mjs` een vermelding (`@naam`) en een woord dat een issue sluit (`Closes #12`) onschadelijk.

De stand onthoudt elke bevinding tot er een issue voor is, en een blokkerende tot dat issue is opgelost. Een bevinding draagt een vingerafdruk van haar titel, en het issue dat ervoor staat een verborgen marker met die vingerafdruk, in zijn tekst of in een reactie. Zo vindt elke run het issue terug. Wie als dubbel gesloten is, telt als het issue waar hij naar verwijst.

Opgelost is een bevinding als haar issue als opgelost gesloten is na `seen` en voor de release waar het project heen gaat. Vindt de agent haar in een versie van na het sluiten, dan is ze terug en blokkeert ze weer.

Met `findings: link` krijgt het team elke bevinding als link die het issue ingevuld opent. Met `findings: fleet` geeft de action ze af als artifact. Een bevinding die de app noemt, gaat daar niet in mee: die komt altijd als link in de pull request.

## Wat de action van de opdracht leest

Een team pint de action op een release, en zij installeert de nieuwste `nldd`. De opdracht is dus vaak nieuwer dan de action. Wat zij van de opdracht gebruikt, is daarom een contract:

- de opties `--install`, `--from`, `--before`, `--done`, `--read`, `--since`, `--issues`, `--notes`, `--report` en `--format json`
- de bestandsnamen van het verslag: `upgrade.md`, `upgrade.2.md` en verder
- in de JSON: `format`, `from`, `pinned`, `notRaised`, `lockfiles`, `was`, `work`, `undecided`, `unread`, `breaking.touching[].open` en `text` (`title`, `ready`, `attention`, `background`)

Ontbreekt een veld, dan stopt `upgrade.sh` en noemt het (`missingIn` in `state.mjs`).

De action zoekt nooit in de zinnen van het verslag, dus die mag je veranderen. Een veld erbij kan ook altijd. Verdwijnt er iets uit deze lijst of gaat het iets anders betekenen, hoog dan `UPGRADE_FORMAT` op in `lint/main.js` en pas `upgrade.sh` aan. Een oudere action stopt dan met een melding die zegt dat ze omhoog moet, en dat hoort onder `### Breaking` in de changelog.

`npm run check:released-action` draait de action van de laatste release tegen de opdracht van deze branch, met de `contract.test.mjs` van die release. CI doet dat bij elke pull request.

## Wat de vloot van de action leest

[De vloot](https://github.com/NederlandseDigitaleDienst/design-system-fleet) pint de action op een commit en leest daar ook `findings.mjs` en `github.mjs` uit. De vorm van een bevinding (`findings/<vingerafdruk>.json` met `source.json` ernaast), de marker en het label `uit-upgrade` zijn dus een afspraak tussen twee repositories. Verander je er iets aan, pas dan de vloot aan in de pull request die daar de commit ophoogt.

## Testen

- `action.test.mjs` draait de stappen tegen een repository op schijf, met stand-ins voor GitHub, npm en de sandbox (`test/`).
- `lib.test.mjs` draait de afscherming met de echte bubblewrap.
- `npm run lint:shell` draait shellcheck over de scripts.

De scripts gebruiken GNU-gereedschap, dus de tests draaien op Linux. De kop van `action.test.mjs` zegt hoe het op een Mac gaat.

Verander je de opdracht of de action, probeer haar dan voor de release op een echte app. Zet in een repository van jezelf een stap met `uses: NederlandseDigitaleDienst/design-system/upgrade@<je branch>` en `from-source: true`, met een token van jezelf.

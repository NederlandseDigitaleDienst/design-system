---
name: review
description: Review alle code van een branch of PR grondig en herhaal dat tot er niets logisch meer te fixen is. Gebruik bij "review de code zelf", "doe een grondige review", "review tot er niks meer is", "maak een PR en los de reviews op", of voordat een PR opengaat. Legt vast waar we op letten, hoe we testen en meten, en wanneer het klaar is.
---

# Review

Een review leest niet alleen de diff. De fouten die telden, kwamen uit het proberen van componenten in Chromium en WebKit, uit de CI op Linux en uit een blik op het scherm. De reviewbot op de PR leest alleen de diff en voert niets uit: "geen ernstige punten" van de bot zegt dus weinig.

## De lus

1. **Bepaal de reeks.** `git fetch`, dan `git diff origin/main...HEAD`. Loopt de branch achter, merge dan eerst main.
2. **Review** langs de zes assen hieronder. Is de diff groter dan zo'n 1.500 regels, geef dan elke as aan een eigen reviewer. Een reviewer krijgt de reeks, zijn as en de bestanden, niet jouw vermoedens.
3. **Controleer elke bevinding zelf**, met een test of een script dat hem laat zien. Lukt dat niet, dan is het geen bevinding.
4. **Los op** wat klopt. Een bug krijgt een test die op de oude code faalt; kijk dat na.
5. **Draai de controles** en commit per onderwerp.
6. **Begin opnieuw**, met de nieuwe commits en alles wat ze raken. Een oplossing brengt vaak zelf een fout mee, dus sla die ronde niet over. Stop als een ronde alleen smaak of theorie oplevert.
7. **Pas dan** pushen en een PR openen, en alleen als dat gevraagd is.
8. **Lees na elke push de reviews.** De bot bewerkt één reactie en zet geen nieuwe neer, dus lees diezelfde reactie opnieuw en kijk of hij over de laatste commit gaat. Los op wat klopt, zeg bij de rest waarom niet, push en herhaal.

## De zes assen

### 1. Bugs

Loop bij elk gewijzigd component langs waar het eerder misging:

- **Verplaatsen in de DOM.** Wat `disconnectedCallback` afbreekt, komt terug in `connectedCallback`. Een timer, `rAF`, listener of observer overleeft het loskoppelen niet.
- **Overlays in overlays.** Escape, Tab, een klik ernaast en de focus terug, ook bij een veld in een sheet, een popover in een sheet en een app die de sheet zelf sluit.
- **Twee keer snel achter elkaar.** Dubbeltikken op openen of versturen, waarbij de tweede tik valt op wat er net in beeld schuift. Een klik of Enter tijdens het sluiten, een toets die ingehouden blijft, openen tijdens het sluiten, een antwoord dat na een nieuwere vraag binnenkomt.
- **De app wijzigt iets onderweg.** Items, waarde, `disabled`, `readonly` of een slot verandert terwijl het open is, of het element verhuist. Een framework geeft een bestaand element ook een andere tekst en waarde, zonder dat er iets bij komt of weg gaat.
- **Events.** Eén actie geeft elk event één keer, in de volgorde van een native control. Een native event uit de shadow root lekt niet dubbel naar buiten.
- **IME.** Enter en Escape tijdens het samenstellen van een teken doen niets. Kijk naar `isComposing` én naar `keyCode === 229`, want Safari zet bij de laatste Enter alleen dat laatste.
- **Een mislukt verzoek.** Dat is iets anders dan "geen resultaten", en zegt dat ook.
- **Importeren op de server.** Geen `window`, `document` of `matchMedia` bij het laden van een module.
- **Randwaarden.** Nul items, één item, een heel lange tekst, dubbele waarden, een uitgeschakelde optie die iemand voluit typt.

### 2. Toegankelijkheid

- De naam, rol en toestand van elk element dat iets doet, en een melding voor wat alleen te zien is.
- Alles met het toetsenbord, en na elke actie staat de focus ergens zinnigs. Controleer dat door te typen, niet alleen met `activeElement`: een veld kan de focus hebben en toch niets aannemen.
- 200% tekst, 400% zoom, `forced-colors` en `prefers-reduced-motion`.
- Een verandering die een schermlezer raakt en die niet met een schermlezer is geprobeerd, noem je in het verslag.

### 3. Snelheid

- Meet, en vergelijk met `main`: `node .claude/skills/review/bench.mjs <map-van-main> .`. Hij opent een keuzelijst met 249 opties, typt erin en bouwt lijsten op, met een CPU die vier keer zo traag is.
- Openen blijft onder 300 ms, en 250 opties kosten hooguit zo'n twee keer zoveel als 125.
- Een paar ms verschil is ruis. Optimaliseer niets wat niet gemeten is.
- Lees in de diff op: layout lezen na schrijven in een lus, een observer of document-listener die altijd leeft in plaats van alleen als het open is, werk per item dat één keer kan.

### 4. Architectuur

- **Diepe modules.** Veel gedrag achter een kleine interface. Test: denk de module weg. Verdwijnt de complexiteit, dan was hij overbodig; komt hij bij elke aanroeper terug, dan verdient hij zijn plek.
- **Dubbele code.** Doen twee componenten hetzelfde net anders, dan is dat vaak al een bug. Eén functie in `src/utilities/`.
- **Geen uitbreiding zonder gebruiker.** Een optie, parameter of publieke methode die niemand gebruikt, gaat weg.
- **De browser kan het al.** Vraag het na: `npx -y modern-web-guidance@latest search "<werkwoord en onderdeel>"`, dan `retrieve "<id>"`. Eigen code voor iets dat native kan, moet een reden hebben.
- Volgt het nieuwe component de opzet van bestaande componenten?

### 5. Leesbaarheid

- Een bestand leest van boven naar beneden: eerst wat je gebruikt, dan de details. Constanten staan bij hun blok.
- Een naam zegt wat iets doet. Vind je geen eerlijke naam, dan klopt de opzet niet.
- Commentaar zegt waarom, niet wat, en klopt nog met de code eronder.
- Restjes: ongebruikte exports, tokens, vertaalkeys en CSS, en code die alleen een eerdere versie van deze branch diende.
- De regels in `AGENTS.md` en in de skills `component`, `css`, `translation-keys` en `changelog`. Die gaan vóór algemene regels van buiten.

### 6. Klopt het met wat gevraagd is

- Leg de diff naast de issues en de gesprekken: ontbreekt er iets, of is er iets gebouwd dat niemand vroeg?
- De changelog, JSDoc, richtlijnen, patronen en PR-tekst beloven niet meer dan de code doet. Iets nieuws krijgt geen `Fixed` of `Changed` voor wat nooit is uitgebracht.

## Testen

Uitproberen gaat voor redeneren. In deze volgorde:

1. **De test van het component**, tijdens het bouwen: `npx vitest run <map>`.
2. **Echt proberen** op de website (`npm run www`, de voorbeelden staan los op `/voorbeeld/?file=…&story=…`), met een schermafbeelding die je bekijkt. Minstens: licht en donker, 390px en breed, muis, toetsenbord en aanraken.
3. **WebKit** via Playwright voor focus, overlays en container queries. Playwright-WebKit is geen Safari: het toetsenbord op iOS, autofill, VoiceOver en paginazoom vragen de simulator, echte Safari of een iPhone.
4. **Alle controles**: `bash .claude/skills/review/check.sh`. Dat zijn de controles van `validate.yml`, met de build en axe over de hele website erbij. Draai hem op de stand die je commit, niet op die van ervoor.

Wijzig of genereer niets zolang `check.sh` draait: axe valt dan om op een bestand dat even weg is. Verander je toch iets, dan telt de uitslag niet meer voor dat deel.

## Verslag

Kort: wat gevonden en opgelost is, wat bewust bleef staan en waarom, en wat niet getest is.

## Waar dit vandaan komt

- [mattpocock/skills](https://github.com/mattpocock/skills): `code-review` (regels en opdracht apart beoordelen, de lijst met code smells), `codebase-design` (diepe modules) en `tdd`.
- [modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance): wat de browser nu zelf kan.
- [design-system-performance-tests](https://github.com/denodell/design-system-performance-tests): de meting en de grenzen.
- Onze eigen eerdere rondes. Vindt een ronde een soort fout die hier niet staat, zet hem er dan bij.

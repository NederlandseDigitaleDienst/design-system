---
name: nldd-design-contribute
description: "Stel een wijziging voor aan @nldd/design-system: een ontbrekend component of variant, een patroon, een bug, of iets dat je nu omheen bouwt. Triggers: 'dit component mist iets', 'kan dit erbij in het designsysteem', 'een patroon voorstellen', 'bug melden in nldd', 'issue openen voor het designsysteem', 'waar meld ik dit', 'ik heb dit zelf nagebouwd'. Melden gaat via een issue op GitHub, voor iedereen. Voor bouwen met het designsysteem: nldd-design-build. Voor een versie verhogen: nldd-design-upgrade. Zegt ook waar de onderhouderskennis zit: die zit niet in deze plugin maar als repo-locale skills in de repository zelf, dus voor het ontwikkelen van het designsysteem zelf check je die uit."
metadata:
  type: reference
---

# Iets voorstellen aan het designsysteem

Je gebruikt deze skill als je met `@nldd/design-system` werkt en iets tegenkomt dat erin zou moeten zitten: een component dat mist, een variant die je nabouwt, een compositie die je in elk project opnieuw maakt, of gedrag dat kapot is.

## Maak een issue aan op GitHub

Alles begint bij een [issue](https://github.com/NederlandseDigitaleDienst/design-system/issues), of je nu binnen of buiten NLDD werkt. Een issue laat een spoor achter: wie later hetzelfde tegenkomt, vindt de melding terug. Waar het om gaat is een goed beschreven probleem, en daar gaat de rest van deze skill over. Begin niet met een pull request; daarover onderaan meer.

## Beschrijf het probleem, niet alleen je oplossing

Dit is de belangrijkste gewoonte, en de makkelijkste om over te slaan. Noem wat er in jouw interface niet lukt, niet alleen het component dat je in gedachten hebt.

Twee redenen. Vaak kan een bestaand component het al, en dan is het antwoord een attribuut in plaats van nieuw werk. En kan het niet, dan bepaalt jouw context het ontwerp: een component dat één product oplost ziet er anders uit dan een component dat de taak oplost.

Concreet, voor een ontbrekend component of variant:

- **Welke taak** van je gebruiker lukt nu niet, en wat heb je geprobeerd?
- **Wat bouw je nu in plaats daarvan?** Een omweg is het sterkste bewijs dat er iets mist. Laat de omweg zien, ook als die niet mooi is, met een screenshot erbij.
- **Waar draait het?** Het product of scherm waar dit speelt.

## Wat je bij een bug meegeeft

Dit is wat het meeste heen en weer scheelt:

- **De versie** van `@nldd/design-system` waarin je het zag. Niet de versie in je `package.json` maar wat je echt draait: `npm ls @nldd/design-system`. Een `^0.8.44` met een oud lockfile draait iets anders dan je denkt, en de helft van de gemelde bugs blijkt al gerepareerd te zijn.
- **Welk component** het betreft, en wat je verwachtte.
- **Een klein stukje HTML** dat het laat zien. Dit scheelt het meeste tijd van alles in deze lijst.
- **Een screenshot** als het gaat om hoe iets eruitziet. Met `gh issue create` kun je geen afbeelding meesturen: vraag de gebruiker dan om hem na het aanmaken aan het issue toe te voegen, en zeg welk scherm erop moet.

Controleer eerst of het in de [changelog](../nldd-design/changelog.md) al langskwam, en of het attribuut of slot dat je gebruikt echt bestaat in de [referentie](../nldd-design/reference.md). Dit designsysteem faalt stil: een verzonnen attribuut of icoonnaam rendert niets, zonder foutmelding, en dat lijkt op een bug in het component.

**Kwetsbaarheden gaan een andere route.** Die horen niet in een openbaar issue. Meld ze via het Nationaal Cyber Security Centrum, https://www.ncsc.nl/contact/kwetsbaarheid-melden, met "MinBZK/CIO-office github security response" erbij.

## Wat een upgrade tegenhoudt

Kan een upgrade niet goed doordat het designsysteem iets niet kan, zeg dat dan in het issue: wat er na de upgrade slechter is dan ervoor. De beheerders geven zo'n issue het label `blocking`. Ze proberen het snel op te pakken, maar kunnen niets beloven. Issues die de agent van de upgrade zelf meldt, hebben ook `uit-upgrade`.

## Een patroon voorstellen

Een patroon is iets anders dan een component: het beschrijft hoe je bestaande componenten samenstelt tot iets dat een taak afhandelt. De set staat in [`patterns/`](../nldd-design-build/patterns/) en groeit met wat zich in productie bewijst. Een patroon verdient zijn plek met bewijs, niet met een goed idee: het moet ergens draaien, en het moet een regel bij zich dragen die uitlegt waarom die compositie zo is.

Begin daarom bij het probleem en het bewijs, niet bij de code:

- **Welke taak** lost dit op, en waarom lukt dat niet met wat er al staat?
- **Waar draait het?** Noem de producten of schermen waar deze compositie al in gebruik is. Een compositie die in meerdere producten van verschillende teams terugkomt is een patroon van het designsysteem; iets dat in één app staat is voorlopig een gewoonte van die app. Dat sluit niets uit, maar het bepaalt hoe hard het bewijs is.
- **Wat is de regel?** Een patroon zonder "waarom zo" is een stuk voorbeeldcode, en dat hoort in een story bij het component.

Let op de grens met de ontwerprichtlijnen: compositie hoort in een patroon, een ontwerpkeuze hoort in de [ontwerprichtlijnen](../nldd-design/design-guidelines.md). Die wijzen sommige dingen expliciet af, wizards en megamenu's bijvoorbeeld, dus daar komt geen patroon voor, ook niet als een product ze heeft.

## Waar je op kunt rekenen

Eerlijk over hoe dit project werkt, zodat je weet wat je krijgt:

- **De maintainer beslist**, en wat afvalt krijgt een reden in het issue.
- **Ben je het oneens**, zeg dat in het issue. Komen jullie er niet uit, dan ligt de vraag bij het NLDD-team.
- **Een afwijzing is geen oordeel over je probleem.** Een designsysteem dat elk verzoek inwilligt wordt onbruikbaar, dus "dit houd je dichter bij je eigen project" is een geldige uitkomst, en dan weet je waar je staat.
- **Dichtbij houden is een keuze, geen troostprijs.** Een designsysteem is gelaagd: een core, daarboven soms een laag per organisatie, en daarnaast wat een project zelf bouwt. Hoe hoger in de boom, hoe duurzamer een component wordt, want meer teams geven er feedback op. Maar je hebt er ook minder invloed op, en het beweegt op een ander tempo dan het jouwe. Iets dat nog volop verandert houd je dus beter in je eigen project, tot het stil genoeg ligt om te delen.

## Als je zelf code schrijft

Kan, maar maak eerst een issue aan en schrijf daarna de code. Anders bouw je misschien iets wat een bestaand component al kan, of iets dat op een ontwerpkeuze afketst die je niet kende.

### Deze plugin helpt je niet bij het bouwen aan het designsysteem zelf

Belangrijk om te weten, want het is een makkelijke aanname: de skills in deze plugin zijn er voor wie het pakket **gebruikt**. Ze leren je niet hoe je een component in dit designsysteem schrijft. Vraag je Claude met alleen deze plugin om een nieuw component te bouwen, dan mist het model de conventies en levert het iets dat er van buiten goed uitziet en de interne regels overtreedt.

De kennis die je daarvoor nodig hebt zit in de **repository zelf**, als repo-locale skills onder `.claude/skills/`. Die reizen expres niet mee met de plugin: ze gaan over de binnenkant van dit designsysteem, veranderen met de codebase mee, en zouden bij een afnemer alleen in de weg zitten.

Je krijgt ze door de repository uit te checken en Claude Code daarin te starten; ze laden dan automatisch:

```
git clone https://github.com/NederlandseDigitaleDienst/design-system
cd design-system
npm ci
```

Wat er dan beschikbaar is:

| Skill | Waarvoor |
|---|---|
| `/component` | een Lit- en TypeScript-component implementeren: bestandsindeling, naamgeving, templates, de verplichte tests |
| `/css` | de CSS-conventies: breakpoints per stuk (geen mobile-first overrides), at-rule nesting, de vijf variabelenlagen |
| `/changelog` | een entry schrijven die een consument iets zegt, boven het nieuwste versieblok |
| `/translation-keys` | de conventies voor i18n-keys en microcopy |
| `/rule` | een regel toevoegen aan `nldd lint`, getest op patronen en echte apps |
| `/worktree` | een worktree opzetten voor een nieuwe branch, met `.env` en `.claude/` erin |

Die lijst kan met de codebase meebewegen; `ls .claude/skills/` in je checkout is de actuele waarheid.

`docs/CONTRIBUTING.md` in die repository is de bron voor wat er van een wijziging wordt verwacht (tests in een echte browser, geen CSS-fallbacks, conventionele commits) en loopt verder dan deze skill. Eén ding dat verrast: elke `nldd-*`-tag in de documentatie wordt in CI gecontroleerd tegen de echte component-API, dus een voorbeeld met een verzonnen attribuut laat de build falen.

## De andere skills in deze plugin

Bouw je iets wat je *niet* wilt voorstellen maar wel moet werken, dan hoort dat bij [`nldd-design-build`](../nldd-design-build/SKILL.md). Loop je hier tegen iets aan na een versiebump, kijk dan eerst bij [`nldd-design-upgrade`](../nldd-design-upgrade/SKILL.md): een breaking change kan in een patch zitten.

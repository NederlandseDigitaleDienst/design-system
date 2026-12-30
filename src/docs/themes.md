# Thema's

Een thema bepaalt de accentkleur van je dienst. Je kiest die uit de kleuren van de Rijkshuisstijl. Lintblauw is het standaardthema: als je geen thema instelt, verandert er niets. Het lint en het logo blijven altijd lintblauw. Ze horen bij de Rijksoverheid, niet bij je dienst.

## Stel het thema in op `<html>`

Importeer het gewenste thema en voeg het bijbehorende attribuut toe aan het `<html>`-element:

```js
import '@nldd/design-system/styles/themes/geel';
```

```html
<html lang="nl" data-nldd-theme="geel">
```

Wil je bezoekers tijdens het gebruik van thema laten wisselen? Importeer dan `@nldd/design-system/styles/themes/all`. Dat bestand bevat alle thema's. Met een ander attribuut wissel je het thema van de hele pagina, zonder de pagina opnieuw te laden.

Zet het attribuut op `<html>`, niet op `nldd-shell`. Een sheet, popover of dialoog hangt aan `<body>` en valt daardoor buiten de shell. Die onderdelen zouden het thema anders missen. Een thema geldt dus voor de hele website, niet voor een deel van de pagina.

Een attribuut heeft alleen effect als het bijbehorende thema is geladen. Is dat niet zo, dan blijft lintblauw actief.

## Dwing licht of donker af met `data-scheme` op `<html>`

Zonder instelling volgt de pagina de voorkeur van het besturingssysteem of de browser. Met `data-scheme` op `<html>` leg je de weergave vast:

```html
<html lang="nl" data-scheme="dark">
```

1. **`light`**: altijd de lichte weergave.
2. **`dark`**: altijd de donkere weergave.
3. **Geen attribuut**: de voorkeur van het besturingssysteem.

Een schakelaar in je app zet het attribuut of haalt het weg, en de pagina wisselt zonder te herladen. Het werkt met elk thema. Gebruik het attribuut en geen eigen `color-scheme` in je CSS: het designsysteem zet `color-scheme` zelf op basis van het attribuut, en alleen een wissel van het attribuut laat de componenten opnieuw tekenen die dat nodig hebben. Zet het op `<html>`, om dezelfde reden als het thema: een sheet, popover of dialoog hangt aan `<body>`.

## Elke rol volgt zijn eigen contrastregel

Een thema kleurt niet alles op dezelfde manier. Voor elke rol kiest het designsysteem de kleurstap die het dichtst bij de themakleur ligt en aan de contrastregel voldoet. Dit zijn de 10 rollen:

1. **Knop** (`appearance="primary"`): de tekst heeft een contrast van minstens 4,5:1. De tekst is wit als dat kan, anders zwart. In de donkere weergave heeft ook het knopvlak minstens 3:1 contrast met de pagina.
2. **Badge en statusbalk** (`color="accent"` en `variant="accent"`): volgen dezelfde regel als de knop, want je leest ze aan hun tekst. Een gele badge is daarom felgeel met zwarte tekst.
3. **Vlak**: het accentvlak van de hero ligt in beide weergaven zo dicht mogelijk bij de themakleur. Witte of zwarte tekst erop heeft minstens 4,5:1 contrast. Je kunt `nldd-box` en `nldd-card` de achtergrond `background="accent-tinted"` geven. Die krijgt een tint van de themakleur, met hetzelfde contrast als `tinted`.
4. **Selectie** (het vlak van een checkbox, radio, switch en slider, en de rand van een gekozen segment, toggle, dag, tijd of kleurstaal): gebruikt de knopkleur als die minstens 3:1 contrast heeft met de pagina. Is de knopkleur te licht, zoals in de lichte weergave bij lichtblauw, roze en mintgroen, dan krijgt de selectie een donkerdere stap van de themakleur. Bij geel en donkergeel is ze daar donkergrijs. Bij rood en robijnrood is de selectie altijd neutraal: donkergrijs in de lichte weergave en lichtgrijs in de donkere. Bij oranje alleen in de lichte weergave. Binnen de rand ligt een lichte tint van dezelfde kleur, dus die is grijs waar de selectie neutraal is.
5. **Markering** (het item waar je staat in een menu, mentionlijst of andere lijst): heeft minstens 3:1 contrast met de achtergrond. De tekst erop heeft minstens 4,5:1 contrast. De kleur is die van de selectie. Alleen bij rood, robijnrood en oranje is de markering in de kleur van de knop.
6. **Huidige plek** (het huidige tabblad en de huidige pagina in de paginering): gebruikt de knopkleur als die minstens 3:1 contrast heeft met de pagina, ook bij rood, robijnrood en oranje. Is de knopkleur te licht, dan is de huidige plek grijs. Dat geldt in de lichte weergave voor lichtblauw, roze, mintgroen, geel en donkergeel. In een donkerdere stap van de themakleur zou zo'n groot vlak meer opvallen dan de primaire knop.
7. **Accenttekst** (`color="accent"` op tekst en in de menubalk): heeft minstens 4,5:1 contrast.
8. **Link** (`nldd-link` en links in rich text): heeft minstens 4,5:1 contrast en is altijd onderstreept. Soms lijkt de kleur die aan die eis voldoet niet genoeg op de themakleur. Dan gebruikt de link lintblauw: in de lichte weergave bij geel, donkergeel (olijf) en oranje (bruin).
9. **Focusring**: heeft minstens 4,5:1 contrast met de basisachtergrond. In de donkere weergave krijgt de ring de knopkleur als die dat contrast haalt. Een lichte themakleur blijft daardoor even fel.
10. **Categorie** (tag en voortgang met `color="accent"`): volgt de categorie van de themakleur.

Bij hover en active schuift de kleur één stap verder, weg van de tekstkleur. Een test controleert bij elke wijziging aan het pakket of elk thema aan deze contrastregels voldoet.

Bij een knop is de tekst het belangrijkste herkenningspunt. Daarom kan de knopkleur dicht bij de themakleur blijven, ook als het vlak weinig contrast met de pagina heeft. Een selectie moet zelf goed zichtbaar zijn. Een gele knop blijft in de lichte weergave dus geel, terwijl een aangevinkte checkbox donkergrijs is.

Op een geselecteerde rij neemt een aangevinkte control de tekstkleur van die rij over. Op de grijze achtergrond kan de themakleur namelijk minder dan 3:1 contrast hebben. Op het accentvlak van de hero kun je `color="content"` instellen op een checkbox, radio of switch. De control neemt dan de tekstkleur van het vlak over en gebruikt de kleur van het vlak voor het vinkje.

## In de donkere weergave wordt het accent vaak lichter

In de lichte weergave staat witte tekst op een donker accent. In de donkere weergave is dat bij de meeste kleuren omgekeerd: knoppen, badges, selecties en tabbladen krijgen een lichte tint met zwarte tekst.

Ook het vinkje van een checkbox, de stip van een radio en de knop van een switch veranderen mee. Ze krijgen de kleur van de pagina, zodat ze als een uitsparing in het vlak zichtbaar zijn.

Is de themakleur zelf licht, zoals geel, oranje, roze of een lichte tint blauw of groen? Dan blijft die kleur in de donkere weergave hetzelfde. Rood en robijnrood behouden ook hun kleur, met witte tekst. Een lichtere rode tint zou eerder op zalm of roze lijken dan op rood.

## Geel wordt donkergrijs of bijna zwart voor tekst en selectie

Geel heeft geen donkere variant die nog duidelijk geel oogt. Een donkere geeltint die genoeg contrast biedt voor tekst, wordt olijf. Daarom zijn in de lichte weergave de selectie, het bannericoon en de focusring bij geel en donkergeel donkergrijs, en is accenttekst bijna zwart. Links zijn lintblauw, zoals bezoekers van een link verwachten. De voortgangsbalk en -cirkel zijn er in de lichte weergave donkergrijs, net als de selectie, want lichtgeel valt op een witte pagina nauwelijks op. Wil je ze toch in kleur, kies dan `color="geel"` of `color="donkergeel"`: die zijn donkerder en passen bij het thema.

In de donkere weergave speelt dit probleem niet. Knoppen, selecties, accenttekst, links, het bannericoon en de focusring kunnen daar felgeel zijn.

## Rood en oranje lijken niet op een melding

In het designsysteem staat rood voor een fout of een onomkeerbare actie. Oranje staat voor een waarschuwing. Een rood vinkje of een oranje banner kan daardoor op een melding lijken.

Onderdelen die je leest als merk, plaats of hoeveelheid, behouden bij rood, robijnrood en oranje wel de themakleur. Dat geldt voor de knop, hero, badge, statusbalk, het huidige tabblad, de voortgangsbalk en de tag.

- **Rood en robijnrood**: de selectie is donkergrijs in de lichte weergave en lichtgrijs in de donkere. Markeringen in menu's en lijsten, links, accenttekst en de focusring blijven in beide weergaven rood. Accenttekst heeft daarmee dezelfde kleur als een foutmelding.
- **Oranje**: de selectie is donkergrijs in de lichte weergave en oranje in de donkere. Een lichtoranje vinkje op een donkere achtergrond leest niet als een waarschuwing. Markeringen in menu's en lijsten zijn in beide weergaven oranje, net als de knop. Links zijn lintblauw in de lichte weergave en oranje in de donkere. Accenttekst is bijna zwart in de lichte weergave en oranje in de donkere. De focusring is in beide weergaven oranje. De accenttekst heeft in de donkere weergave dezelfde kleur als een waarschuwing.

Banners zijn bij deze drie thema's neutraal. Een tag met `color="accent"` heeft wel de themakleur. Mag hij niet als melding lezen, kies dan `color="neutral"`.

## Het grijs krijgt een subtiele kleurtint

Elk thema heeft een eigen grijsschaal met een lichte tint van de themakleur. Hoe sterk die tint is, verschilt per kleur en is op het oog gekozen. Blauw leest ook met meer tint nog als grijs, terwijl groen dan echt groen wordt en bruin naar olijf neigt. De blauwe thema's hebben daarom de meeste tint, en geel, oranje, bruin, mosgroen en donkergroen de minste.

De helderheid van elke stap blijft gelijk aan die van het standaardgrijs. Daardoor blijven ook de contrasten gelijk.

Gebruik in je eigen CSS altijd `--primitives-color-neutral-*`. Die naam geeft in elk thema het juiste grijs.

## Gebruik de kleurschalen in je eigen build

Genereer je zelf tokens, bijvoorbeeld voor een statische website? Dan staan de kleurschalen van alle thema's in twee bestanden:

1. **`@nldd/design-system/styles/colors/accent`**: de accentkleur van elk thema, zoals `--primitives-color-geel-500`.
2. **`@nldd/design-system/styles/colors/neutral`**: het grijs van elk thema, zoals `--primitives-color-geel-neutral-500`. Het grijs van het standaardthema heet `lintblauw-neutral`.

In een app die de componenten gebruikt, heb je deze bestanden niet nodig.

## Deze kleuren veranderen niet mee

- Het lint en het logo.
- Kleuren met een vaste naam, zoals `color="lintblauw"` op een tag, icoon of voortgangsbalk.
- Statuskleuren: `success`, `warning` en `critical`.
- De syntaxkleuren in `nldd-code-viewer`.
- De kleur van de browserbalk (`<meta name="theme-color">`). Die hoort bij de header, en die staat in elk thema op hetzelfde basisvlak.

## Gebruik de favicon van je thema

Elk thema heeft een eigen favicon, touch icon en app-iconen: het vlak achter het lint krijgt de themakleur, het lint en het wapen blijven zoals ze zijn. Kopieer de bestanden naar de map die je statisch serveert en verwijs ernaar:

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/touch-icon.png">
```

De bestanden staan in `@nldd/design-system/favicon/geel/`, met de naam van het thema in het pad. Zonder thema gebruik je `@nldd/design-system/favicon.svg` en `@nldd/design-system/touch-icon.png`.

### Voeg een manifest toe voor het beginscherm

Zet iemand je app op het beginscherm van een Android-telefoon of installeert iemand hem in Chrome, dan komen de naam en het icoon uit een webmanifest. Een iPhone gebruikt het touch icon. Kopieer `app-icon-192.png`, `app-icon-512.png` en `app-icon-maskable-512.png` uit dezelfde map, en zet dit bestand ernaast als `manifest.json`:

```json
{
	"name": "Mijn Dienst",
	"short_name": "Mijn Dienst",
	"lang": "nl",
	"start_url": "/",
	"display": "minimal-ui",
	"background_color": "#ffffff",
	"icons": [
		{ "src": "/app-icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
		{ "src": "/app-icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
		{ "src": "/app-icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
	]
}
```

Verwijs ernaar in de `<head>`:

```html
<link rel="manifest" href="/manifest.json">
```

- **Vul je eigen naam in.** `short_name` staat onder het icoon, dus houd die kort.
- **Kies `standalone` alleen als je app zelf een weg terug heeft.** De terugknop van de browser is dan weg. Met `minimal-ui` blijft die staan waar de browser dat ondersteunt.
- **Gebruik voor `maskable` het aparte bestand.** Android kan van dat icoon aan elke kant tot 10% afsnijden, bijvoorbeeld tot een cirkel. Het lint en het wapen staan er daarom kleiner in.

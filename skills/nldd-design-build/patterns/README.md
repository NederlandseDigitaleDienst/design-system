# Patronen

Een component beantwoordt "wat is dit ding". Een patroon beantwoordt "hoe zet ik deze dingen samen tot iets dat een taak van de gebruiker afhandelt".

De set groeit met wat zich in productie bewijst. Staat jouw geval er nog niet bij, kijk dan of een van deze patronen de compositie al dekt; zo niet, dan is [`../reference.md`](../../nldd-design/reference.md) de volledige API en [de website](https://design.digitaledienst.overheid.nl/componenten/) het levende voorbeeld.

**De opbouw van een scherm**

| Patroon | Voor welke taak |
|---|---|
| [Paginaopbouw](page-structure.md) | Het geraamte van elke pagina: de schil, de header, de secties en de footer |
| [Home](home-page.md) | Het startpunt van een website: wat je er kunt vinden en doen |
| [Onderwerppagina](topic-page.md) | De home voor een onderwerp op een lager niveau |
| [Navigatiepagina](navigation-page.md) | De weg wijzen naar de pagina's eronder |
| [Contentpagina](content-page.md) | De details op het laagste niveau: uitleg over één onderwerp, taak of besluit |
| [Applicatie](application.md) | Een scherm met panelen naast elkaar, elk met een eigen pagina |
| [Chat](chat.md) | Een gesprek dat heen en weer gaat, dat het scherm vult of als blok op een pagina staat |
| [Werkbalk met acties](toolbar-with-actions.md) | Acties boven een scherm die ook op smal bereikbaar blijven |

**Inhoud tonen**

| Patroon | Voor welke taak |
|---|---|
| [Lijst](list.md) | Een reeks records tonen waar je per record iets mee doet |
| [Filteren](filtering.md) | Zoeken en filteren, met de filters in beeld en een weg terug |
| [Lezen in een sheet](read-in-a-sheet.md) | Lange uitleg bij een rij tonen zonder dat de pagina verschuift |

**Formulieren**

| Patroon | Voor welke taak |
|---|---|
| [Formulier](form.md) | Welke vorm een formulier krijgt, en wat elke vorm gemeen heeft: labels, groepen en validatie |
| [Start](form-start.md) | Het begin van elk formulier: wat iemand nodig heeft, en wat je al weet |
| [Formulier op één pagina](form-one-page.md) | Een paar vragen over één ding, zonder kopjes |
| [Formulier met secties](form-with-sections.md) | Vragen op één pagina, in groepen onder een kop |
| [Formulier met step-bar](form-with-step-bar.md) | Een formulier van 2 tot en met 7 stappen, met een balk die laat zien waar je bent |
| [Formulier met step-list](form-with-step-list.md) | Een formulier van meer dan 7 stappen, met de stappen in een zijbalk |
| [Formulier met subpagina's](form-with-subpages.md) | Een formulier waarin een stap zelf pagina's heeft, met stappen die openklappen in een zijbalk |
| [Adres](form-address.md) | Een adres vragen met postcode en huisnummer, de straat en de plaats opzoeken, en een adres in het buitenland |
| [Samenvatting](form-summary.md) | De laatste stap, Samenvatting: alles wat is ingevuld, met een weg terug naar elk antwoord |
| [Bevestiging](form-confirmation.md) | De pagina na het versturen: wat er gelukt is, het nummer en wat er nu gebeurt |

**Iets van de gebruiker vragen**

| Patroon | Voor welke taak |
|---|---|
| [Bericht sturen](send-a-message.md) | Iets kort zeggen tegen een ander, onder de berichten op de pagina waar het over gaat |
| [Menu bij een knop](menu-from-a-button.md) | Meer acties of keuzes aanbieden dan er knoppen passen |
| [Bewerken in een sheet](edit-in-a-sheet.md) | Iets laten bewerken zonder de context weg te halen |
| [Onomkeerbare actie](irreversible-action.md) | Een keuze over iets dat niet terug te draaien is |

## Waar patronen ophouden

Deze bestanden beschrijven **compositie-mechaniek**: welk component in welk component, en waarom die volgorde. De keuzes daarachter (wanneer een modal gerechtvaardigd is, hoe je microcopy schrijft, waarom je optionele velden markeert in plaats van verplichte) staan in [`../design-guidelines.md`](../../nldd-design/design-guidelines.md). Die blijven de canonieke bron voor ontwerpvragen.

Twee dingen staan er bewust niet in, omdat de ontwerprichtlijnen ze afwijzen: **wizards** ("een symptoom van een slechte onderliggende UI") en **megamenu's**.

## Hoe deze patronen tot stand komen

Ze zijn afgeleid uit code die in productie draait, niet uit wat we ons herinneren. Twee bronnen wegen het zwaarst:

1. **Commits waarin de regel expliciet wordt opgeschreven,** door wie het systeem heeft ontworpen. Die leveren het "waarom" achter een compositie.
2. **Hoe vaak een compositie over producten heen terugkomt,** gemeten in de broncode van de apps die op dit systeem draaien, in Vue, Astro, Angular en server-gerenderde templates. Een compositie die alleen in één app voorkomt is een gewoonte van die app; wat terugkomt in code van teams die elkaar niet kennen, is een patroon van het systeem.

Een patroon voorstellen doe je via een issue, met het probleem en het bewijs erbij: waar draait dit, en welke taak lost het op. Code mag later.

Elk patroon staat ook op [de website](https://design.digitaledienst.overheid.nl/patronen/), met de voorbeelden live en een test op wat het patroon belooft. De bestanden hier zijn uit die pagina's gegenereerd, uit dezelfde markup die daar draait: het voorbeeld dat je kopieert, is het voorbeeld dat getest is.

Elk `nldd-*`-element in deze bestanden wordt in CI gecontroleerd tegen de echte component-API (`npm run validate:skill-markup`), dus een tag, attribuut, slot of icoonnaam die niet bestaat laat de build falen.

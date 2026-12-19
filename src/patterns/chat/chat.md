# Chat

Een chat gebruik je voor een gesprek dat heen en weer gaat: tussen een inwoner en een behandelaar over een aanvraag, tussen collega's in een team, of met een assistent die vragen beantwoordt. Het gesprek vult het scherm of staat als blok op een pagina. Is een reactie onder een aanvraag of een dossier alles wat er nodig is, gebruik dan [bericht sturen](/patronen/send-a-message/).

## Compositie

```
nldd-shell
  └─ nldd-navigation-split-view
       ├─ nldd-page                      slot="primary-sidebar", de gesprekken
       │    ├─ nldd-top-title-bar        slot="header", heading-level="2", collapse-anchor
       │    └─ nldd-simple-section
       │         ├─ nldd-title           slot="header", dezelfde tekst als de balk
       │         └─ nldd-list            type="navigation", een rij per gesprek
       └─ nldd-page                      slot="main", landmarks="page", sticky-header
            ├─ nldd-top-title-bar        slot="header", met wie, en back-text naar de gesprekken
            └─ nldd-messenger            vult de pagina
                 ├─ nldd-message-list    het gesprek, met hide-authors bij één op één
                 │    ├─ nldd-message-list-marker  een dag of tijd, "Nieuw", of wat er gebeurde
                 │    └─ nldd-message    een bericht, met actions en reactions
                 │         └─ nldd-attachment slot="attachments", een per bestand of foto
                 └─ nldd-message-composer     slot="footer"
                      └─ nldd-attachment     slot="attachments", dismissible, een per gekozen bestand
nldd-popover                             een voor het hele gesprek
  ├─ nldd-top-title-bar                  in een groep, in een nldd-page om de inhoud
  ├─ nldd-container                      de emoji, elk een nldd-toggle-button
  └─ nldd-list                           wie wat gaf, in een groep
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Elk gesprek staat in een messenger, waar het ook staat.** Een [`nldd-messenger`](/componenten/messenger/) zet de [`nldd-message-list`](/componenten/message-list/) boven de [`nldd-message-composer`](/componenten/message-composer/) en laat alleen de berichten scrollen. Het veld blijft in beeld, en een kort gesprek begint onderaan, bij het veld. Geef de lijst geen eigen hoogte en zet er geen sectie omheen: dat regelt de messenger.

**Vult het gesprek het scherm, zet de messenger dan direct in de pagina.** In een [`nldd-page`](/componenten/page/) neemt hij de ruimte onder de titelbalk. De pagina scrollt dan zelf niet, maar houdt de titelbalk, de terugknop en de plek van de hoofdinhoud voor een schermlezer. Is het gesprek een onderdeel van een pagina, zie dan [op een pagina](#op-een-pagina).

**De gesprekken zijn de zijbalk, het gesprek is de hoofdinhoud.** Wie wisselt tussen gesprekken, wil de lijst ernaast hebben: een [`nldd-list`](/componenten/list/) met `type="navigation"`, met per rij een avatar, de naam en het laatste bericht. Op een telefoon past er één van de twee, en brengt de terugknop van het gesprek je naar de lijst. Er is dan geen gesprek open. Zet bij `back` dus `empty` op de pagina van het gesprek, haal `current` van de rij en geef die rij de focus. Het overige staat in [applicatie](/patronen/application/).

**Met zijn tweeën hoeft de naam niet bij elk bericht.** De kant en de kleur van de bubbel zeggen wie het schreef, en de titelbalk zegt met wie je praat. Zet `hide-authors` op de lijst, maar geef elk bericht wel zijn `author` en avatar: een schermlezer hoort de naam nog. In een groep laat je het weg, ook als daar nog maar één iemand iets schreef.

**Zet getypte tekst nooit als HTML in de pagina.** Anders kan iemand met een bericht een script laten draaien bij wie het leest. De tekst van een bericht is een [`nldd-rich-text`](/componenten/rich-text/), ook als het één regel is. Maak zelf de alinea's, en laat de browser de tekst erin zetten:

```js
function toParagraphs(value) {
  return value.trim().split(/\n\s*\n/).map((lines) => {
    const paragraph = document.createElement('p');
    lines.split('\n').forEach((line, index) => {
      if (index) paragraph.append(document.createElement('br'));
      paragraph.append(line);
    });
    return paragraph;
  });
}

richText.replaceChildren(...toParagraphs(event.detail.value));
```

Is de tekst Markdown, uit een [`nldd-rich-text-editor`](/componenten/rich-text-editor/) of van een assistent, zet die dan om met een Markdown-renderer en haal de HTML daarna door een sanitizer.

**Kies per bericht wat er kan.** Noem in `actions` wat er met een [`nldd-message`](/componenten/message/) kan. Het bericht kiest de volgorde, het icoon en de tekst, zodat elke app ze hetzelfde laat zien. Op je eigen bericht reageer je niet, maar je bewerkt en verwijdert het wel. Een actie van je eigen app gaat in het menu van het bericht. Mis je een actie die elke app nodig heeft, vraag hem dan aan in plaats van een eigen knop naast het bericht te zetten.

**Markeer de momenten in het gesprek.** Een [`nldd-message-list-marker`](/componenten/message-list-marker/) zet de dag op een lijn boven het eerste bericht van die dag, en de dag en de tijd zonder lijn als het gesprek na een uur of langer verdergaat. Dat laatste komt vaker, en lijnen zouden het gesprek dan te druk maken. "Nieuw" staat boven het eerste bericht dat de lezer nog niet zag, en een gebeurtenis als "Noor Bakker is toegevoegd" staat waar hij gebeurde. Geef een moment en "Nieuw" een `heading-level`, één onder de titel van het gesprek: een schermlezer springt dan van moment naar moment.

## Bestanden en foto's

**Elk bestand en elke foto is een [`nldd-attachment`](/componenten/attachment/).** Met `attachable` op de composer kies, sleep of plak je ze. Wat iemand toevoegt, staat boven de tekst, en na het versturen in het bericht. Voeg je in het voorbeeld een bestand toe, dan zie je het hele verloop.

**Begin met uploaden zodra iemand een bestand kiest.** Meestal is het dan binnen voor iemand op versturen drukt. Houd het bericht tegen zolang er nog een bestand onderweg is, zodat het niet zonder bijlage aankomt. Controleer zelf het type en de grootte: wat de bestandskiezer toestaat, geldt niet voor slepen en plakken.

**Geef een foto een `alt` als je weet wat erop staat.** Zonder hoort een schermlezer de bestandsnaam, en `IMG_2041.jpg` zegt niets. Laat de afzender bijvoorbeeld een omschrijving toevoegen.

**Stukken bij een aanvraag zijn geen bijlagen.** Een lijst met stukken is een [`nldd-list`](/componenten/list/).

## Op een pagina

<!-- voorbeeld: OpEenPagina -->

**Op een pagina over meer dan het gesprek is de messenger een blok.** Dat is bijvoorbeeld een contactpagina, met uitleg erboven en andere manieren van contact eronder. In een sectie krijgt het gesprek een rand en een vaste hoogte, en blijft er op een telefoon pagina over om langs te scrollen. Gebruik er geen `iframe` voor.

**Laat de namen hier staan.** Er is geen titelbalk die zegt met wie je praat, dus laat `hide-authors` weg.

**Geef een andere weg.** Niet iedereen kan of wil chatten. Zet onder het gesprek hoe iemand je anders bereikt.

## Met een team

<!-- voorbeeld: MetEenTeam -->

**In een groep staat elk bericht onder zijn afzender.** Met `variant="plain"` op de lijst staan alle berichten aan dezelfde kant, zonder vlak. Wie wat zei, lees je dan van boven naar beneden, hoeveel mensen er ook meedoen. Praat je met één persoon, neem dan bubbels. Kies per gesprek en wissel niet per bericht.

**Waar je op antwoordt, staat boven het veld.** Zet een [`nldd-message-quote`](/componenten/message-quote/) in `slot="top"` van de composer. Zo zie je bij het typen waar het over gaat, ook als je verder scrolt. Na het versturen staat hetzelfde citaat boven je antwoord, met een link naar het bericht waar het op reageert.

**Bewerk een bericht op zijn eigen plek.** Met `editing` wordt het bericht een veld, tussen wat eromheen gezegd is, en blijft wat je in de composer aan het schrijven was daar staan. Schrijf je met opmaak, bewerk dan met dezelfde editor. Zet daarna `edited` op het bericht, zodat wie het al las, weet dat het veranderd is.

**Vraag of je een bericht echt wilt verwijderen.** Wie het al las, mist het daarna, en het kan niet terug. Volg [onomkeerbare actie](/patronen/irreversible-action/). Het bericht blijft daarna staan als "Dit bericht is verwijderd", met `deleted`: zo klopt een antwoord dat ernaar verwijst nog. Haal wel de tekst eruit, want wat in het bericht staat, blijft in de pagina.

**Een bericht dat niet aankwam, blijft staan.** Zet het meteen in de lijst als iemand verstuurt, en zet `invalid` erop als het niet aankomt. Opnieuw versturen zet het onderaan, want de ander ziet het pas als het aankomt: zo staan de berichten bij iedereen in dezelfde volgorde. Verwijderen vraagt hier niets, want niemand heeft het gelezen.

**Zeg in het veld wat de app al weet.** Met `maxlength` verstuurt de composer niets voorbij de grens, en met `invalid` houd je zelf een bericht tegen, zoals een bericht met een burgerservicenummer. Zo komt een bericht niet eerst in de lijst om daarna als "Niet verstuurd" terug te komen.

**Wie typt, staat waar zijn bericht komt.** Zet een bericht met `busy` en de naam van wie typt, zonder tekst, onderaan de lijst. Komt het bericht, zet de tekst dan in datzelfde bericht: de puntjes worden het bericht. Stopt iemand met typen, zet dan `hidden` op het bericht in plaats van het weg te halen, zodat het gesprek niet springt bij elke pauze.

## Reacties

**Laat reacties weg waar een duim een toezegging kan lijken.** Een duim van een behandelaar onder de vraag of een aanvraag door kan, leest een inwoner als een ja. Tussen collega's speelt dat minder. Wil je reacties, zet dan `react` in `actions`.

**Een klik op de reacties laat zien wie wat gaf.** Alle reacties samen zijn één knop onder het bericht. Het is geen aan/uit-knop: wie wil weten van wie een duim komt, zou dan per ongeluk zelf reageren. Kun je niet iedereen noemen die reageerde, laat de namen dan weg: een lijst met minder namen dan het aantal klopt niet.

**Houd de volgorde waarin de reacties gegeven zijn.** Een nieuwe komt achteraan. Sorteer je op aantal, dan ziet dezelfde knop er na elke reactie anders uit.

## Met een assistent

<!-- voorbeeld: MetEenAssistent -->

Een gesprek met een assistent heeft geen lijst met gesprekken nodig: één pagina, met de messenger.

**De vraag is een bubbel, het antwoord niet.** Het antwoord krijgt `variant="plain"`: zonder vlak, over de volle breedte. Een antwoord is vaak lang en heeft opmaak, zoals een lijst of een codeblok.

**Zeg bij elk antwoord dat het van een AI komt.** Zet `ai` op elk bericht van de assistent. Geef de assistent een avatar met een icoon, geen naam of foto van een mens. Zie [de ontwerprichtlijnen](/handleidingen/richtlijnen/#feedback-en-state).

**Een antwoord dat binnenkomt, is `busy`.** Zet het op het bericht en op de composer tot het antwoord klaar is. De verstuurknop wordt dan een stopknop, en een schermlezer hoort het antwoord één keer, in zijn geheel. Render bij elk nieuw stuk het hele antwoord opnieuw vanuit de Markdown, zodat een lijst of codeblok die nog niet af is, steeds goed staat.

**Bronnen en knoppen staan onder het antwoord.** Waar het antwoord vandaan komt, staat eronder, met een link. Met `show-actions` zijn de knoppen altijd in beeld. Kopiëren, een oordeel en opnieuw proberen zijn genoeg.

**Suggesties versturen meteen.** Zet ze als [`nldd-button`](/componenten/button/) met `size="sm"` in een [`nldd-container`](/componenten/container/) met `layout="wrap"`, in `slot="top"` van de composer. Wie een suggestie kiest, wil die vraag stellen. Haal ze weg zodra het gesprek begonnen is.

## Verbinding

**Zeg het als de verbinding wegvalt, en houd vast wat iemand verstuurt.** Met `reconnecting` op de messenger staat boven het veld dat het gesprek opnieuw verbindt. Wat iemand intussen verstuurt, blijft in het veld staan, de regel zegt in rood dat het niet verstuurd is, en je app krijgt niets. Is de verbinding terug, dan verstuurt de gebruiker het zelf opnieuw: probeer het niet automatisch.

**Een gesprek dat elders verdergaat of afgelopen is, is `closed`.** Het veld maakt plaats voor de reden, zoals "Je bent in een ander tabblad verdergegaan." Kan het gesprek hier weer verder, zet er dan een knop bij die dat doet. Wat in het veld stond, blijft bewaard.

## Toegankelijkheid

Wat je gratis krijgt:

- het gesprek is een log met een naam, en een nieuw bericht wordt één keer voorgelezen als het compleet is;
- elke knop naast een bericht zegt bij welk bericht hij hoort;
- de knop naar het nieuwste bericht verschijnt zodra je terugscrolt.

Wat jij nog moet doen:

- een `accessible-label` op de lijst en op de composer die zegt met wie het gesprek is;
- `landmarks="page"` op de pagina van het gesprek;
- een `heading-level` op een moment en op "Nieuw";
- een `alt` bij een foto als je weet wat erop staat;
- de focus op de rij van het gesprek na de terugknop, en op het bericht na verwijderen, want de knop die het menu opende, is weg.

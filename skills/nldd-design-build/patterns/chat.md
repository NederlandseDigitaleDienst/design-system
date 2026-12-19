<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/chat/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: chat

Een chat gebruik je voor een gesprek dat heen en weer gaat: tussen een inwoner en een behandelaar over een aanvraag, tussen collega's in een team, of met een assistent die vragen beantwoordt. Het gesprek vult het scherm of staat als blok op een pagina. Is een reactie onder een aanvraag of een dossier alles wat er nodig is, gebruik dan [bericht sturen](send-a-message.md).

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

```html
<nldd-shell>
  <nldd-navigation-split-view>
    <nldd-page
      slot="primary-sidebar"
      accessible-label="Gesprekken"
      sticky-header
    >
      <nldd-top-title-bar
        slot="header"
        text="Gesprekken"
        heading-level="2"
        collapse-anchor="gesprekken-titel"
      ></nldd-top-title-bar>
      <nldd-simple-section>
        <nldd-title
          id="gesprekken-titel"
          slot="header"
          size="display-4"
          text="Gesprekken"
          heading-level="2"
        ></nldd-title>
        <nldd-list
          type="navigation"
          accessible-label="Gesprekken"
        >
          <nldd-list-item
            href="#anouk-de-vries"
            current
          >
            <nldd-cell vertical-alignment="top">
              <nldd-avatar
                name="Anouk de Vries"
                size="32"
                decorative
              ></nldd-avatar>
            </nldd-cell>
            <nldd-spacer-cell size="12"></nldd-spacer-cell>
            <nldd-text-cell
              text="Anouk de Vries"
              supporting-text="En de foto ook. Kan team Uitvoering nu verder?"
            ></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item href="#team-uitvoering">
            <nldd-cell vertical-alignment="top">
              <nldd-avatar
                name="Team Uitvoering"
                size="32"
                decorative
              ></nldd-avatar>
            </nldd-cell>
            <nldd-spacer-cell size="12"></nldd-spacer-cell>
            <nldd-text-cell
              text="Team Uitvoering"
              supporting-text="Dossier D-318 staat klaar."
            ></nldd-text-cell>
          </nldd-list-item>
        </nldd-list>
      </nldd-simple-section>
    </nldd-page>

    <nldd-page
      slot="main"
      landmarks="page"
      sticky-header
    >
      <nldd-top-title-bar
        slot="header"
        text="Anouk de Vries"
        back-text="Gesprekken"
      ></nldd-top-title-bar>
      <nldd-messenger>
        <nldd-message-list
          accessible-label="Gesprek met Anouk de Vries"
          hide-authors
        >
          <nldd-message-list-marker
            text="Vandaag"
            heading-level="2"
          ></nldd-message-list-marker>
          <nldd-message
            author="Anouk de Vries"
            datetime="2026-12-10T14:32"
            actions="react copy"
          >
            <nldd-avatar
              slot="avatar"
              name="Anouk de Vries"
              decorative
            ></nldd-avatar>
            <nldd-rich-text spacing="tight">
              <p>Hoi, ik heb een vraag over Aanvraag A-1042. Welke stukken heb je nog van mij nodig?</p>
            </nldd-rich-text>
          </nldd-message>
          <nldd-message
            author="Jij"
            datetime="2026-12-10T14:33"
            outgoing
          >
            <nldd-attachment
              slot="attachments"
              text="Offerte dakisolatie.pdf"
              supporting-text="240 kB"
              href="#offerte-dakisolatie"
            ></nldd-attachment>
            <nldd-attachment
              slot="attachments"
              text="Foto van het dak.jpg"
              src=""
              alt="Een schuin dak met rode pannen en een dakraam"
              href="#foto-van-het-dak"
            ></nldd-attachment>
            <nldd-rich-text spacing="tight">
              <p>De offerte van de dakisolatie en een foto van het dak.</p>
            </nldd-rich-text>
          </nldd-message>
          <nldd-message
            author="Anouk de Vries"
            datetime="2026-12-10T14:35"
            actions="react copy"
            reactions='[{"emoji": "👍", "count": 1, "mine": true}]'
          >
            <nldd-avatar
              slot="avatar"
              name="Anouk de Vries"
              decorative
            ></nldd-avatar>
            <nldd-rich-text spacing="tight">
              <p>De offerte staat erbij.</p>
            </nldd-rich-text>
          </nldd-message>
          <nldd-message-list-marker
            variant="new"
            heading-level="2"
          ></nldd-message-list-marker>
          <nldd-message
            author="Anouk de Vries"
            datetime="2026-12-10T14:41"
            actions="react copy"
          >
            <nldd-avatar
              slot="avatar"
              name="Anouk de Vries"
              decorative
            ></nldd-avatar>
            <nldd-rich-text spacing="tight">
              <p>En de foto ook. Kan team Uitvoering nu verder?</p>
            </nldd-rich-text>
          </nldd-message>
        </nldd-message-list>
        <nldd-message-composer
          slot="footer"
          name="bericht"
          accessible-label="Bericht aan Anouk de Vries"
          placeholder="Bericht"
          attachable
        ></nldd-message-composer>
      </nldd-messenger>
    </nldd-page>
  </nldd-navigation-split-view>
</nldd-shell>
```

## Waarom zo

**Elk gesprek staat in een messenger, waar het ook staat.** Een [`nldd-messenger`](../../nldd-design/reference.md#nldd-messenger) zet de [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list) boven de [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer) en laat alleen de berichten scrollen. Het veld blijft dus in beeld, en een kort gesprek begint onderaan, bij het veld. De messenger regelt de hoogte en de ruimte aan de zijkanten: geef de lijst zelf geen hoogte en zet er geen sectie of container omheen.

**Vult het gesprek het scherm, zet de messenger dan direct in de pagina.** In een [`nldd-page`](../../nldd-design/reference.md#nldd-page) neemt hij vanzelf de ruimte onder de titelbalk, zonder kader. Zit er een eigen element tussen, zoals een `div` van je framework, zet dan `height="full"`. De pagina zelf scrollt niet, en heeft dus geen `sticky-footer` nodig. Ze houdt wel de titelbalk, de terugknop en de plek van de hoofdinhoud voor een schermlezer. Op een telefoon klapt de adresbalk van de browser niet in, want het document scrollt niet. Op een laag scherm, zoals een telefoon in landscape, scrollen de berichten en het veld als één geheel, zodat je ziet wat je typt. Is het gesprek een onderdeel van een pagina, zet hem dan in een sectie. Zie [op een pagina](#op-een-pagina).

**De gesprekken zijn de zijbalk, het gesprek is de hoofdinhoud.** Wie wisselt tussen gesprekken, wil de lijst ernaast hebben. Een [`nldd-list`](../../nldd-design/reference.md#nldd-list) met `type="navigation"` in de zijbalk, met per rij een avatar, de naam en het laatste bericht. De avatar staat met `vertical-alignment="top"` bij de naam, ook als het bericht over meer regels loopt. Op een telefoon valt de zijbalk weg, en staat er met `back-text` op de titelbalk van het gesprek een terugknop. Die vuurt `back`. Zet dan `empty` op de pagina van het gesprek, en de [`nldd-navigation-split-view`](../../nldd-design/reference.md#nldd-navigation-split-view) toont de lijst; haal het weg als iemand een gesprek kiest. Geef de focus bij terug aan de rij van het gesprek, en anders aan de pagina van het gesprek. Het overige staat in [applicatie](application.md).

**Met zijn tweeën hoeft de naam niet bij elk bericht.** De kant en de kleur van de bubbel zeggen wie het schreef, en met wie je praat, staat in de titelbalk. Zet daarom `hide-authors` op de [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list). Geef elk bericht wel gewoon zijn `author` en avatar: een schermlezer hoort de naam nog, en je rendert elk gesprek op dezelfde manier. Laat het weg in een groep, ook als daar nog maar één iemand iets schreef.

**De tekst van een bericht is een [`nldd-rich-text`](../../nldd-design/reference.md#nldd-rich-text), ook als het één regel is.** Wat iemand schrijft, kan regeleinden, een link of een lijst hebben. Een [`nldd-text`](../../nldd-design/reference.md#nldd-text) met `text` maakt daar één regel van. Geef de rich text `spacing="tight"`; de bubbel sluit er vanzelf omheen. `nldd-text` is voor een vaste regel van de app zelf, zoals "Dit bericht is verwijderd".

**Zet getypte tekst nooit als HTML in de pagina.** Anders kan iemand met een bericht een script laten draaien bij wie het leest. Maak zelf de alinea's, en laat de browser de tekst erin zetten:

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

Staat er een [`nldd-rich-text-editor`](../../nldd-design/reference.md#nldd-rich-text-editor) in de composer, of schrijft een assistent het antwoord, dan is de tekst Markdown. Zet die om met een Markdown-renderer, en haal de HTML daarna door een sanitizer.

**Wat je met een bericht kunt, zet je in `actions`.** Een [`nldd-message`](../../nldd-design/reference.md#nldd-message) kent een vaste set: reageren, beantwoorden, kopiëren, beoordelen, opnieuw proberen, voorlezen, delen, doorsturen, bewerken en verwijderen. Noem wat er kan, in welke volgorde ook. Het bericht kiest de volgorde, het icoon en de tekst, zodat elke app ze hetzelfde laat zien en een vertaling ze overal meeneemt. Naast het bericht is plek voor twee knoppen, en de rest staat in een menu, met Verwijderen in rood onderaan. Een actie van je eigen app is een [`nldd-menu-item`](../../nldd-design/reference.md#nldd-menu) in `slot="menu"`, en staat in dat menu boven Verwijderen. De knoppen verschijnen bij hover en focus, en op een touchscreen na een tik op het bericht. Ingedrukt houden doet daar wat het altijd doet: tekst selecteren.

**Kies per bericht wat er kan.** Op je eigen bericht reageer je niet, maar je bewerkt en verwijdert het wel. Kopiëren doet het bericht zelf, met opgemaakte tekst als Markdown en met zijn opmaak. Voorlezen ook, met de stem van de browser; wil je een eigen stem, annuleer dan `action`. Elke andere actie geeft `action` met de naam erin, en wat er dan gebeurt, bepaal je in je app. Hoe dat eruitziet bij beantwoorden, bewerken en verwijderen, staat bij [een team](#met-een-team). Mis je een actie die elke app nodig heeft, vraag hem dan aan in plaats van hem als knop naast het bericht te zetten.

**Wat tussen de berichten staat, is een [`nldd-message-list-marker`](../../nldd-design/reference.md#nldd-message-list-marker).** Een moment, met de datum als `datetime`: de marker schrijft zelf "Vandaag", "Gisteren" of de datum. Zet er een boven het eerste bericht van een dag. Gaat het gesprek na een pauze van een uur of langer verder, zet er dan een met de datum en de tijd, zoals een chat-app doet: "Vandaag 14:32". Een met `variant="new"` boven het eerste bericht dat de lezer nog niet zag. En een met `variant="event"` voor wat er in het gesprek gebeurde, zoals "Noor Bakker is toegevoegd". De lijst begint daarna een nieuwe reeks, dus het eerste bericht erna toont zijn afzender weer. Geef een moment en "Nieuw" een `heading-level`, één onder de titel van het gesprek: een schermlezer springt dan van moment naar moment, en meteen naar wat nieuw is. Een gebeurtenis is geen kop.

## Bestanden en foto's

**Elk bestand en elke foto is een [`nldd-attachment`](../../nldd-design/reference.md#nldd-attachment).** Met `src` toont hij een preview, en anders het icoon van het formaat met de naam en de grootte. Zet `src` bij elke afbeelding: kan de browser hem niet tonen, dan komt het vlak van een bestand ervoor in de plaats. Voeg je in het voorbeeld een bestand toe, dan zie je het hele verloop.

**Zet `attachable` op de composer.** Je kunt dan bestanden kiezen met de paperclip, ze op het gesprek slepen en ze plakken, zoals een screenshot. Alle drie geven ze `attach`, met de bestanden in `detail.files`. Controleer daar het type en de grootte van elk bestand: `accept` geldt alleen voor het kiezen. Wil je een plus met een menu, zet die dan in het slot `attachment-action`, en roep `showAttachmentPicker()` aan vanuit je menu. Hij komt op de plek van de paperclip.

**Wat iemand toevoegt, staat boven de tekst.** Zet elke bijlage met `dismissible` in `slot="attachments"` van de composer. Passen ze niet naast elkaar, dan scrollt de rij opzij, zodat het veld laag blijft. Haal een bijlage weg bij `dismiss`. Ook zonder tekst kan het bericht dan weg, en is `value` leeg. De composer bewaart de bestanden niet: stuur ze zelf mee, en haal ze na het versturen uit de composer.

**Begin met uploaden zodra iemand een bestand kiest.** Zet `loading` op de bijlage tot hij binnen is. Mislukt het, zet dan `invalid` en `retryable`, met de reden in `error-text`. Annuleer `send` met `preventDefault()` zolang er nog een bestand onderweg is, zodat het bericht niet zonder bijlage aankomt.

**In het bericht staan ze ook in `slot="attachments"`.** Je kunt ze na het versturen dus zo verplaatsen. Haal alleen `dismissible` eraf. Met `href` opent een klik het bestand. Meer bijlagen staan naast elkaar en lopen door op een volgende regel, zodat de ontvanger ze allemaal ziet; één foto kan met `size="lg"` in zijn geheel. Gebruik `nldd-attachment` niet voor een lijst met stukken bij een aanvraag: dat is een [`nldd-list`](../../nldd-design/reference.md#nldd-list).

**Geef een foto een `alt` als je weet wat erop staat.** Zonder `alt` hoort een schermlezer de bestandsnaam, en `IMG_2041.jpg` zegt niets. Laat de afzender bijvoorbeeld een omschrijving toevoegen.

## Op een pagina

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section width="800px">
      <nldd-title
        slot="header"
        size="display-3"
        text="Contact"
        heading-level="1"
      ></nldd-title>
      <nldd-text text="Heb je een vraag over je aanvraag? Stel hem in de chat, dan krijg je zo snel mogelijk antwoord."></nldd-text>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-messenger>
        <nldd-message-list accessible-label="Gesprek met Mijn Dienst">
          <nldd-message
            author="Mijn Dienst"
            datetime="2026-12-10T11:00"
          >
            <nldd-rich-text spacing="tight">
              <p>Hoi! Wat wil je weten?</p>
            </nldd-rich-text>
          </nldd-message>
        </nldd-message-list>
        <nldd-message-composer
          slot="footer"
          name="bericht"
          accessible-label="Bericht aan Mijn Dienst"
          placeholder="Bericht"
        ></nldd-message-composer>
      </nldd-messenger>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-text><p>Liever bellen of mailen? <a href="#contactgegevens">Bekijk de contactgegevens</a>.</p></nldd-text>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

**Op een pagina over meer dan het gesprek is de messenger een blok.** Dat is bijvoorbeeld een contactpagina, met een titel en uitleg erboven en andere manieren van contact eronder. In een sectie krijgt het gesprek een rand en een vaste hoogte, en blijft er op een telefoon pagina over om langs te scrollen. De pagina blijft bij het openen bovenaan staan en verspringt niet als er een bericht komt. Gebruik er geen `iframe` voor. Moet het gesprek opvallen op een witte pagina, kies dan `appearance="box-tinted"`.

**Laat de namen hier staan.** Er is geen titelbalk die zegt met wie je praat, dus laat `hide-authors` weg van de lijst.

**Geef een andere weg.** Niet iedereen kan of wil chatten. Zet onder het gesprek hoe iemand je anders bereikt.

## Met een team

```html
<nldd-shell>
  <nldd-page sticky-header>
    <nldd-top-title-bar
      slot="header"
      text="Team Uitvoering"
    ></nldd-top-title-bar>
    <nldd-messenger>
      <nldd-message-list
        variant="plain"
        accessible-label="Gesprek van team Uitvoering"
      >
        <nldd-message-list-marker
          variant="event"
          text="Noor Bakker is toegevoegd"
        ></nldd-message-list-marker>
        <nldd-message
          author="Anouk de Vries"
          datetime="2026-12-10T09:12"
          actions="react reply copy"
          reactions='[{"emoji": "🎉", "count": 2, "mine": true, "names": ["Bram Jansen"]}, {"emoji": "👍", "count": 1, "names": ["Noor Bakker"]}]'
        >
          <nldd-avatar
            slot="avatar"
            name="Anouk de Vries"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Dossier D-318 is compleet. Ik heb Aanvraag A-1042 erbij gezet.</p>
          </nldd-rich-text>
        </nldd-message>
        <nldd-message
          id="bericht-2"
          author="Bram Jansen"
          datetime="2026-12-10T09:14"
          actions="react reply copy"
          reactions='[{"emoji": "👀", "count": 1, "names": ["Anouk de Vries"]}]'
        >
          <nldd-avatar
            slot="avatar"
            name="Bram Jansen"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Mooi. Wie pakt Aanvraag A-1043 op?</p>
          </nldd-rich-text>
        </nldd-message>
        <nldd-message
          author="Jij"
          datetime="2026-12-10T09:15"
          outgoing
          actions="copy edit delete"
          reactions='[{"emoji": "👍", "count": 2, "names": ["Anouk de Vries", "Bram Jansen"]}]'
        >
          <nldd-avatar
            slot="avatar"
            name="Sanne Visser"
            decorative
          ></nldd-avatar>
          <nldd-message-quote
            slot="quote"
            text="Mooi. Wie pakt Aanvraag A-1043 op?"
            author="Bram Jansen"
            href="#bericht-2"
          ></nldd-message-quote>
          <nldd-rich-text spacing="tight">
            <p>Die doe ik morgen.</p>
          </nldd-rich-text>
        </nldd-message>
        <nldd-message
          author="Bram Jansen"
          datetime="2026-12-10T09:16"
          actions="react reply copy"
        >
          <nldd-avatar
            slot="avatar"
            name="Bram Jansen"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Fijn, dank je.</p>
          </nldd-rich-text>
        </nldd-message>
        <nldd-message
          author="Anouk de Vries"
          busy
        >
          <nldd-avatar
            slot="avatar"
            name="Anouk de Vries"
            decorative
          ></nldd-avatar>
        </nldd-message>
      </nldd-message-list>
      <nldd-message-composer
        slot="footer"
        name="bericht"
        accessible-label="Bericht aan team Uitvoering"
        placeholder="Bericht"
      ></nldd-message-composer>
    </nldd-messenger>
    <nldd-modal-dialog
      variant="alert"
      text="Verwijder je bericht?"
      supporting-text="Iedereen in het gesprek ziet dat er een bericht verwijderd is. Dit kan niet ongedaan worden gemaakt."
    >
      <nldd-button
        slot="actions"
        appearance="primary"
        text="Behoud bericht"
      ></nldd-button>
      <nldd-button
        slot="actions"
        appearance="destructive"
        text="Verwijder bericht"
      ></nldd-button>
    </nldd-modal-dialog>
  </nldd-page>
</nldd-shell>
```

**In een groep staat elk bericht onder zijn afzender.** Met `variant="plain"` op de [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list) staan alle berichten, ook wat later binnenkomt, aan dezelfde kant, zonder vlak. Wie wat zei, lees je dan van boven naar beneden, hoeveel mensen er ook meedoen. Je eigen berichten staan ertussen en krijgen dus ook een avatar; `outgoing` blijft erop staan. Praat je met één persoon, neem dan bubbels. Kies per gesprek, op de lijst, en wissel niet per bericht. Een gesprek met een assistent is de uitzondering, zie verderop.

**Waar je op antwoordt, staat boven het veld.** Zet een [`nldd-message-quote`](../../nldd-design/reference.md#nldd-message-quote) met de naam en de tekst van het bericht in `slot="top"` van de composer, met `dismissible`: het kruisje in de quote stopt het antwoord. Zo zie je bij het typen waar het over gaat, en verdwijnt het niet uit beeld als je verder scrolt. Stuur je het antwoord, dan zet je hetzelfde citaat in `slot="quote"` van je bericht: wat je zag terwijl je schreef, staat dan boven je antwoord.

**Een antwoord linkt naar het bericht waar het op reageert.** Geef elk bericht een `id` en de [`nldd-message-quote`](../../nldd-design/reference.md#nldd-message-quote) in het antwoord `href="#"` met dat id. Een klik op de quote gaat naar dat bericht en wijst het even aan, en de focus gaat erheen, zodat Tab verdergaat naar de acties ervan. Staat het bericht er nog niet, dan vraagt de lijst met `load-more` om oudere berichten, met het id in `detail.id`, tot het er is. De quote boven het veld heeft geen link nodig.

**Bewerken gebeurt in het bericht zelf.** Zet `editing` op het bericht bij `edit`: het wordt een veld met zijn tekst, op zijn eigen plek, met "Bewaar" en "Annuleer" eronder. Zo zie je wat je aanpast tussen wat eromheen gezegd is, en blijft wat je in de composer aan het schrijven was, daar staan. Schrijf je in de composer met een [`nldd-rich-text-editor`](../../nldd-design/reference.md#nldd-rich-text-editor), zet dan dezelfde editor in `slot="editor"` van je eigen berichten, met dezelfde knoppenbalk: het bericht zet de tekst erin en bewerkt hem daar, zodat je bewerkt zoals je schreef. Bij `edit-save` zet je de nieuwe tekst in het bericht en `edited` erop. Het bericht zet dan "Bewerkt" voor de tijd, zodat wie het al las, weet dat het veranderd is.

**Vraag of je een bericht echt wilt verwijderen.** Wie het al las, mist het daarna, en het kan niet terug. Volg [onomkeerbare actie](irreversible-action.md): een [`nldd-modal-dialog`](../../nldd-design/reference.md#nldd-modal-dialog) met `variant="alert"`, met eerst de knop die het bericht houdt. Zet dan `deleted` op het bericht en haal zijn tekst, quote en bijlagen eruit; de avatar blijft. Het bericht zegt zelf "Dit bericht is verwijderd", met de naam en de tijd, en laat verder niets zien: geen acties, reacties of "Bewerkt". De tekst haal je weg omdat wat in het bericht staat, in de pagina blijft, ook als het niet te zien is. Zo klopt een antwoord dat ernaar verwijst nog, en ziet iedereen dat er iets was. Geef de focus daarna aan dat bericht, want de knop die het menu opende, is weg.

**Een bericht dat niet aankwam, blijft staan.** Zet het bericht meteen in de lijst als iemand verstuurt. Weigert de server het, of komt er geen bevestiging, zet dan `invalid` op het bericht, met de reden in `error-text` als je die weet. Onder het bericht staat dan "Niet verstuurd", met "Probeer opnieuw", "Bewerken" en "Verwijder". Die vuren `action` met `retry`, `delete` en `edit`: verstuur het opnieuw, zet het onderaan en haal `invalid` weg zodra het aankomt, haal het bericht weg zonder te vragen of het zeker is, want niemand heeft het gelezen, of zet `editing` op het bericht om de tekst aan te passen. Na bewaren verstuur je het, en staat het onderaan, zonder "Bewerkt", want niemand zag de eerste versie. Onderaan, omdat de ander het pas ziet als het aankomt, na wat er intussen gezegd is: zo staan de berichten bij iedereen in dezelfde volgorde. Valt de verbinding weg, dan is het `reconnecting` op de messenger en komt er geen bericht in de lijst. "Probeer opnieuw" staat er dan niet, want de regel boven het veld zegt al waarom het nu niet kan, en komt terug met de verbinding. Probeer het niet zelf opnieuw als de verbinding terug is: de gebruiker doet dat.

**Zeg in het veld wat de app al weet.** Heeft een bericht een grens, zet dan `maxlength` op de [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer): de telling verschijnt vlak voor de grens, en voorbij de grens verstuurt hij niets. Wat de app zelf controleert, zoals een burgerservicenummer in de tekst, zet je met `invalid` en `error-text` op het veld, en haal je weg zodra de tekst verandert. Zo hoeft een bericht niet eerst in de lijst te staan om dan als "Niet verstuurd" terug te komen.

## Reacties

**Een reactie geef je met `react` in `actions`.** De knop opent zes emoji, elk een aan/uit-knop. Wat je zelf al gaf, staat aan, en nog een klik haalt het weg. Het bericht houdt dat bij in `reactions` en geeft `action` met de emoji in `reaction`. Wil je geen reacties, laat `react` dan weg.

**Laat reacties weg waar een duim een toezegging kan lijken.** Een duim van een behandelaar onder de vraag of een aanvraag door kan, leest een inwoner als een ja. Tussen collega's speelt dat minder.

**Alle reacties samen zijn één knop onder het bericht.** Zet ze in `reactions`, een lijst met per emoji hoeveel mensen hem gaven, of de gebruiker erbij is en wie de anderen zijn: `{ emoji, count, mine, names }`. Het bericht toont elke emoji één keer, en vanaf twee reacties het aantal. Onder een bubbel valt de knop over de rand, zodat de twee bij elkaar horen. Haalt iemand de laatste weg, dan gaat de focus naar de knop om te reageren.

**Een klik op die knop laat zien wie wat gaf.** Het is geen aan/uit-knop: wie wil weten van wie een duim komt, zou dan per ongeluk zelf reageren. Het bericht opent een popover met per emoji het aantal en de namen, en met `react` de zes emoji erboven, zodat je daar ook meedoet. Ben jij de enige die reageerde, dan blijft de lijst weg: de knoppen die aan staan, zeggen het al. Op een telefoon is de popover met de lijst een bottom sheet, want een lijst die kan scrollen heeft die ruimte nodig. De zes emoji alleen blijven bij hun knop, zodat je ziet bij welk bericht je reageert.

**Geef in `names` de anderen, niet de gebruiker.** Staat `mine` aan, dan zet het bericht "Jij" vooraan, en het houdt dat bij als de gebruiker meedoet of zijn reactie terugneemt. Zonder `names` toont de lijst alleen de aantallen. Kun je niet iedereen noemen, laat `names` dan weg: een lijst met minder namen dan het aantal klopt niet.

**Wil je meer laten zien, zoals avatars, maak dan een eigen popover.** Zet zijn id in `reaction-popover` van elk bericht: beide knoppen openen dan die. Vul hem bij `action` met `react` en bij `reactions-click`, en zet `reactions` op het bericht als iemand er een emoji kiest.

**Houd de volgorde waarin de reacties gegeven zijn.** Een nieuwe komt achteraan, in de knop en in de lijst. Sorteer je op aantal, dan ziet dezelfde knop er na elke reactie anders uit.

## Met een assistent

```html
<nldd-shell>
  <nldd-page sticky-header>
    <nldd-top-title-bar
      slot="header"
      text="Assistent"
    ></nldd-top-title-bar>
    <nldd-messenger>
      <nldd-message-list accessible-label="Gesprek met de assistent">
        <nldd-message
          author="Jij"
          datetime="2026-12-10T10:02"
          outgoing
        >
          <nldd-rich-text spacing="tight">
            <p>Welke stukken mist Aanvraag A-1042 nog?</p>
          </nldd-rich-text>
        </nldd-message>
        <nldd-message
          variant="plain"
          author="Assistent"
          datetime="2026-12-10T10:02"
          ai
          actions="copy rate retry"
          show-actions
        >
          <nldd-avatar
            slot="avatar"
            icon="ai"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Voor Aanvraag A-1042 ontbreken nog twee stukken:</p>
            <ul>
              <li>de offerte van de dakisolatie;</li>
              <li>een foto van het dak voor de werkzaamheden.</li>
            </ul>
          </nldd-rich-text>
          <nldd-text
            slot="footer"
            color="secondary"
          >
            <p>Bron: <nldd-link href="#dossier-d-318">Dossier D-318</nldd-link></p>
          </nldd-text>
        </nldd-message>
      </nldd-message-list>
      <nldd-message-composer
        slot="footer"
        name="vraag"
        accessible-label="Vraag aan de assistent"
        placeholder="Stel een vraag"
      >
        <nldd-container
          slot="top"
          layout="wrap"
          gap="4"
        >
          <nldd-button
            appearance="secondary"
            size="sm"
            text="Hoe lever ik de foto aan?"
          ></nldd-button>
          <nldd-button
            appearance="secondary"
            size="sm"
            text="Wanneer hoor ik meer?"
          ></nldd-button>
        </nldd-container>
      </nldd-message-composer>
    </nldd-messenger>
  </nldd-page>
</nldd-shell>
```

Een gesprek met een assistent heeft geen lijst met gesprekken nodig: één pagina, met de messenger.

**De vraag is een bubbel, het antwoord niet.** De vraag staat als `outgoing` bubbel aan de eindkant. Het antwoord krijgt zelf `variant="plain"`, en dat wint van de lijst: zonder vlak, over de volle breedte, want een antwoord is vaak langer dan een bericht en heeft opmaak, zoals een lijst of een codeblok.

**Zeg bij elk antwoord dat het van een AI komt.** Zet `ai` op elk bericht van de assistent. Geef de assistent een avatar met een icoon en geen naam of foto van een mens. Zie [de ontwerprichtlijnen](../../nldd-design/design-guidelines.md#feedback-en-state).

**Een antwoord dat binnenkomt, is `busy`.** Zet `busy` op het bericht zolang de tekst binnenkomt, en op de composer: de verstuurknop wordt dan een stopknop, die `stop` vuurt. Zolang `busy` aan staat, staan er drie puntjes onder de tekst, zodat een pauze niet als het einde leest. Haal het weg als het antwoord klaar is. Een schermlezer hoort het antwoord dan één keer, in zijn geheel, en niet elk woord. Render bij elk nieuw stuk het hele antwoord opnieuw vanuit de markdown en voeg geen HTML toe aan wat er al stond: een codeblok of lijst die nog niet af is, staat dan elke keer goed.

**Wie typt, staat waar zijn bericht komt.** Zet een [`nldd-message`](../../nldd-design/reference.md#nldd-message) met `busy`, de `author` en de avatar, zonder tekst, onderaan de lijst zodra iemand typt. Stopt hij, zet dan `hidden` op het bericht in plaats van het weg te halen: het blijft nog drie seconden staan en klapt dan dicht, zodat het gesprek niet springt bij elke pauze om na te denken. Begint hij weer, haal `hidden` dan weg. Komt het bericht, zet de tekst dan in datzelfde bericht en haal `busy` weg: de puntjes worden het bericht. Zet eigen berichten erboven, want het bericht van wie typt komt daarna. Geef de typ-events ongefilterd door: wacht de server zelf ook, dan tellen de twee wachttijden op. Typen er meer dan twee, zet dan één bericht neer zonder avatar, met als `author` hoeveel mensen er typen.

**Bronnen en knoppen staan onder het antwoord.** Waar het antwoord vandaan komt, staat in `slot="footer"`, met een link. Zet `show-actions` op het antwoord: de acties staan dan in een rij eronder en zijn altijd in beeld, want ze horen bij elk antwoord. Kopiëren, een oordeel met `rate` en opnieuw proberen met `retry` zijn genoeg. Zet ze erop als het antwoord klaar is. Het oordeel is een paar duimen die elkaar uitsluiten, en een tweede klik haalt het weer weg. Het bericht houdt het bij in `rating`.

**Suggesties staan boven het veld en versturen meteen.** Zet ze als [`nldd-button`](../../nldd-design/reference.md#nldd-button) met `size="sm"` in een [`nldd-container`](../../nldd-design/reference.md#nldd-container) met `layout="wrap"`, in `slot="top"` van de composer. Zo blijven ze links staan en gaan ze door op de volgende regel, hoeveel het er ook zijn. Een [`nldd-button-group`](../../nldd-design/reference.md#nldd-button-group) is voor hooguit drie knoppen, en stapelt ze over de volle breedte als ze niet passen. Een klik verstuurt de vraag, want wie een suggestie kiest, wil die vraag stellen. Haal de suggesties weg zodra het gesprek begonnen is.

## Verbinding

**Zeg het als de verbinding wegvalt, en houd vast wat iemand verstuurt.** Zet `reconnecting` op de [`nldd-messenger`](../../nldd-design/reference.md#nldd-messenger) zodra de verbinding wegvalt, en haal het weg als hij terug is. Boven het veld staat dan dat het gesprek opnieuw verbindt. Verstuurt iemand intussen iets, dan blijft de tekst in het veld staan en hoort een schermlezer die regel nog een keer. Je app krijgt dan geen `send`, dus er gaat niets verloren en er komt niets dubbel aan. Is de verbinding terug, dan verstuurt de gebruiker het opnieuw.

**Een gesprek dat elders verdergaat of afgelopen is, is `closed`.** Het veld maakt plaats voor de reden in `closed-text`, zoals "Je bent in een ander tabblad verdergegaan." Kan het gesprek hier weer verder, zet dan een knop in `slot="closed"`, en haal `closed` weg als dat gelukt is. Stond de focus in het veld, dan gaat hij naar die knop, en daarna weer terug naar het veld. Wat in het veld stond, blijft bewaard.

```html
<nldd-messenger
  closed
  closed-text="Je bent in een ander tabblad verdergegaan."
>
  <nldd-message-list accessible-label="Gesprek met Mijn Dienst"></nldd-message-list>
  <nldd-message-composer
    slot="footer"
    name="bericht"
    accessible-label="Bericht aan Mijn Dienst"
    placeholder="Bericht"
  ></nldd-message-composer>
  <nldd-button
    slot="closed"
    size="sm"
    text="Hier verdergaan"
  ></nldd-button>
</nldd-messenger>
```

## Toegankelijkheid

Wat je gratis krijgt: het gesprek is een log met een naam, een nieuw bericht van een ander wordt één keer voorgelezen als het compleet is, de afzender van een vervolgbericht blijft hoorbaar, elke knop naast een bericht zegt bij welk bericht hij hoort, de knop met reacties noemt het aantal en de emoji, de knop naar het nieuwste bericht verschijnt zodra je terugscrolt, en wie verstuurt zonder verbinding, hoort opnieuw waarom het niet lukt.

Wat jij nog moet doen: een `accessible-label` op de lijst en op de composer die zegt met wie het gesprek is, en `landmarks="page"` op de pagina van het gesprek.

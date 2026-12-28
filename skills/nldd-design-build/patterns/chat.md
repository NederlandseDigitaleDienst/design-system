<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/chat/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: chat

Een chat is een gesprek dat heen en weer gaat: tussen een inwoner en een behandelaar, tussen collega's of met een assistent. Is een reactie onder een aanvraag of een dossier genoeg, gebruik dan [bericht sturen](send-a-message.md).

| Met wie | Vorm |
|---|---|
| Eén persoon of organisatie | Bubbels, met de gesprekken in de zijbalk |
| Een bezoeker van een contactpagina | [Een blok op de pagina](#op-een-pagina) |
| Een groep | [Berichten onder elkaar, zonder bubbel](#met-een-team) |
| Een assistent | [De vraag in een bubbel, het antwoord zonder](#met-een-assistent) |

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
                 ├─ nldd-message-list    het gesprek, met hide-authors in een persoonlijk gesprek, no-avatars als een avatar niets toevoegt
                 │    ├─ nldd-message-list-marker  datetime met een dag of tijd, "Nieuw", of wat er gebeurde
                 │    └─ nldd-message    een bericht, met actions
                 │         └─ nldd-attachment slot="attachments", een per bestand of foto
                 └─ nldd-message-composer     slot="footer"
                      └─ nldd-attachment     slot="attachments", dismissible, een per gekozen bestand, describable op een foto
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
            datetime="2026-12-10"
            heading-level="2"
          ></nldd-message-list-marker>
          <nldd-message
            author="Anouk de Vries"
            datetime="2026-12-10T14:32"
            actions="copy"
          >
            <nldd-rich-text spacing="tight">
              <p>Hoi, ik heb een vraag over Aanvraag A-1042. Welke stukken heb je nog van mij nodig?</p>
            </nldd-rich-text>
          </nldd-message>
          <nldd-message
            author="Jij"
            datetime="2026-12-10T14:33"
            outgoing
            actions="copy"
          >
            <nldd-rich-text spacing="tight">
              <p>De offerte van de dakisolatie en een foto van het dak.</p>
            </nldd-rich-text>
          </nldd-message>
          <nldd-message
            author="Anouk de Vries"
            datetime="2026-12-10T14:35"
            actions="copy"
          >
            <nldd-attachment
              slot="attachments"
              text="Offerte dakisolatie.pdf"
              supporting-text="240 kB"
              href="#offerte-dakisolatie"
            ></nldd-attachment>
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
            actions="copy"
          >
            <nldd-attachment
              slot="attachments"
              text="Foto van het dak.jpg"
              src=""
              alt="Een schuin dak met rode pannen en een dakraam"
              href="#foto-van-het-dak"
            ></nldd-attachment>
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

**Laat het gesprek het scherm vullen als het de hoofdtaak is.** Zet de [`nldd-messenger`](../../nldd-design/reference.md#nldd-messenger) dan direct in de pagina. Alleen de berichten scrollen, en het veld blijft in beeld. De gesprekken staan ernaast in de zijbalk, zodat je snel wisselt. Op een telefoon zie je één van de twee. Hoe je teruggaat, staat bij [applicatie](application.md).

**Toon alleen namen en avatars die iets toevoegen.** Praat je met één vaste persoon, dan staat de naam al in de titelbalk. Verberg hem bij de berichten met `hide-authors`, en de avatars met `no-avatars`. Antwoorden er verschillende medewerkers, laat dan staan wie het is. Dat mag ook een functie zijn, zoals "Medewerker", als je organisatie geen namen deelt.

**Markeer de momenten in het gesprek.** Zet een [`nldd-message-list-marker`](../../nldd-design/reference.md#nldd-message-list-marker) op deze plekken:

- de dag, boven het eerste bericht van die dag
- de dag en de tijd, waar het gesprek na een uur of langer verdergaat
- "Nieuw", boven het eerste bericht dat de lezer nog niet zag
- een gebeurtenis, zoals "Noor Bakker is toegevoegd"

**Kies per bericht wat je ermee kunt.** Zet in `actions` de belangrijkste actie vooraan, want die blijft als knop in beeld. De rest komt in een menu. Zo ziet een actie er in elke app hetzelfde uit.

**Denk na voor je reacties met een emoji toestaat.** Een duim van een behandelaar onder de vraag of een aanvraag door kan, leest een inwoner als een ja. Tussen collega's speelt dat minder. Sta je ze toe, doe dat dan ook op je eigen berichten, zoals in andere chat-apps.

## Berichten wijzigen en opnieuw versturen

**Bewerk een bericht op zijn eigen plek.** Je ziet dan wat eromheen gezegd is, en wat je in het veld aan het schrijven was, blijft staan. Zet daarna `edited` op het bericht, zodat wie het al las weet dat het veranderd is.

**Vraag een bevestiging voor je een bericht verwijdert.** Wie het al las, mist het daarna, en het kan niet terug. Zie [onomkeerbare actie](irreversible-action.md). Laat "Dit bericht is verwijderd" staan, met `deleted`, zodat een antwoord erop nog klopt.

**Laat een bericht staan dat niet aankwam.** Zet er `unsent` op. De gebruiker kan het dan opnieuw versturen, bewerken of verwijderen. Opnieuw versturen zet het onderaan, zodat iedereen dezelfde volgorde ziet. Bij verwijderen is hier geen bevestiging nodig, want niemand heeft het gelezen.

**Zeg vooraf wat niet kan.** Geef het veld dezelfde `maxlength` als je backend. Dan ziet iemand tijdens het typen dat een bericht te lang is, en niet pas na het versturen.

## Bestanden en foto's

**Begin met uploaden zodra iemand een bestand kiest.** Meestal is het dan klaar voor iemand op versturen drukt. Elk bestand is een [`nldd-attachment`](../../nldd-design/reference.md#nldd-attachment), eerst boven het veld en daarna in het bericht.

**Laat de afzender beschrijven wat er op een foto staat.** Zet `describable` op de foto en stuur de beschrijving mee als `alt`. Alleen de afzender weet waarom de foto erbij zit.

**Gebruik een lijst voor stukken bij een aanvraag.** Dat zijn geen bijlagen bij een bericht, maar een [`nldd-list`](../../nldd-design/reference.md#nldd-list).

## Op een pagina

Is het gesprek één onderdeel van een pagina, zoals op een contactpagina, dan is het een blok met een rand en een vaste hoogte:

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
      <nldd-text text="Heb je een vraag? Stel hem in de chat, dan krijg je zo snel mogelijk antwoord."></nldd-text>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-messenger>
        <nldd-message-list
          accessible-label="Gesprek met Mijn Dienst"
          no-avatars
        >
          <nldd-message
            author="Medewerker"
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

**Laat de namen hier staan.** Er is geen titelbalk die zegt met wie je praat.

**Geef een andere manier van contact.** Niet iedereen kan of wil chatten. Zet onder het gesprek hoe iemand je anders bereikt.

## Met een team

In een groep staan alle berichten aan dezelfde kant, met de naam erboven:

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
          variant="system"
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
            <p>Mooi. Wie pakt Aanvraag A-1042 op?</p>
          </nldd-rich-text>
        </nldd-message>
        <nldd-message
          author="Sanne Visser"
          datetime="2026-12-10T09:15"
          outgoing
          actions="react copy edit delete"
          reactions='[{"emoji": "👍", "count": 2, "names": ["Anouk de Vries", "Bram Jansen"]}]'
        >
          <nldd-avatar
            slot="avatar"
            name="Sanne Visser"
            decorative
          ></nldd-avatar>
          <nldd-message-quote
            slot="quote"
            text="Mooi. Wie pakt Aanvraag A-1042 op?"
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

**Gebruik `variant="plain"` in een groep.** Je leest dan van boven naar beneden wie wat zei, ook met veel mensen. Kies per gesprek en wissel niet per bericht.

**Toon boven het veld waar je op antwoordt.** Zo zie je tijdens het typen waar het over gaat. Na het versturen staat hetzelfde [`nldd-message-quote`](../../nldd-design/reference.md#nldd-message-quote) boven je antwoord, met een link naar het bericht.

**Laat zien wie er typt.** Een bericht met `busy` en een naam staat op de plek waar het bericht komt.

## Met een assistent

Een gesprek met een assistent heeft geen lijst met gesprekken nodig:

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

**Geef het antwoord de volle breedte.** De vraag staat in een bubbel, het antwoord niet. Het is vaak lang en heeft opmaak, zoals een lijst of een codeblok.

**Zeg bij elk antwoord dat het van een AI komt.** Zet `ai` op het bericht en geef de assistent een avatar met een icoon. Zie [de ontwerprichtlijnen](../../nldd-design/design-guidelines.md#feedback-en-state).

**Laat zien wat de assistent doet.** Zet in `busy-text` bijvoorbeeld "Leest je vraag…" en daarna de bron die hij raadpleegt. Bij een lange wachttijd zeggen 3 puntjes te weinig. De gebruiker kan het antwoord stoppen en ondertussen verder schrijven.

**Zet de bronnen onder het antwoord, met een link.** Houd de knoppen eronder in beeld met `show-actions`. Kopiëren, een oordeel en opnieuw proberen zijn genoeg.

**Verstuur een suggestie meteen.** Wie erop klikt, wil die vraag stellen. Moet de vraag nog aangevuld worden, zoals "Mijn aanvraag A-1042 gaat over…", zet hem dan in het veld. Haal de suggesties weg zodra het gesprek begonnen is.

**Houd persoonsgegevens tegen.** Een assistent heeft geen burgerservicenummer of inkomen nodig om een vraag te beantwoorden. Zet `invalid` op de composer en zeg wat eruit moet, zoals "Haal het burgerservicenummer uit je bericht". Praat iemand na het inloggen met een medewerker, dan kan zo'n gegeven juist nodig zijn.

**Laat een medewerker het gesprek overnemen op dezelfde plek.** Niemand hoeft dan opnieuw te vertellen wat er al staat. Zet een marker neer als "Een medewerker neemt het over", laat daarna `ai` weg en zeg in de titelbalk met wie je nu praat.

## Verbinding

**Zeg het als de verbinding wegvalt.** Zet `reconnecting` op de messenger. Wat iemand intussen schrijft, blijft in het veld staan. Verstuur het niet automatisch als de verbinding terug is: de gebruiker beslist of het bericht dan nog klopt. Geef in `reconnecting-failed-text` een andere weg, zoals een telefoonnummer.

**Sluit een gesprek dat voorbij is of ergens anders verdergaat.** Zet er `closed` op, met de reden: "Je bent in een ander tabblad verdergegaan." Kan het gesprek hier weer verder, geef er dan een knop bij.

## Gedrag dat je zelf schrijft

**Laad oudere berichten pas als de lezer erom vraagt.** Een hele geschiedenis tegelijk maakt een telefoon traag. Begin met de laatste 50, en luister naar `load-more` op de [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list).

**Zet getypte tekst niet als HTML in de pagina.** Anders kan iemand met een bericht een script laten draaien bij wie het leest. Maak zelf de alinea's en laat de browser de tekst erin zetten:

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

**Haal Markdown na het omzetten door een sanitizer.** Dat geldt voor tekst uit een [`nldd-rich-text-editor`](../../nldd-design/reference.md#nldd-rich-text-editor) en voor het antwoord van een assistent. Kent je renderer `==markering==` niet, zet dan `no-text-highlight` op de editor. Anders staan er isgelijktekens in het bericht.

**Zet een antwoord bij elk nieuw stuk opnieuw om.** Een lijst of codeblok dat nog niet af is, staat dan steeds goed. Zet tot het klaar is `busy` op het bericht en `waiting` op de [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer). Stopt de gebruiker voordat er tekst is, haal het lege bericht dan weg.

**Verwijder ook de inhoud van een verwijderd bericht.** `deleted` verbergt de tekst alleen. Wat in het bericht staat, blijft in de pagina.

## Toegankelijkheid

Zorg zelf voor:

- een `accessible-label` op de lijst en op de composer, dat zegt met wie het gesprek is
- `landmarks="page"` op de pagina van het gesprek
- een `heading-level` op een moment en op "Nieuw", zodat iemand met een schermlezer erheen kan springen
- `author` op elk bericht, ook als de naam niet in beeld staat
- de `alt` van de afzender op de foto in het bericht
- focus op de rij van het gesprek na de terugknop, en op het verwijderde bericht na het verwijderen, met `focus()`

## Regels

`nldd lint` controleert dit:

- `message-list-no-other-children`: nldd-message-list reads its messages and markers as its own children: one inside another element is not grouped, announced or reached with the arrow keys.

Hints: zo is het bedoeld. Die laten niets falen.

- `attachment-needs-alt`: Give an image in a message the `alt` its sender wrote: without it a screen reader hears only the file name. Let them write it with `describable` on the attachment in the composer, and send it along.

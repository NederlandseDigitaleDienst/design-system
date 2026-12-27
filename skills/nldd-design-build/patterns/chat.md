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

**Elk gesprek staat in een messenger, waar het ook staat.** Een [`nldd-messenger`](../../nldd-design/reference.md#nldd-messenger) zet de [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list) boven de [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer) en laat alleen de berichten scrollen. Het veld blijft in beeld, en een kort gesprek begint onderaan, bij het veld. Geef de lijst geen eigen hoogte en zet er geen sectie omheen: dat regelt de messenger. Een sectie om de messenger zelf mag wel, zie [op een pagina](#op-een-pagina).

**Vult het gesprek het scherm, zet de messenger dan direct in de pagina.** In een [`nldd-page`](../../nldd-design/reference.md#nldd-page) neemt hij de ruimte onder de titelbalk. De pagina scrollt dan zelf niet, maar houdt de titelbalk, de terugknop en de plek van de hoofdinhoud voor een schermlezer. Is het gesprek een onderdeel van een pagina, zie dan [op een pagina](#op-een-pagina).

**Laad de laatste berichten, en de rest als de lezer erom vraagt.** Een hele geschiedenis tegelijk houdt een telefoon seconden bezig. Hoe de lijst om oudere berichten vraagt en de lezer op zijn plek houdt, staat bij [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list).

**De gesprekken zijn de zijbalk, het gesprek is de hoofdinhoud.** Wie wisselt tussen gesprekken, wil de lijst ernaast hebben: een [`nldd-list`](../../nldd-design/reference.md#nldd-list) met `type="navigation"`, met per rij een avatar, de naam en het laatste bericht. Op een telefoon past er één van de twee, en brengt de terugknop van het gesprek je naar de lijst. Er is dan geen gesprek open. Zet bij `back` dus `empty` op de pagina van het gesprek, haal `current` van de rij en geef die rij de focus. Het overige staat in [applicatie](application.md).

**In een persoonlijk gesprek hoeft de naam niet bij elk bericht.** Praat je met één vaste persoon, dan zeggen de kant en de kleur van de bubbel wie het schreef, en zegt de titelbalk met wie je praat. Zet daarom `hide-authors` op de [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list), en geef elk bericht toch zijn `author`, want een schermlezer hoort de naam nog. Praat je met een organisatie, waar verschillende medewerkers antwoorden, laat dan staan wie er antwoordt. Een naam mag als je organisatie dat toestaat; anders zet je een functie in `author`, zoals "Medewerker". `author-role` is er voor een gesprek met verschillende rollen, waar de tag ze uit elkaar houdt. Zegt hij altijd hetzelfde, laat hem dan weg.

**Laat de avatars weg als ze niets toevoegen.** Een avatar helpt in een gesprek met meer mensen: bij het scannen zie je waar een ander begint. Praat je met één persoon of één organisatie, dan herhaalt hij alleen de naam die er al staat. Zet dan `no-avatars` op de lijst.

**Zet getypte tekst nooit als HTML in de pagina.** Anders kan iemand met een bericht een script laten draaien bij wie het leest. De tekst van een bericht is een [`nldd-rich-text`](../../nldd-design/reference.md#nldd-rich-text), ook als het één regel is. Maak zelf de alinea's, en laat de browser de tekst erin zetten:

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

Is de tekst Markdown, uit een [`nldd-rich-text-editor`](../../nldd-design/reference.md#nldd-rich-text-editor) of van een assistent, zet die dan om met een Markdown-renderer en haal de HTML daarna door een sanitizer. De editor markeert tekst met `==tekst==`, en dat kent standaard-Markdown niet: leert je renderer het niet lezen, zet dan `no-text-highlight` op de editor. Anders ziet iemand een markering in het veld en isgelijktekens in het bericht.

**Kies per bericht wat er kan.** Noem in `actions` wat er met een [`nldd-message`](../../nldd-design/reference.md#nldd-message) kan, de belangrijkste eerst: wat vooraan staat, blijft als knop in beeld, en de rest gaat in een menu. Reageren met een emoji blijft altijd in beeld. Het bericht kiest het icoon en de tekst, zodat een actie er in elke app hetzelfde uitziet. Een actie van je eigen app gaat in het menu van het bericht. Mis je een actie die elke app nodig heeft, vraag hem dan aan in plaats van een eigen knop naast het bericht te zetten.

**Markeer de momenten in het gesprek.** Zet een [`nldd-message-list-marker`](../../nldd-design/reference.md#nldd-message-list-marker) met de dag in `datetime` boven het eerste bericht van een dag, en met de dag en de tijd waar het gesprek na een uur of langer verdergaat. "Nieuw" staat boven het eerste bericht dat de lezer nog niet zag. Zijn er meer nieuwe berichten dan er passen, dan opent de lijst daar. Een gebeurtenis als "Noor Bakker is toegevoegd" staat waar hij gebeurde.

## Bestanden en foto's

**Elk bestand en elke foto is een [`nldd-attachment`](../../nldd-design/reference.md#nldd-attachment).** Met `attachable` op de composer kies, sleep of plak je ze. Wat iemand toevoegt, staat boven de tekst, en na het versturen in het bericht.

**Begin met uploaden zodra iemand een bestand kiest.** Meestal is het dan binnen voor iemand op versturen drukt. Wat je dan nog moet tegenhouden en controleren, staat bij [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer).

**Laat de afzender zeggen wat er op een foto staat.** Zet `describable` op elke foto die iemand toevoegt, stuur de `alt` mee en zet hem in het bericht weer op de bijlage. Wat de ALT-knop daarmee doet, staat bij [`nldd-attachment`](../../nldd-design/reference.md#nldd-attachment).

**Stukken bij een aanvraag zijn geen bijlagen.** Een lijst met stukken is een [`nldd-list`](../../nldd-design/reference.md#nldd-list).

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

**Op een pagina over meer dan het gesprek is de messenger een blok.** Dat is bijvoorbeeld een contactpagina, met uitleg erboven en andere manieren van contact eronder. In een sectie krijgt het gesprek een rand en een vaste hoogte, en blijft er op een telefoon pagina over om langs te scrollen. Gebruik er geen `iframe` voor.

**Laat de namen hier staan.** Er is geen titelbalk die zegt met wie je praat, dus laat `hide-authors` weg.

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

**In een groep staat elk bericht onder zijn afzender.** Met `variant="plain"` op de lijst staan alle berichten aan dezelfde kant, zonder vlak. Wie wat zei, lees je dan van boven naar beneden, hoeveel mensen er ook meedoen. Praat je met één persoon, neem dan bubbels. Kies per gesprek en wissel niet per bericht.

**Waar je op antwoordt, staat boven het veld.** Zet een [`nldd-message-quote`](../../nldd-design/reference.md#nldd-message-quote) in `slot="top"` van de composer. Zo zie je bij het typen waar het over gaat, ook als je verder scrolt. Na het versturen staat hetzelfde citaat boven je antwoord, met een link naar het bericht waar het op reageert.

**Bewerk een bericht op zijn eigen plek.** Met `editing` wordt het bericht een veld, tussen wat eromheen gezegd is, en blijft wat je in de composer aan het schrijven was daar staan. Schrijf je met opmaak, bewerk dan met dezelfde editor. Heeft je composer een `send-key`, geef je berichten dan dezelfde, zodat Enter op beide plekken hetzelfde doet. Zet daarna `edited` op het bericht, zodat wie het al las, weet dat het veranderd is.

**Vraag of je een bericht echt wilt verwijderen.** Wie het al las, mist het daarna, en het kan niet terug. Volg [onomkeerbare actie](irreversible-action.md). Het bericht blijft daarna staan als "Dit bericht is verwijderd", met `deleted`: zo klopt een antwoord dat ernaar verwijst nog. Haal wel de tekst eruit, want wat in het bericht staat, blijft in de pagina.

**Een bericht dat niet aankwam, blijft staan.** Zet het meteen in de lijst als iemand verstuurt, en zet `unsent` erop als het niet aankomt. Opnieuw versturen zet het onderaan, want de ander ziet het pas als het aankomt: zo staan de berichten bij iedereen in dezelfde volgorde. Bewerken bewaart de nieuwe tekst en verstuurt hem meteen, maar zonder verbinding blijft het bericht staan tot "Probeer opnieuw" terugkomt. Verwijderen vraagt hier niets, want niemand heeft het gelezen.

**Zeg in het veld wat de app al weet.** Met `maxlength` verstuurt de composer niets voorbij de grens: zet hem op de grens van je backend. Met `invalid` houd je zelf een bericht tegen dat hier niet kan. Zo komt een bericht niet eerst in de lijst om daarna als "Niet verstuurd" terug te komen.

**Wie typt, staat waar zijn bericht komt.** Zet onderaan de lijst een [`nldd-message`](../../nldd-design/reference.md#nldd-message) met `busy` en de naam van wie typt, zonder tekst. Hoe het daarna het bericht wordt, of weggaat als iemand stopt, staat daar.

## Reacties

**Laat reacties weg waar een duim een toezegging kan lijken.** Een duim van een behandelaar onder de vraag of een aanvraag door kan, leest een inwoner als een ja. Tussen collega's speelt dat minder. Wil je reacties, zet dan `react` in `actions`.

**Op je eigen bericht reageer je ook.** Zo werkt het in andere chat-apps, dus zet `react` ook in de `actions` van je eigen berichten.

**Zeg wie er reageerde.** Geef in `reactions` de namen mee die je app kent. Zie [`nldd-message`](../../nldd-design/reference.md#nldd-message).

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

**De vraag is een bubbel, het antwoord niet.** Het antwoord krijgt `variant="plain"`: zonder vlak, over de volle breedte. Een antwoord is vaak lang en heeft opmaak, zoals een lijst of een codeblok.

**Zeg bij elk antwoord dat het van een AI komt.** Zet `ai` op elk bericht van de assistent, en geef de assistent een avatar met een icoon. Waarom, staat in [de ontwerprichtlijnen](../../nldd-design/design-guidelines.md#feedback-en-state).

**Een assistent hoeft geen persoonsgegevens.** Een burgerservicenummer of een inkomen heeft hij niet nodig om een vraag te beantwoorden. Houd zo'n bericht tegen met `invalid` op de composer, met in `error-text` wat eruit moet, zoals "Haal het burgerservicenummer uit je bericht". Met een medewerker, achter een inlog, is zo'n gegeven juist vaak de reden van het bericht.

**Een antwoord dat binnenkomt, is `busy`.** Zet het op het bericht, en `waiting` op de [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer), tot het antwoord klaar is of tot de composer `stop` vuurt. Stopt de gebruiker voordat er tekst staat, haal het bericht dan weg: een leeg antwoord met knoppen eronder is geen antwoord. Wat de gebruiker intussen schrijft, kan hij versturen: het komt als `send`. Zet het in de wachtrij voor na het antwoord, of stop het antwoord en stuur het meteen. Kan de app nu niets aannemen, annuleer dan het event, zodat de tekst in het veld blijft. Render bij elk nieuw stuk het hele antwoord opnieuw vanuit de Markdown, zodat een lijst of codeblok die nog niet af is, steeds goed staat. Zet zolang er nog niets staat in `busy-text` wat de assistent doet, zoals "Leest je vraag…" en daarna de bron die hij raadpleegt: drie puntjes alleen zeggen niets over een wachttijd die lang duurt.

**Bronnen en knoppen staan onder het antwoord.** Waar het antwoord vandaan komt, staat eronder, met een link. Met `show-actions` zijn de knoppen altijd in beeld. Kopiëren, een oordeel en opnieuw proberen zijn genoeg.

**Suggesties versturen meteen.** Zet ze als [`nldd-button`](../../nldd-design/reference.md#nldd-button) met `size="sm"` in een [`nldd-container`](../../nldd-design/reference.md#nldd-container) met `layout="wrap"`, in `slot="top"` van de composer. Wie een suggestie kiest, wil die vraag stellen. Moet de vraag nog aangevuld worden, zoals "Mijn aanvraag A-1042 gaat over…", dan vult de suggestie het veld: zet `value` op de composer en roep `focus()` aan. Haal ze weg zodra het gesprek begonnen is.

**Neemt een medewerker het over, dan blijft het hetzelfde gesprek.** Zet een [`nldd-message-list-marker`](../../nldd-design/reference.md#nldd-message-list-marker) met `variant="system"` en een tekst als "Een medewerker neemt het over". Daarna komen de berichten zonder `ai`, met de naam of de functie van de medewerker, en zegt de titelbalk met wie je nu praat, zoals "Mijn Dienst". Wat iemand al vertelde, staat erboven, dus hoeft niemand het opnieuw te vertellen.

## Verbinding

**Zeg het als de verbinding wegvalt.** Zet `reconnecting` op de [`nldd-messenger`](../../nldd-design/reference.md#nldd-messenger) zolang je app de verbinding herstelt. Wat iemand intussen verstuurt, komt niet bij je app aan en blijft in het veld. Is de verbinding terug, dan verstuurt de gebruiker het zelf opnieuw: probeer het niet automatisch. Lukt het herstellen na 10 seconden nog niet, dan zegt de regel dat. Heeft je app een andere weg, zoals een telefoonnummer, zet die dan in `reconnecting-failed-text`.

**Een gesprek dat elders verdergaat of afgelopen is, is `closed`.** Zet de reden in `closed-text`, zoals "Je bent in een ander tabblad verdergegaan." Kan het gesprek hier weer verder, zet er dan een knop in `closed` bij die dat doet.

## Toegankelijkheid

Wat je gratis krijgt: het gesprek als log, een nieuw bericht dat één keer wordt voorgelezen als het compleet is, bij elke knop naast een bericht bij welk bericht hij hoort, en de knop naar het nieuwste bericht zodra je terugscrolt.

Wat jij nog moet doen: een `accessible-label` op de lijst en op de composer die zegt met wie het gesprek is, `landmarks="page"` op de pagina van het gesprek, een `heading-level` op een moment en op "Nieuw", `describable` op een foto die iemand toevoegt en de `alt` die hij schrijft op de foto in het bericht, en de focus op de rij van het gesprek na de terugknop en met `focus()` op het bericht na verwijderen, want de knop die het menu opende, is weg.

## Regels

`nldd lint` controleert dit:

- `message-list-no-other-children`: nldd-message-list reads its messages and markers as its own children: one inside another element is not grouped, announced or reached with the arrow keys.

Hints: zo is het bedoeld. Die laten niets falen.

- `attachment-needs-alt`: Give an image in a message the `alt` its sender wrote: without it a screen reader hears only the file name. Let them write it with `describable` on the attachment in the composer, and send it along.

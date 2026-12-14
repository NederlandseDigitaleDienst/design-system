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
                 │    ├─ nldd-divider    een dag, of "Nieuw"
                 │    └─ nldd-message    een bericht
                 │         ├─ nldd-attachment slot="attachments", een per bestand of foto
                 │         ├─ nldd-tooltip    slot="actions", een per actie
                 │         │    └─ nldd-icon-button
                 │         └─ nldd-button     slot="footer", de reacties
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
          <nldd-divider
            text="Vandaag"
            heading-level="2"
          ></nldd-divider>
          <nldd-message
            author="Anouk de Vries"
          >
            <nldd-avatar
              slot="avatar"
              name="Anouk de Vries"
              decorative
            ></nldd-avatar>
            <nldd-rich-text spacing="tight">
              <p>Hoi, ik heb een vraag over Aanvraag A-1042. Welke stukken heb je nog van mij nodig?</p>
            </nldd-rich-text>
            <nldd-tooltip
              slot="actions"
              text="Reactie geven"
            >
              <nldd-icon-button
                appearance="neutral-transparent"
                size="sm"
                icon="add-emoji"
                text="Reactie geven"
                accessible-label="Reactie geven op het bericht van Anouk de Vries"
                tooltip-timing="never"
                popovertarget="reacties"
                popup-type="dialog"
              ></nldd-icon-button>
            </nldd-tooltip>
          </nldd-message>
          <nldd-message
            author="Jij"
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
          >
            <nldd-avatar
              slot="avatar"
              name="Anouk de Vries"
              decorative
            ></nldd-avatar>
            <nldd-rich-text spacing="tight">
              <p>De offerte staat erbij.</p>
            </nldd-rich-text>
            <nldd-tooltip
              slot="actions"
              text="Reactie geven"
            >
              <nldd-icon-button
                appearance="neutral-transparent"
                size="sm"
                icon="add-emoji"
                text="Reactie geven"
                accessible-label="Reactie geven op het bericht van Anouk de Vries"
                tooltip-timing="never"
                popovertarget="reacties"
                popup-type="dialog"
              ></nldd-icon-button>
            </nldd-tooltip>
            <nldd-button
              slot="footer"
              appearance="neutral-base"
              size="xs"
              text="👍"
              accessible-label="1 reactie: duim omhoog"
              popovertarget="reacties"
              popup-type="dialog"
            ></nldd-button>
          </nldd-message>
          <nldd-divider
            color="accent"
            text="Nieuw"
            heading-level="2"
          ></nldd-divider>
          <nldd-message
            author="Anouk de Vries"
          >
            <nldd-avatar
              slot="avatar"
              name="Anouk de Vries"
              decorative
            ></nldd-avatar>
            <nldd-rich-text spacing="tight">
              <p>En de foto ook. Kan team Uitvoering nu verder?</p>
            </nldd-rich-text>
            <nldd-tooltip
              slot="actions"
              text="Reactie geven"
            >
              <nldd-icon-button
                appearance="neutral-transparent"
                size="sm"
                icon="add-emoji"
                text="Reactie geven"
                accessible-label="Reactie geven op het bericht van Anouk de Vries"
                tooltip-timing="never"
                popovertarget="reacties"
                popup-type="dialog"
              ></nldd-icon-button>
            </nldd-tooltip>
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
<nldd-popover
  id="reacties"
  accessible-label="Reacties"
  width="296px"
  sm-anchored
>
  <nldd-container
    padding="8"
    layout="grid"
    column-count="6"
    gap="4"
  >
    <nldd-toggle-button
      appearance="neutral-base"
      size="sm"
      width="full"
      text="👍"
      accessible-label="Duim omhoog"
      value="👍"
    ></nldd-toggle-button>
    <nldd-toggle-button
      appearance="neutral-base"
      size="sm"
      width="full"
      text="❤️"
      accessible-label="Hart"
      value="❤️"
    ></nldd-toggle-button>
    <nldd-toggle-button
      appearance="neutral-base"
      size="sm"
      width="full"
      text="😄"
      accessible-label="Lachend gezicht"
      value="😄"
    ></nldd-toggle-button>
    <nldd-toggle-button
      appearance="neutral-base"
      size="sm"
      width="full"
      text="🎉"
      accessible-label="Feestknaller"
      value="🎉"
    ></nldd-toggle-button>
    <nldd-toggle-button
      appearance="neutral-base"
      size="sm"
      width="full"
      text="👀"
      accessible-label="Ogen"
      value="👀"
    ></nldd-toggle-button>
    <nldd-toggle-button
      appearance="neutral-base"
      size="sm"
      width="full"
      text="🙏"
      accessible-label="Gevouwen handen"
      value="🙏"
    ></nldd-toggle-button>
  </nldd-container>
</nldd-popover>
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

Staat er een [`nldd-text-editor`](../../nldd-design/reference.md#nldd-text-editor) in de composer, of schrijft een assistent het antwoord, dan is de tekst Markdown. Zet die om met een Markdown-renderer, en haal de HTML daarna door een sanitizer.

**Wat je met een bericht kunt, staat ernaast.** Kopiëren zit al in elk [`nldd-message`](../../nldd-design/reference.md#nldd-message), dus daar maak je geen knop voor. Opgemaakte tekst gaat mee als Markdown en met zijn opmaak. Elke andere actie is een [`nldd-icon-button`](../../nldd-design/reference.md#nldd-icon-button) met `size="sm"`, in `slot="actions"` van het bericht. Bij `variant="plain"` staan ze in de hoek rechtsboven. De knoppen verschijnen bij hover en focus, en op een touchscreen na een tik op het bericht. Ingedrukt houden doet daar wat het altijd doet: tekst selecteren. Houd het met kopiëren erbij op twee of drie knoppen. Wordt het er één meer, laat dan de meestgebruikte staan en zet de rest in een [`nldd-menu`](../../nldd-design/reference.md#nldd-menu) achter een knop met `icon="more"`. Kies per bericht wat er kan: hier geef je op je eigen bericht geen reactie, dus daar staat alleen kopiëren. Heeft een bericht geen tekst, zet dan `no-copy`. Zeg in `accessible-label` bij welk bericht de knop hoort, en houd de [`nldd-tooltip`](../../nldd-design/reference.md#nldd-tooltip) kort.

**Een dag en "Nieuw" zijn scheidingslijnen.** Een [`nldd-divider`](../../nldd-design/reference.md#nldd-divider) met de dag als `text`, en een met `color="accent"` boven het eerste bericht dat de lezer nog niet zag. De lijst begint daarna een nieuwe reeks, dus het eerste bericht erna toont zijn afzender weer. Geef allebei een `heading-level`, één onder de titel van het gesprek: een schermlezer springt dan van dag naar dag, en meteen naar wat nieuw is.

## Bestanden en foto's

**Elk bestand en elke foto is een [`nldd-attachment`](../../nldd-design/reference.md#nldd-attachment).** Met `src` toont hij een preview, en anders het icoon van het formaat met de naam en de grootte. Zet `src` bij elke afbeelding: kan de browser hem niet tonen, dan komt het vlak van een bestand ervoor in de plaats. Voeg je in het voorbeeld een bestand toe, dan zie je het hele verloop.

**Zet `attachable` op de composer.** Je kunt dan bestanden kiezen met de paperclip, ze op het gesprek slepen en ze plakken, zoals een screenshot. Alle drie geven ze `attach`, met de bestanden in `detail.files`. Controleer daar het type en de grootte van elk bestand: `accept` geldt alleen voor het kiezen. Wil je een plus met een menu, zet dan `no-attachment-button`, en roep `showAttachmentPicker()` aan vanuit je menu.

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
          <nldd-message author="Mijn Dienst">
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
        <nldd-message author="Anouk de Vries">
          <nldd-avatar
            slot="avatar"
            name="Anouk de Vries"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Dossier D-318 is compleet. Ik heb Aanvraag A-1042 erbij gezet.</p>
          </nldd-rich-text>
          <nldd-tooltip
            slot="actions"
            text="Reactie geven"
          >
            <nldd-icon-button
              appearance="neutral-transparent"
              size="sm"
              icon="add-emoji"
              text="Reactie geven"
              accessible-label="Reactie geven op het bericht van Anouk de Vries"
              tooltip-timing="never"
              popovertarget="reacties"
              popup-type="dialog"
            ></nldd-icon-button>
          </nldd-tooltip>
          <nldd-button
            slot="footer"
            appearance="neutral-base"
            size="xs"
            text="🎉 👍 3"
            accessible-label="3 reacties: feestknaller, duim omhoog"
            popovertarget="reacties"
            popup-type="dialog"
          ></nldd-button>
        </nldd-message>
        <nldd-message author="Bram Jansen">
          <nldd-avatar
            slot="avatar"
            name="Bram Jansen"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Mooi. Wie pakt Aanvraag A-1043 op?</p>
          </nldd-rich-text>
          <nldd-tooltip
            slot="actions"
            text="Reactie geven"
          >
            <nldd-icon-button
              appearance="neutral-transparent"
              size="sm"
              icon="add-emoji"
              text="Reactie geven"
              accessible-label="Reactie geven op het bericht van Bram Jansen"
              tooltip-timing="never"
              popovertarget="reacties"
              popup-type="dialog"
            ></nldd-icon-button>
          </nldd-tooltip>
          <nldd-button
            slot="footer"
            appearance="neutral-base"
            size="xs"
            text="👀"
            accessible-label="1 reactie: ogen"
            popovertarget="reacties"
            popup-type="dialog"
          ></nldd-button>
        </nldd-message>
        <nldd-message
          author="Jij"
          outgoing
        >
          <nldd-avatar
            slot="avatar"
            name="Sanne Visser"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Die doe ik morgen.</p>
          </nldd-rich-text>
          <nldd-button
            slot="footer"
            appearance="neutral-base"
            size="xs"
            text="👍 2"
            accessible-label="2 reacties: duim omhoog"
            popovertarget="reacties"
            popup-type="dialog"
          ></nldd-button>
        </nldd-message>
        <nldd-message author="Bram Jansen">
          <nldd-avatar
            slot="avatar"
            name="Bram Jansen"
            decorative
          ></nldd-avatar>
          <nldd-rich-text spacing="tight">
            <p>Fijn, dank je.</p>
          </nldd-rich-text>
          <nldd-tooltip
            slot="actions"
            text="Reactie geven"
          >
            <nldd-icon-button
              appearance="neutral-transparent"
              size="sm"
              icon="add-emoji"
              text="Reactie geven"
              accessible-label="Reactie geven op het bericht van Bram Jansen"
              tooltip-timing="never"
              popovertarget="reacties"
              popup-type="dialog"
            ></nldd-icon-button>
          </nldd-tooltip>
        </nldd-message>
      </nldd-message-list>
      <nldd-message-composer
        slot="footer"
        name="bericht"
        accessible-label="Bericht aan team Uitvoering"
        placeholder="Bericht"
      ></nldd-message-composer>
    </nldd-messenger>
  </nldd-page>
</nldd-shell>
<nldd-popover
  id="reacties"
  accessible-label="Reacties"
  width="296px"
>
  <nldd-page
    landmarks="region"
    sticky-header
  >
    <nldd-top-title-bar
      slot="header"
      text="Reacties"
      heading-level="2"
      dismiss-text="Sluit"
    ></nldd-top-title-bar>
    <nldd-container padding="16">
      <nldd-container
        layout="grid"
        column-count="6"
        gap="4"
      >
        <nldd-toggle-button
          appearance="neutral-base"
          size="sm"
          width="full"
          text="👍"
          accessible-label="Duim omhoog"
          value="👍"
        ></nldd-toggle-button>
        <nldd-toggle-button
          appearance="neutral-base"
          size="sm"
          width="full"
          text="❤️"
          accessible-label="Hart"
          value="❤️"
        ></nldd-toggle-button>
        <nldd-toggle-button
          appearance="neutral-base"
          size="sm"
          width="full"
          text="😄"
          accessible-label="Lachend gezicht"
          value="😄"
        ></nldd-toggle-button>
        <nldd-toggle-button
          appearance="neutral-base"
          size="sm"
          width="full"
          text="🎉"
          accessible-label="Feestknaller"
          value="🎉"
        ></nldd-toggle-button>
        <nldd-toggle-button
          appearance="neutral-base"
          size="sm"
          width="full"
          text="👀"
          accessible-label="Ogen"
          value="👀"
        ></nldd-toggle-button>
        <nldd-toggle-button
          appearance="neutral-base"
          size="sm"
          width="full"
          text="🙏"
          accessible-label="Gevouwen handen"
          value="🙏"
        ></nldd-toggle-button>
      </nldd-container>
      <nldd-container padding-top="8">
        <nldd-list
          accessible-label="Wie reageerde"
          dividers="never"
        >
          <nldd-list-item size="sm">
            <nldd-text-cell text="Bram Jansen"></nldd-text-cell>
            <nldd-text-cell
              text="🎉"
              width="fit-content"
            ></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item size="sm">
            <nldd-text-cell text="Jij"></nldd-text-cell>
            <nldd-text-cell
              text="🎉"
              width="fit-content"
            ></nldd-text-cell>
          </nldd-list-item>
          <nldd-list-item size="sm">
            <nldd-text-cell text="Noor Bakker"></nldd-text-cell>
            <nldd-text-cell
              text="👍"
              width="fit-content"
            ></nldd-text-cell>
          </nldd-list-item>
        </nldd-list>
      </nldd-container>
    </nldd-container>
  </nldd-page>
</nldd-popover>
```

**In een groep staat elk bericht onder zijn afzender.** Met `variant="plain"` op de [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list) staan alle berichten, ook wat later binnenkomt, aan dezelfde kant, zonder vlak. Wie wat zei, lees je dan van boven naar beneden, hoeveel mensen er ook meedoen. Je eigen berichten staan ertussen en krijgen dus ook een avatar; `outgoing` blijft erop staan. Praat je met één persoon, neem dan bubbels. Kies per gesprek, op de lijst, en wissel niet per bericht. Een gesprek met een assistent is de uitzondering, zie verderop.

## Reacties

**Een reactie geef je met de emojiknop naast het bericht.** Hij opent een [`nldd-popover`](../../nldd-design/reference.md#nldd-popover) met een paar emoji, elk een [`nldd-toggle-button`](../../nldd-design/reference.md#nldd-toggle-button). Zet ze in een grid met een `column-count` en `width="full"`: niet elke browser tekent een emoji even breed, en zo blijven ze op één rij. Wat je zelf al gaf, staat aan, en nog een klik haalt het weg. Wil je geen reacties, laat de knop dan weg.

**Laat reacties weg waar een duim een toezegging kan lijken.** Een duim van een behandelaar onder de vraag of een aanvraag door kan, leest een inwoner als een ja. Tussen collega's speelt dat minder.

**Alle reacties samen zijn één knop onder het bericht.** Een [`nldd-button`](../../nldd-design/reference.md#nldd-button) met `appearance="neutral-base"` en `size="xs"`, in `slot="footer"`, met elke emoji één keer en daarachter het aantal reacties. Toon dat aantal vanaf twee: bij één zegt het niets. Zonder reacties is er geen knop. Haalt iemand de laatste reactie weg, dan verdwijnt de knop waar de focus op stond. Zet de focus bij het toetsenbord op de knop om te reageren, en na een klik op het bericht zelf, zodat er nergens anders een knop oplicht.

**Een klik op die knop laat zien wie wat gaf.** Het is geen aan/uit-knop: wie wil weten van wie een duim komt, zou dan per ongeluk zelf reageren. De popover toont dezelfde emoji, met een [`nldd-list`](../../nldd-design/reference.md#nldd-list) van namen eronder. Meedoen kan daar dus ook. Ben jij de enige die reageerde, laat de namen dan weg: de knoppen die aan staan, zeggen het al. In een gesprek met zijn tweeën heb je de lijst dus niet nodig. Bij een eigen bericht staan er alleen de namen.

**Eén popover is genoeg voor het hele gesprek.** Elke knop wijst er met `popovertarget` naar, en krijgt `popup-type="dialog"`. Vul de popover bij de klik en zet `anchorElement` op de knop waar de klik vandaan komt.

**Op een telefoon blijven de emoji bij hun knop, en krijgen de namen een bottom sheet.** Voor zes knoppen hoeft het gesprek niet donker te worden, en zo zie je nog bij welk bericht je reageert. Zet daarvoor `sm-anchored` op de popover. Staan er namen in, haal het dan weg: een lijst die kan scrollen, heeft de ruimte van een sheet nodig. Doe dat bij dezelfde klik waarmee je hem vult, en kies daar ook de `placement`: boven de emojiknop, onder de knop met reacties, zodat het bericht zelf in beeld blijft. Geef de sheet een [`nldd-top-title-bar`](../../nldd-design/reference.md#nldd-top-title-bar) met `dismiss-text`, in een [`nldd-page`](../../nldd-design/reference.md#nldd-page) in de popover. Bij de knop, en op een groter scherm, verdwijnt die balk vanzelf.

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
          outgoing
        >
          <nldd-rich-text spacing="tight">
            <p>Welke stukken mist Aanvraag A-1042 nog?</p>
          </nldd-rich-text>
        </nldd-message>
        <nldd-message
          variant="plain"
          author="Assistent"
          ai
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
          <nldd-spacer
            slot="footer"
            size="8"
          ></nldd-spacer>
          <nldd-container
            slot="footer"
            layout="row"
            gap="4"
          >
            <nldd-icon-button
              appearance="neutral-base"
              size="sm"
              icon="arrow-clockwise"
              text="Probeer opnieuw"
            ></nldd-icon-button>
            <nldd-toggle-button
              appearance="neutral-base"
              size="sm"
              icon="like"
              accessible-label="Goed antwoord"
            ></nldd-toggle-button>
            <nldd-toggle-button
              appearance="neutral-base"
              size="sm"
              icon="dislike"
              accessible-label="Slecht antwoord"
            ></nldd-toggle-button>
          </nldd-container>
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

**Bronnen en knoppen staan onder het antwoord.** Waar het antwoord vandaan komt, staat in `slot="footer"`, met een link. Daaronder staan opnieuw proberen en een oordeel los naast elkaar en niet in een menu: het zijn er weinig, en ze horen bij elk antwoord. Voeg ze toe als het antwoord klaar is. Het oordeel is een paar aan/uit-knoppen. Goed en slecht sluiten elkaar uit: zet de een aan, en je app zet de ander uit. Maak er geen radioknoppen van, want een tweede klik haalt het oordeel weer weg.

**Suggesties staan boven het veld en versturen meteen.** Zet ze als [`nldd-button`](../../nldd-design/reference.md#nldd-button) met `size="sm"` in een [`nldd-container`](../../nldd-design/reference.md#nldd-container) met `layout="wrap"`, in `slot="top"` van de composer. Zo blijven ze links staan en gaan ze door op de volgende regel, hoeveel het er ook zijn. Een [`nldd-button-group`](../../nldd-design/reference.md#nldd-button-group) is voor hooguit drie knoppen, en stapelt ze over de volle breedte als ze niet passen. Een klik verstuurt de vraag, want wie een suggestie kiest, wil die vraag stellen. Haal de suggesties weg zodra het gesprek begonnen is.

## Toegankelijkheid

Wat je gratis krijgt: het gesprek is een log met een naam, een nieuw bericht van een ander wordt één keer voorgelezen als het compleet is, de afzender van een vervolgbericht blijft hoorbaar, en de knop naar het nieuwste bericht verschijnt zodra je terugscrolt.

Wat jij nog moet doen: een `accessible-label` op de lijst en op de composer die zegt met wie het gesprek is, een `accessible-label` op elke knop naast een bericht met bij welk bericht hij hoort, een op de knop met reacties met het aantal en de namen van de emoji, en `landmarks="page"` op de pagina van het gesprek.

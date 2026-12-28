<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/send-a-message/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: bericht sturen

Met dit patroon stuurt iemand een kort bericht op de pagina waar het over gaat: een vraag over een dossier, of een reactie aan de behandelaar van een aanvraag. Gaat het gesprek snel heen en weer, gebruik dan een [chat](chat.md).

## Compositie

```
nldd-shell
  └─ nldd-page
       └─ nldd-simple-section
            ├─ nldd-title               slot="header", waar het over gaat
            ├─ nldd-title               heading-level="2", "Berichten"
            ├─ nldd-spacer              size="16"
            ├─ nldd-message-list        variant="plain", no-avatars
            │    └─ nldd-message        een per bericht
            │         └─ nldd-attachment     slot="attachments", een per bestand of foto
            ├─ nldd-spacer              size="24"
            └─ nldd-message-composer    attachable als er een bestand mee mag
                 ├─ nldd-attachment     slot="attachments", dismissible, een per gekozen bestand, describable op een foto
                 ├─ nldd-rich-text-editor    alleen als opmaak nodig is
                 └─ nldd-toolbar        slot="formatting-toolbar", met de editor; de composer krijgt dan no-collapse
```

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title
        slot="header"
        size="display-2"
        text="Aanvraag A-1042"
        heading-level="1"
      ></nldd-title>
      <nldd-title
        size="display-6"
        text="Berichten"
        heading-level="2"
      ></nldd-title>
      <nldd-spacer size="16"></nldd-spacer>
      <nldd-message-list
        accessible-label="Berichten"
        variant="plain"
        no-avatars
      >
        <nldd-message
          author="Team Uitvoering"
          datetime="2026-12-10T13:45"
        >
          <nldd-rich-text spacing="tight">
            <p>We missen nog een foto van het dak. Kun je die toevoegen?</p>
          </nldd-rich-text>
        </nldd-message>
      </nldd-message-list>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-message-composer
        name="bericht"
        accessible-label="Bericht aan team Uitvoering"
        placeholder="Bericht aan team Uitvoering"
        attachable
      ></nldd-message-composer>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

## Waarom zo

**Zet de berichten op de pagina waar ze over gaan.** Een vraag over een aanvraag stel je bij die aanvraag. Op een algemene contactpagina denkt iemand eerder aan algemene vragen.

**Laat het bericht na het versturen in de lijst zien.** Een aparte pagina "Gelukt" is niet nodig. Wie zijn bericht niet terugziet, stuurt het nog een keer.

**Zeg wanneer er antwoord komt.** Zet het boven de berichten, of in een eerste bericht van de organisatie.

**Zet het veld onder de berichten.** Je leest eerst wat er gezegd is en schrijft daarna.

**Laat de berichten meescrollen met de pagina.** Ze horen bij de rest van de inhoud. Gebruik daarom een [`nldd-message-list`](../../nldd-design/reference.md#nldd-message-list) met `variant="plain"` en geen [`nldd-messenger`](../../nldd-design/reference.md#nldd-messenger), die een eigen scrollvlak heeft.

**Zeg in het veld aan wie het bericht gaat.** "Bericht aan team Uitvoering" zegt wie het leest, "Typ hier" zegt niets.

**Sta bijlagen alleen toe als ze bij het bericht horen.** Bijvoorbeeld als de behandelaar om een foto van het dak vraagt. Zet dan `attachable` op de [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer). Hoe je met bestanden en foto's omgaat, staat bij [chat](chat.md#bestanden-en-fotos).

## Met opmaak

Een gewoon tekstvak is genoeg voor de meeste berichten. Heeft een bericht een lijst, een link of nadruk nodig, voeg dan een editor met een werkbalk toe:

```html
<nldd-shell>
  <nldd-page>
    <nldd-simple-section>
      <nldd-title
        slot="header"
        size="display-2"
        text="Aanvraag A-1042"
        heading-level="1"
      ></nldd-title>
      <nldd-title
        size="display-6"
        text="Berichten"
        heading-level="2"
      ></nldd-title>
      <nldd-spacer size="16"></nldd-spacer>
      <nldd-message-list
        accessible-label="Berichten"
        variant="plain"
        no-avatars
      >
        <nldd-message
          author="Team Uitvoering"
          datetime="2026-12-10T13:45"
        >
          <nldd-rich-text spacing="tight">
            <p>We missen nog een foto van het dak. Kun je die toevoegen?</p>
          </nldd-rich-text>
        </nldd-message>
      </nldd-message-list>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-message-composer
        name="bericht"
        accessible-label="Bericht aan team Uitvoering"
        placeholder="Bericht aan team Uitvoering"
        attachable
        no-collapse
      >
        <nldd-rich-text-editor></nldd-rich-text-editor>
        <nldd-toolbar
          slot="formatting-toolbar"
          accessible-label="Opmaak"
        >
          <nldd-toolbar-item slot="start">
            <nldd-segmented-control
              appearance="neutral-base"
              type="checkbox"
              variant="icon"
              accessible-label="Nadruk"
            >
              <nldd-segmented-control-item
                rich-text-editor-command="bold"
                value="bold"
                text="Vet"
                shortcut="Ctrl+B"
                shortcut-mac="Cmd+B"
                icon="bold"
              ></nldd-segmented-control-item>
              <nldd-segmented-control-item
                rich-text-editor-command="italic"
                value="italic"
                text="Cursief"
                shortcut="Ctrl+I"
                shortcut-mac="Cmd+I"
                icon="italic"
              ></nldd-segmented-control-item>
            </nldd-segmented-control>
            <nldd-menu-group
              slot="overflow"
              text="Nadruk"
            >
              <nldd-menu-item
                type="checkbox"
                rich-text-editor-command="bold"
                text="Vet"
                icon="bold"
              ></nldd-menu-item>
              <nldd-menu-item
                type="checkbox"
                rich-text-editor-command="italic"
                text="Cursief"
                icon="italic"
              ></nldd-menu-item>
            </nldd-menu-group>
          </nldd-toolbar-item>
          <nldd-toolbar-item slot="start">
            <nldd-toggle-button
              appearance="neutral-base"
              rich-text-editor-command="link"
              variant="icon"
              icon="link"
              accessible-label="Link"
              shortcut="Ctrl+K"
              shortcut-mac="Cmd+K"
            ></nldd-toggle-button>
            <nldd-menu-item
              slot="overflow"
              type="checkbox"
              rich-text-editor-command="link"
              text="Link"
              icon="link"
            ></nldd-menu-item>
          </nldd-toolbar-item>
          <nldd-toolbar-item slot="start">
            <nldd-toggle-button
              appearance="neutral-base"
              rich-text-editor-command="bulletList"
              variant="icon"
              icon="bullet-list"
              accessible-label="Opsomming"
            ></nldd-toggle-button>
            <nldd-menu-item
              slot="overflow"
              type="checkbox"
              rich-text-editor-command="bulletList"
              text="Opsomming"
              icon="bullet-list"
            ></nldd-menu-item>
          </nldd-toolbar-item>
        </nldd-toolbar>
      </nldd-message-composer>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

**Houd de werkbalk kort.** Toon alleen de opmaak die een bericht nodig heeft, niet alles wat de [`nldd-rich-text-editor`](../../nldd-design/reference.md#nldd-rich-text-editor) kan.

**Houd het veld even hoog.** Zet `no-collapse` op de composer. Anders groeit hij als iemand erin klikt, en schuift alles eronder weg.

## Gedrag dat je zelf schrijft

Zet getypte tekst veilig om voor je hem toont, ook als het Markdown is. Hoe dat werkt, staat bij [chat](chat.md#gedrag-dat-je-zelf-schrijft).

## Toegankelijkheid

Zorg zelf voor:

- een `accessible-label` op de composer dat zegt aan wie het bericht gaat
- een kop boven de berichten, zodat iemand er met een schermlezer naartoe kan springen

## Regels

`nldd lint` controleert dit:

- `rich-text-editor-toolbar-goes-in-composer`: In an nldd-message-composer, put the toolbar in slot="formatting-toolbar" of the composer, not in the editor.

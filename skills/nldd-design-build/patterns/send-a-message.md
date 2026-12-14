<!--
  GEGENEREERD BESTAND — niet handmatig bewerken.
  Bron: src/patterns/send-a-message/ (de .md-pagina en de .html-voorbeelden ernaast).
  Hergenereren: npm run generate:skill-docs
-->

# Patroon: bericht sturen

Een bericht sturen gebruik je als iemand op een pagina iets kort moet kunnen zeggen tegen een ander: een reactie aan de behandelaar van een aanvraag, een vraag over een dossier, een opmerking bij een stuk. De berichten staan op de pagina van waar ze over gaan, met het veld eronder. Gaat het gesprek snel heen en weer, gebruik dan een [chat](chat.md), die ook als blok op een pagina past.

## Compositie

```
nldd-page
  └─ nldd-simple-section
       ├─ nldd-title               slot="header", waar het over gaat
       ├─ nldd-title               heading-level="2", "Berichten"
       ├─ nldd-message             variant="plain", een per bericht
       ├─ nldd-spacer
       └─ nldd-message-composer
            └─ nldd-text-editor    alleen als opmaak nodig is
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
      <nldd-message
        variant="plain"
        author="Team Uitvoering"
      >
        <nldd-avatar
          slot="avatar"
          name="Team Uitvoering"
          decorative
        ></nldd-avatar>
        <nldd-rich-text spacing="tight">
          <p>We missen nog een foto van het dak. Kun je die toevoegen?</p>
        </nldd-rich-text>
      </nldd-message>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-message-composer
        name="bericht"
        accessible-label="Bericht aan team Uitvoering"
        placeholder="Bericht aan team Uitvoering"
      >
        <nldd-icon-button
          slot="start"
          appearance="neutral-transparent"
          icon="paperclip"
          text="Bestand toevoegen"
        ></nldd-icon-button>
      </nldd-message-composer>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

## Waarom zo

**Een eenvoudig veld, tenzij opmaak echt nodig is.** De [`nldd-message-composer`](../../nldd-design/reference.md#nldd-message-composer) heeft een eigen tekstvak dat meegroeit, met een verstuurknop die verschijnt zodra er tekst staat. Enter verstuurt, Shift+Enter begint een nieuwe regel, en op een touchscreen maakt Enter een nieuwe regel en verstuurt de knop. Dat is genoeg voor de meeste berichten.

**De berichten zijn `plain`, zonder lijst.** Op een pagina die over iets anders gaat, horen de berichten bij de rest van de inhoud: [`nldd-message`](../../nldd-design/reference.md#nldd-message) met `variant="plain"`, alle aan de beginkant, onder elkaar in de sectie. Gebruik hier geen [`nldd-messenger`](../../nldd-design/reference.md#nldd-messenger): daarin scrollen de berichten in een eigen vlak, en hier lees en scrol je ze mee met de pagina.

**De tekst van een bericht is een [`nldd-rich-text`](../../nldd-design/reference.md#nldd-rich-text) met `spacing="tight"`.** Zo blijven de regeleinden staan die iemand typt. Bij [chat](chat.md) staat hoe je getypte tekst veilig omzet.

**Het veld staat onder de berichten.** Zo lees je eerst wat er gezegd is, en schrijf je daarna. Het nieuwste bericht staat het dichtst bij het veld. Komt een bericht binnen, dan zet de app het er net boven.

**Een label dat zegt aan wie.** "Bericht aan team Uitvoering" in `accessible-label` en als placeholder zegt wie het leest. Een placeholder als "Typ hier" zegt niets wat het veld niet al zegt.

## Met opmaak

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
      <nldd-message
        variant="plain"
        author="Team Uitvoering"
      >
        <nldd-avatar
          slot="avatar"
          name="Team Uitvoering"
          size="32"
          decorative
        ></nldd-avatar>
        <nldd-rich-text spacing="tight">
          <p>We missen nog een foto van het dak. Kun je die toevoegen?</p>
        </nldd-rich-text>
      </nldd-message>
      <nldd-spacer size="24"></nldd-spacer>
      <nldd-message-composer
        name="bericht"
        accessible-label="Bericht aan team Uitvoering"
        placeholder="Bericht aan team Uitvoering"
      >
        <nldd-text-editor>
          <nldd-toolbar
            slot="toolbar"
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
                  text-editor-command="bold"
                  value="bold"
                  text="Vet"
                  shortcut="Ctrl+B"
                  shortcut-mac="Cmd+B"
                  icon="bold"
                ></nldd-segmented-control-item>
                <nldd-segmented-control-item
                  text-editor-command="italic"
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
                  text-editor-command="bold"
                  text="Vet"
                  icon="bold"
                ></nldd-menu-item>
                <nldd-menu-item
                  type="checkbox"
                  text-editor-command="italic"
                  text="Cursief"
                  icon="italic"
                ></nldd-menu-item>
              </nldd-menu-group>
            </nldd-toolbar-item>
            <nldd-toolbar-item slot="start">
              <nldd-toggle-button
                appearance="neutral-base"
                text-editor-command="link"
                variant="icon"
                icon="link"
                accessible-label="Link"
                shortcut="Ctrl+K"
                shortcut-mac="Cmd+K"
              ></nldd-toggle-button>
              <nldd-menu-item
                slot="overflow"
                type="checkbox"
                text-editor-command="link"
                text="Link"
                icon="link"
              ></nldd-menu-item>
            </nldd-toolbar-item>
            <nldd-toolbar-item slot="start">
              <nldd-toggle-button
                appearance="neutral-base"
                text-editor-command="bulletList"
                variant="icon"
                icon="bullet-list"
                accessible-label="Opsomming"
              ></nldd-toggle-button>
              <nldd-menu-item
                slot="overflow"
                type="checkbox"
                text-editor-command="bulletList"
                text="Opsomming"
                icon="bullet-list"
              ></nldd-menu-item>
            </nldd-toolbar-item>
          </nldd-toolbar>
        </nldd-text-editor>
        <nldd-icon-button
          slot="start"
          appearance="neutral-transparent"
          icon="paperclip"
          text="Bestand toevoegen"
        ></nldd-icon-button>
      </nldd-message-composer>
    </nldd-simple-section>
  </nldd-page>
</nldd-shell>
```

Moet een bericht een lijst, een link of nadruk kunnen bevatten, zet dan een [`nldd-text-editor`](../../nldd-design/reference.md#nldd-text-editor) in de composer. De editor neemt de plek van het tekstvak in, met een werkbalk erboven en de knoppen eronder. De composer maakt hem `embedded`, zet `enter-sends` aan en geeft hem zijn label en placeholder. Houd de werkbalk kort: de opmaak die een bericht nodig heeft, niet alles wat de editor kan. Wat niet past, gaat vanzelf in "Meer". De waarde van de composer is dan Markdown: zet die om met een Markdown-renderer en haal de HTML door een sanitizer voor je hem toont.

## Toegankelijkheid

Wat je gratis krijgt: het label en de placeholder op het tekstvak of de editor, de sneltoets in de tooltip van de verstuurknop, en een veld dat zijn focusring alleen toont als de tekst focus heeft.

Wat jij nog moet doen: een `accessible-label` op de composer die zegt aan wie het bericht gaat, en een kop boven de berichten zodat iemand er met een schermlezer naartoe kan springen.

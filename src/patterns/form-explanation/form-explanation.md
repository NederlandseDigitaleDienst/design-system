# Uitleg bij een vraag

Een vraag of een antwoord bevat soms een begrip dat niet iedereen kent. Leg het uit bij de vraag, zodat iemand het formulier niet hoeft te verlaten. Hoeveel uitleg er is, bepaalt de vorm. Het patroon is een deel van een [formulier](/patronen/form/), in welke vorm dat ook is.

Kijk eerst of het zonder uitleg kan: een gewoon woord in de vraag is beter dan een moeilijk woord met uitleg.

| De uitleg | Vorm |
|---|---|
| Heeft iedereen nodig om te antwoorden | Zichtbare tekst, in `supporting-label` op het veld |
| Gaat over één begrip | [`nldd-term`](/componenten/term/) in de hulptekst |
| Gaat over meer begrippen, of is lang | Een link in de hulptekst die een [`nldd-sheet`](/componenten/sheet/) opent |

**Zet geen link of begrip in een label.** Een klik op een label kiest het antwoord. Staat er ook iets in dat een uitleg opent, dan kiest iemand die net naast het woord tikt een antwoord zonder dat te willen. De uitleg staat daarom in de hulptekst, onder de antwoorden.

## Meer begrippen

Staan er in de vraag of de antwoorden meer begrippen, zet dan alle uitleg in één sheet. In dit voorbeeld zijn het er twee:

<!-- voorbeeld: Standaard -->

Zo is het opgebouwd:

```
nldd-form-field                        label: de vraag, als gewone tekst
  ├─ nldd-radio-button-group           de antwoorden, als gewone tekst
  └─ nldd-text                         slot="help-text"
       └─ a                            href="#begrippen"

nldd-sheet                             id="begrippen"; in de document-root
  └─ nldd-page                         sticky-header
       ├─ nldd-top-title-bar           slot="header", met text, dismiss-text en collapse-anchor
       └─ nldd-simple-section
            ├─ nldd-title              slot="header", dezelfde woorden als de link
            └─ per begrip:
                 ├─ nldd-title         size="display-5", heading-level="2"
                 └─ nldd-text          de uitleg
```

**Som niet elk begrip op in de hulptekst.** Eén link naar alle uitleg is korter dan een rij begrippen. In de sheet staan ze onder elkaar, in de volgorde waarin ze in de vraag en de antwoorden voorkomen.

**Geef de sheet een eigen adres.** De link gaat naar `#begrippen`, en je app opent de sheet zolang dat in de URL staat. De terugknop van de browser sluit dan de sheet, in plaats van het formulier te verlaten. Je kunt ook naar de uitleg verwijzen, bijvoorbeeld in een mail. De browser opent de sheet niet zelf, dus dat schrijf je in je app:

```js
const sheet = document.querySelector('#begrippen');
const link = document.querySelector('a[href="#begrippen"]');
const hash = '#begrippen';

function follow() {
  sheet.open = location.hash === hash;
}

addEventListener('hashchange', follow);
follow();

sheet.addEventListener('close', () => {
  if (location.hash === hash) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  link.focus();
});
```

**Haal het adres weg als de sheet sluit.** Wie sluit met Esc of "Sluit", laat `#begrippen` anders in de URL staan. Een tweede klik op de link doet dan niets, want het adres verandert niet. Gebruikt je app `#` al voor zijn eigen routes, laat dan de router bijhouden of de sheet open is.

**Zet de focus zelf terug op de link.** Normaal doet de sheet dat, maar bij een adres haalt de browser de focus van de link voordat de sheet opent. Zonder `link.focus()` begint iemand met een toetsenbord na het sluiten weer bovenaan de pagina.

**Hier is het een link, geen knop.** De uitleg heeft een adres, en een link kun je kopiëren en openen in een nieuw tabblad. Heeft de sheet geen adres, gebruik dan een [`nldd-button`](/componenten/button/).

## Eén begrip

Gaat de uitleg over één begrip, dan is een sheet te veel. Noem het begrip in de hulptekst en maak er een [`nldd-term`](/componenten/term/) van:

<!-- voorbeeld: EenBegrip -->

**Leg het uit op de plek zelf.** Een klik op het begrip opent een kleine popover bij het woord, en het formulier blijft in beeld. Houd de uitleg op één of twee zinnen.

## Akkoord op voorwaarden

Moet iemand ergens mee akkoord gaan, dan hoort de volledige tekst bij het vakje. Ook die opent in een sheet:

<!-- voorbeeld: Akkoord -->

**Zet de link naar voorwaarden boven het vakje.** Iemand leest ze voordat die akkoord gaat, dus ze staan ervoor. Het label van de [`nldd-checkbox-field`](/componenten/checkbox-field/) zegt alleen waar iemand ja tegen zegt: "Ik ga akkoord met de voorwaarden". Zet ze samen in één [`nldd-form-field`](/componenten/form-field/) zonder label, want het vakje heeft zijn eigen label. In een sheet lees je de voorwaarden zonder het formulier te verlaten.

## Toegankelijkheid

Wat je gratis krijgt: de hulptekst is de beschrijving van het veld, en de sheet heeft de dialoogrol en de naam uit de titelbalk.

Wat jij nog moet doen: de focus terugzetten als de sheet sluit, en een linktekst die zonder de vraag te begrijpen is. "Uitleg van de begrippen" zegt waar de link heen gaat, "Meer uitleg" niet.

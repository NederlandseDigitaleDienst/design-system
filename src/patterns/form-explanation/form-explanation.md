# Uitleg bij een vraag

Een vraag of een antwoord bevat soms een begrip dat niet iedereen kent. Leg het uit bij de vraag, zodat iemand het [formulier](/patronen/form/) niet hoeft te verlaten. Kijk eerst of het zonder kan: een gewoon woord in de vraag is beter dan een moeilijk woord met uitleg.

| De uitleg | Vorm |
|---|---|
| Heeft iedereen nodig om te antwoorden | Zichtbare tekst, in `supporting-label` op het veld |
| Gaat over één begrip | [`nldd-term`](/componenten/term/) in de hulptekst |
| Gaat over meer begrippen, of is lang | Een link in de hulptekst die een [`nldd-sheet`](/componenten/sheet/) opent |

**Zet geen link of begrip in een label.** Een klik op een label kiest het antwoord. Wie net naast het woord tikt, kiest dan iets zonder dat te willen. Zet de uitleg daarom in de hulptekst, onder de antwoorden.

## Meer begrippen

Staan er in de vraag of de antwoorden meer begrippen, zet dan alle uitleg in één sheet:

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

**Som niet elk begrip op in de hulptekst.** Eén link naar alle uitleg is korter. In de sheet staan de begrippen in de volgorde van de vraag en de antwoorden.

**Geef de sheet een eigen adres.** De terugknop van de browser sluit dan de sheet, in plaats van het formulier te verlaten. Je kunt ook naar de uitleg verwijzen, bijvoorbeeld in een mail. Daarom is het een link en geen knop. Heeft de sheet geen adres, gebruik dan een [`nldd-button`](/componenten/button/).

## Eén begrip

Gaat de uitleg over één begrip, dan is een sheet te veel. Maak van het begrip in de hulptekst een [`nldd-term`](/componenten/term/):

<!-- voorbeeld: EenBegrip -->

De uitleg opent in een popover bij het woord, en het formulier blijft in beeld. Houd hem op één of twee zinnen.

## Akkoord op voorwaarden

Moet iemand ergens mee akkoord gaan, dan opent de volledige tekst ook in een sheet:

<!-- voorbeeld: Akkoord -->

**Zet de link naar de voorwaarden boven het vakje.** Iemand leest ze voordat die akkoord gaat. Het label van het vakje zegt alleen waar iemand ja tegen zegt: "Ik ga akkoord met de voorwaarden". Zet ze samen in één [`nldd-form-field`](/componenten/form-field/) zonder label, want het vakje heeft er zelf een.

## Gedrag dat je zelf schrijft

De browser opent de sheet niet zelf bij een adres als `#begrippen`. Dat doet je app:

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

- **Het adres weghalen:** zonder `replaceState` blijft `#begrippen` staan als iemand de sheet sluit. Een tweede klik op de link doet dan niets.
- **De focus terugzetten:** zonder `link.focus()` begint iemand met een toetsenbord na het sluiten weer bovenaan de pagina.

Gebruikt je app `#` al voor zijn eigen routes, laat dan de router bijhouden of de sheet open is.

## Toegankelijkheid

Schrijf een linktekst die je zonder de vraag begrijpt. "Uitleg van de begrippen" zegt waar de link heen gaat, "Meer uitleg" niet.

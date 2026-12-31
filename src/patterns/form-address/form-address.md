# Adres

Met een postcode en een huisnummer vind je één adres in Nederland. Vraag die 2, zoek de straat en de plaats erbij op en laat zien wat je vond. Het patroon is een deel van een [formulier](/patronen/form/).

- Weet je het adres al, [laat het dan zien](#adres-al-bekend) in plaats van het te vragen.
- Kan het adres in het buitenland zijn, [vraag dan eerst het land](#adres-in-het-buitenland).

## Compositie

```
nldd-form-section
  ├─ nldd-title                        slot="header", "Je adres"
  ├─ nldd-form-field                   "Land", alleen als het adres in het buitenland kan zijn
  ├─ nldd-form-field-row               help-text: de toevoeging
  │    ├─ nldd-form-field              "Postcode", autocomplete="postal-code"
  │    ├─ nldd-form-field              "Huisnummer", met de toevoeging
  │    └─ nldd-text                    slot="help-text", na de opzoeking: het adres vet, en "Wijzigen"
  └─ als de opzoeking niets vindt, of na "Wijzigen":
       ├─ nldd-form-field              "Straat"
       └─ nldd-form-field              "Plaats", autocomplete="address-level2"
```

<!-- voorbeeld: Standaard -->

## Waarom zo

**Vraag alleen de postcode en het huisnummer.** Iemand hoeft de straat en de plaats dan niet te typen.

**Vraag de toevoeging in hetzelfde vak als het huisnummer.** "12a" en "12-2" passen er allebei in. Een apart vak blijft bij de meeste mensen leeg. Horen er bij een huisnummer meer adressen, zeg dat dan in de hulptekst: "Bij huisnummer 12 horen meer adressen. Vul de toevoeging in, zoals 12a."

**Accepteer elke notatie van de postcode.** `1234ab`, `1234 AB` en `1234 ab` zijn dezelfde postcode. Het gevonden adres toont hem zoals hij hoort, dus een melding is niet nodig. Zie de [ontwerprichtlijnen](/handleidingen/richtlijnen/#invoer-en-formulieren).

**Toon het adres in de [samenvatting](/patronen/form-summary/) als één antwoord.** Schrijf "Voorbeeldstraat 12, 1234 AB Voorbeeldstad". Iemand controleert dan het adres zelf, en niet de gegevens waarmee je het vond.

## Adres gevonden

Zijn de postcode en het huisnummer ingevuld, dan staat het adres eronder:

<!-- voorbeeld: Gevonden -->

**Laat het adres zien op de plek van de hulptekst.** Iemand ziet dan of het klopt, op de plek waar die net typte. Verplaats de focus niet.

**Geef altijd een weg om het adres te wijzigen.** Een register klopt niet altijd: een straat kan een nieuwe naam hebben die er nog niet in staat. Een klik op "Wijzigen" toont de velden Straat en Plaats, ingevuld met wat je vond. Zet de focus dan op Straat.

## Niets gevonden

Hoort er bij de postcode en het huisnummer geen adres, dan komen er twee velden bij:

<!-- voorbeeld: NietGevonden -->

**Laat iemand de straat en de plaats dan zelf invullen.** Zeg in de hulptekst wat er gebeurde, maar maak er geen fout van. Een register loopt soms achter op een nieuw huis, en een foutmelding houdt dan iemand tegen die gelijk heeft. Doe hetzelfde als de opzoeking door een storing niet werkt. Haal de 2 velden weer weg zodra een volgende opzoeking wel iets vindt.

## Adres in het buitenland

Met een ander land dan Nederland is er geen opzoeking, en staan er andere velden:

<!-- voorbeeld: Buitenland -->

**Vraag eerst het land.** Dat bepaalt welke velden er komen. Buiten Nederland zijn dat "Straat en huisnummer", "Postcode" en "Plaats". Kent je dienst alleen Nederlandse adressen, laat het land dan weg.

**Laat iemand het land typen, met Nederland als standaard.** Typen in een [`nldd-combo-box`](/componenten/combo-box/) is sneller dan zoeken in een lange lijst. Zijn maar een paar landen mogelijk, zet dan alleen die erin. Iemand hoort dan niet pas na het versturen dat het land niet kan.

**Stel geen eisen aan de buitenlandse postcode.** Elk land schrijft hem anders, en niet elk land heeft er een. Maak het veld optioneel.

## Adres al bekend

Staat het adres al vast, dan is het tekst en geen vraag:

<!-- voorbeeld: Bekend -->

**Zet de tekst in een [`nldd-form-field`](/componenten/form-field/) zonder `label`.** De uitleg is dan de hulptekst, zoals bij elk ander veld. Losse teksten in een formulier staan net zo ver uit elkaar als twee vragen.

**Zeg eronder wat iemand kan doen als het niet klopt.** Hoe dat werkt, staat bij [start](/patronen/form-start/). Mag iemand een ander adres opgeven, zoals een postadres, dan is dat een eigen vraag.

## Toegankelijkheid

Zet de juiste `autocomplete` op de velden, zodat de browser ze kan invullen:

| Veld | `autocomplete` |
|---|---|
| Postcode | `postal-code` |
| Plaats | `address-level2` |
| Land | `country` |
| Straat en huisnummer in één veld | `address-line1` |

Voor een huisnummer of een straat apart bestaat geen waarde. Laat `autocomplete` daar weg.

Een schermlezer meldt het gevonden adres niet zodra het verschijnt. Hij leest het voor als beschrijving van het veld Postcode, en het staat later in de samenvatting.

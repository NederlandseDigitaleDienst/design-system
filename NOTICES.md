## Third-party notices

Het NLDD Designsysteem (de broncode) is gelicentieerd onder **EUPL-1.2**, zie [`LICENSE`](./LICENSE) voor de volledige tekst. De fontbestanden in `src/assets/fonts/`, het logo en de huisstijlelementen van de Rijksoverheid vallen daar niet onder; die hebben hun eigen voorwaarden, hieronder. In het npm-pakket staan ze in `dist/fonts/`, aanspreekbaar als `@nldd/design-system/fonts/<bestand>`; dat maakt het pad bereikbaar en verandert niets aan de voorwaarden hieronder.

---

### JetBrains Mono

Bestanden:

- `src/assets/fonts/JetBrainsMono[wght].woff2`
- `src/assets/fonts/JetBrainsMono-Italic[wght].woff2`

Copyright © 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)

Gelicentieerd onder de **SIL Open Font License, Version 1.1**: https://openfontlicense.org

Vrij te gebruiken, herdistribueren en wijzigen, mits aan de OFL voorwaarden wordt voldaan. Volledige license tekst is met het font meegeleverd in de upstream JetBrains Mono repository.

---

### Inter

Bestanden (de Latin- en Latin Extended-subsets uit `@fontsource-variable/inter` 5.3.0):

- `src/assets/fonts/Inter-Latin[wght].woff2`
- `src/assets/fonts/Inter-Latin-Italic[wght].woff2`
- `src/assets/fonts/Inter-LatinExt[wght].woff2`
- `src/assets/fonts/Inter-LatinExt-Italic[wght].woff2`

Copyright © 2016 The Inter Project Authors (https://github.com/rsms/inter)

Gelicentieerd onder de **SIL Open Font License, Version 1.1**: https://openfontlicense.org

Vrij te gebruiken, herdistribueren en wijzigen, mits aan de OFL voorwaarden wordt voldaan. Volledige license tekst is met het font meegeleverd in de upstream Inter repository.

---

### Rijksoverheid Sans (RijksSansWeb)

Bestanden:

- `src/assets/fonts/RijksSansWeb-Regular.woff2`
- `src/assets/fonts/RijksSansWeb-Italic.woff2`

Auteursrecht voorbehouden door de Staat der Nederlanden (Ministerie van Algemene Zaken), conform regeling van 16 juni 2008 (Stcrt. 2008, nr. 115) en artikel 15b van de Auteurswet 1912.

Het lettertype is **uitsluitend bestemd voor gebruik in publicaties van de Rijksoverheid**, of door partijen aan wie de Rijksoverheid de huisstijl ter beschikking heeft gesteld voor werkzaamheden of diensten in opdracht van de Rijksoverheid.

Voor ander gebruik is voorafgaande schriftelijke toestemming van de Rijksoverheid vereist. Toestemming kan worden aangevraagd bij de **Rijksvoorlichtingsdienst**.

Het feit dat de fontbestanden in deze repository aanwezig zijn impliceert geen licentie of toestemming buiten het hierboven beschreven kader; de publicatie dient om consumers binnen dat kader (zoals overheidspartners en contractors die voor de Rijksoverheid werken) een werkende installatie van het designsysteem te bieden.

Volledige gebruiksvoorwaarden: https://www.rijkshuisstijl.nl/basiselementen/typografie/gebruiksvoorwaarden-typografie

---

### Logo en huisstijl van de Rijksoverheid

Bestanden:

- `src/components/navigation/top-navigation-bar/logo.ts` (het logo in `nldd-top-navigation-bar`)
- `src/assets/favicon/favicon.svg` (in het npm-pakket: `@nldd/design-system/favicon.svg`)
- `src/assets/favicon/touch-icon.png` (in het npm-pakket: `@nldd/design-system/touch-icon.png`)

Daarnaast de huisstijlelementen die het designsysteem in CSS overneemt: het lint in `nldd-top-navigation-bar` en `nldd-page-footer` en de huisstijlkleuren in `src/assets/styles/colors/accent.generated.css`. Een site buiten de Rijksoverheid laat het lint weg met `no-logo` op `nldd-top-navigation-bar` en `no-ribbon` op `nldd-page-footer`.

De Staat der Nederlanden (Ministerie van Algemene Zaken) heeft auteursrecht voorbehouden op het ontwerp van het rijkslogo en de huisstijl, conform de *Regeling voorbehouden auteursrecht beeldmerk en huisstijl herkenbare Rijksoverheid* (Stcrt. 2008, nr. 115) en artikel 15b van de Auteurswet 1912: https://wetten.overheid.nl/BWBR0024004/2008-08-07. Het beeldmerk is als hoogheidsteken gedeponeerd.

Het logo en de huisstijl zijn **uitsluitend bestemd voor gebruik door de Rijksoverheid**, of door partijen die een opdracht voor de Rijksoverheid uitvoeren en daarvoor gebruik mogen maken van de huisstijl en het logo. In alle andere gevallen is ieder gebruik verboden. Voor toestemming kun je terecht bij de **Rijksvoorlichtingsdienst**.

Het rijkswapen in het logo is eigendom van de Hoge Raad van Adel en mag alleen in combinatie met het lint worden gebruikt. Voor gebruik van het rijkswapen los van het logo is toestemming van de Hoge Raad van Adel nodig.

Het feit dat deze bestanden in deze repository en in het npm-pakket aanwezig zijn, impliceert geen licentie of toestemming buiten het hierboven beschreven kader.

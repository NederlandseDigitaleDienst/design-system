# NLDD Designsysteem

Het NLDD Designsysteem geeft je de bouwstenen voor websites en applicaties van de Rijksoverheid. Toegankelijkheid, huisstijl en ontwerppatronen krijg je automatisch mee.

De componenten zijn web components: gewone HTML-elementen die de browser zelf begrijpt. Daarom werken ze in Angular, React en Vue, en net zo goed zonder framework. Vind je een probleem, dan lossen we het één keer op, in het component zelf. Met de volgende update hebben alle teams de verbetering.

Meer op **https://design.digitaledienst.overheid.nl**, met alle [componenten](https://design.digitaledienst.overheid.nl/componenten/) en [patronen](https://design.digitaledienst.overheid.nl/patronen/).

## Installatie

```bash
npm install @nldd/design-system
```

### Gebruik

```javascript
// Importeer CSS variabelen en fonts (vereist voor styling)
import '@nldd/design-system/styles';

// Importeer alle componenten
import '@nldd/design-system';

// Of importeer specifieke componenten
import { NLDDButton, NLDDCheckbox, NLDDSwitch } from '@nldd/design-system';
```

```html
<!-- Gebruik in HTML -->
<nldd-button appearance="primary" text="Opslaan"></nldd-button>
<nldd-checkbox-field label="Akkoord met voorwaarden"></nldd-checkbox-field>
<nldd-switch-field label="Meldingen inschakelen"></nldd-switch-field>
```

Kun je geen package-exports gebruiken, zoals in een Hugo-template of een Dockerfile? Lees dan rechtstreeks de bestanden in `dist/` waar de `exports` in `package.json` naar wijzen. Verandert zo'n pad, dan is dat een brekende wijziging en staat het in de changelog onder Breaking.

## Documentatie

Bekijk de componenten met live voorbeelden: **https://design.digitaledienst.overheid.nl/componenten/**

## Plugin voor AI-assistenten

De `nldd-design-system`-plugin geeft een AI-assistent de kennis om met `@nldd/design-system` te werken: de juiste tags, attributen, CSS-tokens en patronen. Hij staat in de NLDD-marketplace, [`NederlandseDigitaleDienst/ai-plugins`](https://github.com/NederlandseDigitaleDienst/ai-plugins), met een manifest voor Claude Code en een voor Cursor. Hij levert zes skills:

| Skill | Waarvoor |
|-------|----------|
| `nldd-design` | Opzoeken: welke componenten, attributen, slots, events en iconen er zijn, wat er per versie veranderde, en de ontwerprichtlijnen. |
| `nldd-design-build` | Een applicatie bouwen: de visie erachter, de basispatronen en hoe je componenten samenstelt. |
| `nldd-design-validate` | Controleren wat er gebouwd is, met `nldd lint`. |
| `nldd-design-migrate` | Een bestaande frontend omzetten naar dit designsysteem. |
| `nldd-design-upgrade` | Een applicatie die al op dit designsysteem draait naar een nieuwere versie brengen. |
| `nldd-design-contribute` | Een wijziging voorstellen: een ontbrekend component, een patroon, of een bug. |

De assistent kiest zelf welke hij nodig heeft. In Claude Code kun je er ook een aanroepen met `/nldd-design`, of met `/nldd-design-system:nldd-design` als een skill van je eigen project dezelfde naam draagt.

### Claude Code

```
/plugin marketplace add NederlandseDigitaleDienst/ai-plugins
/plugin install nldd-design-system@nldd
```

Bijwerken naar een nieuwere versie doe je met `/plugin marketplace update nldd`.

### Cursor

Importeer de marketplace via **Dashboard → Settings → Plugins → Import** met de repository `NederlandseDigitaleDienst/ai-plugins`, en zet daarna `nldd-design-system` aan.

Deze route is in Claude Code gemeten en in Cursor nog niet. Loopt hij bij jou anders, meld het dan in een [issue](https://github.com/NederlandseDigitaleDienst/ai-plugins/issues).

### Heb je de plugin al als `nldd@nldd-plugins`?

Dan blijft hij werken. Deze repository is tot 1 maart 2027 ook zelf nog een Claude Code marketplace (`nldd-plugins`), en wie de plugin daaruit heeft krijgt dezelfde skills en dezelfde updates. Daarna verdwijnt die marketplace en krijg je geen updates meer, dus stap voor die tijd over:

```
/plugin marketplace add NederlandseDigitaleDienst/ai-plugins
/plugin install nldd-design-system@nldd
/plugin uninstall nldd@nldd-plugins
/plugin marketplace remove nldd-plugins
```

Staat de plugin in de `.claude/settings.json` van een project, vervang dan daar de twee verwijzingen:

```json
{
  "extraKnownMarketplaces": {
    "nldd": {
      "source": { "source": "github", "repo": "NederlandseDigitaleDienst/ai-plugins" }
    }
  },
  "enabledPlugins": {
    "nldd-design-system@nldd": true
  }
}
```

Een tijd lang de oude en de nieuwe tegelijk aan hebben kan geen kwaad: de skills verschijnen één keer.

Eén ding verandert ook als je niet overstapt. De plugin zelf heet nu `nldd-design-system`, dus de lange vorm van een skillnaam is `/nldd-design-system:nldd-design` en niet meer `/nldd:nldd-design`. De korte vorm (`/nldd-design`) blijft gelijk. Heb je de lange vorm ergens vastgelegd, bijvoorbeeld als `Skill(nldd:nldd-design-build)` in een permissieregel of in een hook, pas die dan aan: de zoekopdracht hieronder vindt ze.

### Kom je van een versie met één `nldd`-skill?

Waar er één skill `nldd` was, zijn er nu zes met een naam die zegt waar ze over gaan. Verwijs je ergens zelf naar de oude skillnaam, dan breekt dat, en de eerste twee zonder foutmelding:

1. in je eigen `CLAUDE.md`, `.claude/rules/*.md` of `AGENTS.md` ("gebruik de nldd skill"). Claude vindt hem niet en gaat verder zonder;
2. in subagent-definities (`.claude/agents/*.md`) en hooks die op de naam matchen;
3. in `Skill(nldd)` in permissieregels: die matcht niet meer, dus je krijgt een prompt waar je die eerder niet had;
4. in scripts of CI die `claude -p "/nldd ..."` aanroepen.

Eén zoekopdracht vindt ze:

```
rg -n '(^|[^-\w@])nldd([^-\w/]|$)' --glob '!node_modules' CLAUDE.md AGENTS.md .claude/
```

Hij slaat `@nldd/design-system` en de `nldd-*`-tags over. Wat hij ook vindt zijn `nldd:` (de oude lange vorm) en `nldd@nldd-plugins` (de oude installatie); voor beide staat hierboven wat je ermee doet.

Er blijft tot 1 maart 2027 een `nldd`-skill achter die niets doet dan doorverwijzen.

## Development setup

```bash
# Dependencies installeren
npm install

# De website met de documentatie starten
npm run www

# Open http://localhost:5173 voor de componenten en patronen
```

## Componenten

Een component zet je neer als een gewoon HTML-element, met attributen voor tekst, uiterlijk en gedrag:

```html
<nldd-button appearance="primary" text="Aanvraag indienen" type="submit"></nldd-button>

<nldd-button text="Opties" expandable>
  <nldd-menu slot="popup">
    <nldd-menu-item text="Bewerken" icon="pencil"></nldd-menu-item>
    <nldd-menu-divider></nldd-menu-divider>
    <nldd-menu-item text="Verwijderen" icon="trash" destructive></nldd-menu-item>
  </nldd-menu>
</nldd-button>
```

Alle componenten, met hun attributen, slots en events, staan op de [website](https://design.digitaledienst.overheid.nl/componenten/). Dezelfde API staat als tekst in [`skills/nldd-design/reference.md`](./skills/nldd-design/reference.md), dat uit de code wordt gegenereerd en dus altijd klopt.

## Styling structuur

CSS variabelen zijn georganiseerd in vijf lagen:

| Laag | Prefix | Beschrijving |
| ---- | ------ | ------------ |
| **Primitives** | `--primitives-*` | Basis waarden (kleuren, spacing, typography) |
| **Semantics** | `--semantics-*` | Betekenisvolle variabelen (buttons, controls, surfaces) |
| **Context** | `--context-*` | Gedeelde variabelen voor communicatie tussen componenten |
| **Component** | `--components-{component}-*` | Waarden van één component die een thema moet kunnen zetten, met zijn tag zonder `nldd-` erin. Alleen dat component leest ze |
| **Local** | `--_{component}-*` | Interne variabelen van één component, met zijn tag zonder `nldd-` voorop (niet bedoeld voor extern gebruik) |

```css
/* Primitives — basis waarden. Een kleur draagt zijn licht- en donkerwaarde
   samen in één light-dark()-paar; de rest is een kale waarde. */
--primitives-color-lintblauw-100: light-dark(oklch(0.897 0.044 253.4), oklch(0.262 0.044 253.4));
--primitives-color-accent-100: var(--primitives-color-lintblauw-100);
--primitives-space-16: 16px;

/* Semantics — verwijzen naar primitives. light-dark() staat hier om per schema
   een ANDERE stap te kiezen, niet om een kleur te definiëren. */
--semantics-buttons-accent-filled-background-color: light-dark(var(--primitives-color-accent-750), var(--primitives-color-accent-650));
--semantics-controls-md-min-size: var(--primitives-space-44);

/* Context — communicatie tussen componenten */
--context-background-color: var(--semantics-surfaces-base-background-color);

/* Component — een waarde van één component die een thema zet. Een thema
   bereikt alleen :root, dus de waarde staat daar en niet in het component. */
--components-badge-accent-background-color: light-dark(var(--primitives-color-accent-750), var(--primitives-color-accent-650));

/* Local — intern binnen een component, in zijn :host. Wijst naar semantics
   of primitives, en draagt de naam van het component. */
/* nldd-lint-disable-next-line local-variable-no-override -- shows how a component names its own variable */
--_box-background-color: var(--semantics-surfaces-tinted-background-color);
/* nldd-lint-disable-next-line local-variable-no-override -- shows how a component names its own variable */
--_button-group-sm-gap: var(--primitives-space-6);
```

De kleurschalen worden gegenereerd en staan in `src/assets/styles/colors/`: `accent.generated.css` met de accentkleur van elk thema, en `neutral.generated.css` met het grijs van elk thema. De accent-laag wijst naar een van die accentkleuren, zodat één regel de huisstijlkleur van het hele systeem bepaalt. Gebruik in een app altijd `--primitives-color-neutral-*` voor grijs, want dat volgt het thema. Genereer je zelf tokens uit de schalen, importeer dan `@nldd/design-system/styles/colors/accent` en `@nldd/design-system/styles/colors/neutral`.

## Feedback en verzoeken

Mis je een component of wil je een wijziging voorstellen? [Maak een issue aan](https://github.com/NederlandseDigitaleDienst/design-system/issues).

## Lettertypes

Het designsysteem gebruikt drie lettertypes, met verschillende licenties:

- **Rijksoverheid Sans** (`RijksSansWeb`) — auteursrechtelijk beschermd door de Staat der Nederlanden. **Uitsluitend bedoeld voor publicaties van de Rijksoverheid** of partijen die in opdracht van de Rijksoverheid werken. Voor ander gebruik is voorafgaande schriftelijke toestemming vereist; neem contact op met de Rijksvoorlichtingsdienst. Geladen door `@nldd/design-system/styles`.
- **Inter** — vrij te gebruiken onder de [SIL Open Font License 1.1](https://openfontlicense.org), afgesteld op de x-hoogte van RijksSans. Voor alles wat RijksSans niet mag gebruiken: importeer `@nldd/design-system/styles/open-font` in plaats van `/styles`.
- **JetBrains Mono** (monospace) — vrij te gebruiken onder de [SIL Open Font License 1.1](https://openfontlicense.org). Geladen door allebei.

Kies je de stylesheets zelf, dan importeer je een lettertype los: `@nldd/design-system/styles/fonts/rijksoverheid`, `/inter` of `/jetbrains-mono`, naast `@nldd/design-system/styles/theme-base`. Dat bestand heeft elke app nodig: alle tokens, met lintblauw als standaardthema. Een ander thema laad je erbij.

Volledige licentie-informatie staat in [`NOTICES.md`](./NOTICES.md). Door de fontbestanden mee te leveren in deze repository wordt geen licentie verleend buiten het hierboven beschreven kader.

## Licentie (License)

Copyright © 2026 Staat der Nederlanden.

De broncode van dit designsysteem valt onder de **EUPL-1.2**. De volledige licentietekst staat in [`LICENSE`](./LICENSE).

De fontbestanden in `src/assets/fonts/`, het logo en de huisstijlelementen van de Rijksoverheid (zoals het lint en de huisstijlkleuren) vallen daar niet onder; die zijn uitsluitend bestemd voor de Rijksoverheid en partijen die in haar opdracht werken, zie [`NOTICES.md`](./NOTICES.md).

Verder horen bij dit project een [gedragscode](./docs/CODE_OF_CONDUCT.md), een [beveiligingsbeleid](./docs/SECURITY.md), een [bijdragegids](./docs/CONTRIBUTING.md), een [ondersteuningspagina](./docs/SUPPORT.md) en een beschrijving van [wie waarover beslist](./docs/PROJECT_GOVERNANCE.md).

## Waar het designsysteem draait

Publieke repositories van overheidsorganisaties die `@nldd/design-system` gebruiken, met de plek waar je het resultaat kunt bekijken. Een project staat hier als het de componenten of de tokens gebruikt en de broncode of de site voor iedereen te openen is. Ontbreekt jouw project? [Maak een issue aan](https://github.com/NederlandseDigitaleDienst/design-system/issues) of stuur een pull request op deze lijst.

![Lijngrafiek van het aantal projecten dat het NLDD Designsysteem gebruikt, per maand opgeteld. De cijfers staan in docs/usage/projects.json.](./docs/usage/chart.svg)

### Nederlandse Digitale Dienst

De [Nederlandse Digitale Dienst](https://digitaledienst.overheid.nl) is gestart met RegelRecht, Fundament en MijnOverheid Zakelijk. De broncode van Fundament en MijnOverheid Zakelijk staat in andere GitHub-organisaties dan die van de dienst.

#### RegelRecht

Alle frontends staan in [NederlandseDigitaleDienst/regelrecht](https://github.com/NederlandseDigitaleDienst/regelrecht).

| Wat | Live | Broncode |
| --- | ---- | -------- |
| Website en documentatie | [regelrecht.rijks.app](https://regelrecht.rijks.app) | [`docs/`](https://github.com/NederlandseDigitaleDienst/regelrecht/tree/main/docs) |
| Editor voor regelgeving | [editor.regelrecht.rijks.app](https://editor.regelrecht.rijks.app) | [`frontend/`](https://github.com/NederlandseDigitaleDienst/regelrecht/tree/main/frontend) |
| Demo-werkruimte | [demo.regelrecht.rijks.app](https://demo.regelrecht.rijks.app) | [`frontend-demo/`](https://github.com/NederlandseDigitaleDienst/regelrecht/tree/main/frontend-demo) |
| Wetgevingsproces | [lawmaking.regelrecht.rijks.app](https://lawmaking.regelrecht.rijks.app) | [`frontend-lawmaking/`](https://github.com/NederlandseDigitaleDienst/regelrecht/tree/main/frontend-lawmaking) |
| Proof-of-concepts | [poc.regelrecht.rijks.app](https://poc.regelrecht.rijks.app) | [`frontend-poc-portal/`](https://github.com/NederlandseDigitaleDienst/regelrecht/tree/main/frontend-poc-portal) en de andere `frontend-poc-*`-mappen |

#### Fundament

De soevereine overheidscloud. Alle frontends staan in [fundament-oss/fundament](https://github.com/fundament-oss/fundament).

| Wat | Live | Broncode |
| --- | ---- | -------- |
| Website en documentatie | [docs.fundament.projects.digilab.network](https://docs.fundament.projects.digilab.network) | [`docs-frontend/`](https://github.com/fundament-oss/fundament/tree/main/docs-frontend) |
| Console | [console.fundament.projects.digilab.network](https://console.fundament.projects.digilab.network) | [`console-frontend/`](https://github.com/fundament-oss/fundament/tree/main/console-frontend) |
| Marketplace voor plugins | [marketplace.fundament.projects.digilab.network](https://marketplace.fundament.projects.digilab.network) | [`marketplace-frontend/`](https://github.com/fundament-oss/fundament/tree/main/marketplace-frontend) |
| DCIM (datacenter infrastructure management) | geen publieke URL | [`dcim-frontend/`](https://github.com/fundament-oss/fundament/tree/main/dcim-frontend) |

#### MijnOverheid Zakelijk

| Wat | Live | Broncode |
| --- | ---- | -------- |
| Website: kleuren, iconen en favicon, en de presentaties | [mijnoverheidzakelijk.nl](https://mijnoverheidzakelijk.nl) | [MinBZK/moza-site](https://github.com/MinBZK/moza-site) |

#### De dienst zelf

| Wat | Live | Broncode |
| --- | ---- | -------- |
| Website van de Nederlandse Digitale Dienst | [digitaledienst.overheid.nl](https://digitaledienst.overheid.nl) | geen publieke repository |
| Website van het designsysteem | [design.digitaledienst.overheid.nl](https://design.digitaledienst.overheid.nl) | [`www/`](https://github.com/NederlandseDigitaleDienst/design-system/tree/main/www) |

#### Overige projecten

| Wat | Live | Broncode |
| --- | ---- | -------- |
| NeRDS, de Nederlandse Richtlijn Digitale Systemen | [nerds.digitaledienst.overheid.nl](https://nerds.digitaledienst.overheid.nl/) | [NederlandseDigitaleDienst/NeRDS](https://github.com/NederlandseDigitaleDienst/NeRDS) |
| Ruimte, een werkinstrument voor het samenstellen van een formatie | [nederlandsedigitaledienst.github.io/ruimte](https://nederlandsedigitaledienst.github.io/ruimte/) | [NederlandseDigitaleDienst/ruimte](https://github.com/NederlandseDigitaleDienst/ruimte) |
| loep, een experiment dat websites onderzoekt op toegankelijkheid | [toon.rijks.app/nldd/loep](https://toon.rijks.app/nldd/loep/) | [NederlandseDigitaleDienst/loep](https://github.com/NederlandseDigitaleDienst/loep) |

### Andere overheidsorganisaties

| Wat | Live | Broncode |
| --- | ---- | -------- |
| Bouwmeester, beheer van het beleidscorpus van BZK | [bouwmeester.rijks.app](https://bouwmeester.rijks.app) | [NederlandseDigitaleDienst/bouwmeester](https://github.com/NederlandseDigitaleDienst/bouwmeester) |
| ZAD, Zelfservice Applicatie Deployment | [zad.rijksapp.nl](https://zad.rijksapp.nl) | [RijksICTGilde/RIG-Cluster](https://github.com/RijksICTGilde/RIG-Cluster) |
| Wies, een overzicht van wie waar aan werkt | [wies.rijksorganisatieodi.nl](https://wies.rijksorganisatieodi.nl) (achter een login) | [RijksICTGilde/wies](https://github.com/RijksICTGilde/wies) |
| Lord of the Components, dat Jinja2-templates omzet naar NLDD-componenten | een bibliotheek, geen site | [RijksICTGilde/lord-of-the-components](https://github.com/RijksICTGilde/lord-of-the-components) |
| Invulhulpen, voor het invullen van een pre-scan, DPIA en IAMA | [invulhulpen.rijksapp.nl](https://invulhulpen.rijksapp.nl) | [MinBZK/par-dpia-form](https://github.com/MinBZK/par-dpia-form) |
| Digi Handboek, het handboek van het Digi Gilde | [digihandboek.rijks.app](https://digihandboek.rijks.app/) | [DigiGilde/handboek](https://github.com/DigiGilde/handboek) |
| Toon, waarmee overheidsorganisaties statische sites publiceren en delen (bèta) | [toon.rijks.app](https://toon.rijks.app/) | [DigiGilde/toon](https://github.com/DigiGilde/toon) |
| NDS Cloud, de architectuur van de soevereine overheidscloud | [architectuur.ndscloud.nl](https://architectuur.ndscloud.nl/) | [NDSCloud/nds-cloud-architectuur](https://code.overheid.nl/NDSCloud/nds-cloud-architectuur) |
| Begane Grond, een klikbare demo van een platform voor ontwikkelaars (proof of concept) | [bg.rijks.app](https://bg.rijks.app) | [MinBZK/begane-grond](https://github.com/MinBZK/begane-grond) |
| Hugo-theme voor websites in de stijl van de Rijksoverheid | een theme, met een [voorbeeldsite](https://toon.rijks.app/hugo-theme/rijksoverheid/) | [RijksICTGilde/hugo-theme-rijksoverheid](https://github.com/RijksICTGilde/hugo-theme-rijksoverheid) |
| Invulhulp voor AI-compliance-formulieren (proof of concept) | geen publieke URL | [MinFin-NL/invulhulp](https://github.com/MinFin-NL/invulhulp) |
| Dashboard van het Innovatieteam van Financiën, met de tools van het team | geen publieke URL | [MinFin-NL/innovatieteam](https://github.com/MinFin-NL/innovatieteam) |
| TekstOntleder, dat laat zien welke tekst in een document van een mens, van AI of uit een ander document komt | geen publieke URL | [MinFin-NL/TekstOntleder](https://github.com/MinFin-NL/TekstOntleder) |
| Regiekamer, een demo van een organisatie van AI-collega's | geen publieke URL | [MinFin-NL/regiekamer](https://github.com/MinFin-NL/regiekamer) |
| KasVisie, een dashboard voor kasprognoses (proof of concept) | geen publieke URL | [MinFin-NL/KasVisie](https://github.com/MinFin-NL/KasVisie) |

### Persoonlijke projecten

| Wat | Live | Broncode |
| --- | ---- | -------- |
| Waggle, een persoonlijk overzicht van je bewaarde Mattermost-berichten | [waggle.rijksapp.nl](https://waggle.rijksapp.nl) | [DigiGilde/waggle](https://github.com/DigiGilde/waggle) |
| Interoperabiliteits- en architectuurassessment op basis van NeRDS en andere kaders (proof of concept) | [toon.rijks.app/nldd/iea-assessment](https://toon.rijks.app/nldd/iea-assessment/) | [patrickknoester/NeRDS-IEA-assessment](https://github.com/patrickknoester/NeRDS-IEA-assessment) |
| Digipoolkaart, een kaart van de digitaliseringspools binnen de overheid | [michaela-tan.github.io/digipoolkaart](https://michaela-tan.github.io/digipoolkaart/) | [michaela-tan/digipoolkaart](https://github.com/michaela-tan/digipoolkaart) |

## Elke release een pull request

Een nieuwe versie kan als pull request in je repository komen: de versie, de fixes die zeker zijn en een lijst van wat er nog te doen is. Zet de action `upgrade` in een eigen workflow, of meld je openbare repository aan bij [de vloot](https://github.com/NederlandseDigitaleDienst/design-system-fleet), die de action voor je draait. Beide staan op [Upgraden](https://design.digitaledienst.overheid.nl/handleidingen/upgraden/).

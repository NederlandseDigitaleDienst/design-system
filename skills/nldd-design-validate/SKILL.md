---
name: nldd-design-validate
description: "Controleer code die @nldd/design-system gebruikt met nldd lint: verplichte attributen, onbekende tags, attributen, slots, waarden en iconen, en fouten in het samenspel van componenten. Draai dit nadat je nldd-* markup hebt geschreven of gewijzigd, en voordat je klaar zegt te zijn. Triggers: 'valideer', 'lint', 'klopt dit', 'controleer de nldd-componenten', 'nldd lint', een bevinding van de nldd-hook. Bouwen: nldd-design-build. Versie verhogen: nldd-design-upgrade."
metadata:
  type: reference
---

# Controleren met `nldd lint`

Deterministisch en zonder tokens, dus draai dit in plaats van zelf markup na te lopen.

## Werkwijze

```bash
npx @nldd/design-system lint --format json src/views/Aanvraag.vue
```

1. Draai `npx @nldd/design-system lint --fix`: dat lost op wat alleen een andere naam kreeg (tags, attributen, waarden, slots), in elk framework. Los daarna elke bevinding op. Je krijgt `rule`, `message`, de plek en vaak een goed voorbeeld.
2. Is dat niet genoeg: `npx @nldd/design-system explain <rule>`.
3. Draai opnieuw tot er geen `error` of `warn` meer staat.
4. Lees elke `hint`. Die laat niets falen, maar zegt hoe dit bij dit designsysteem bedoeld is: volg het patroon of de richtlijn waar `see` naar wijst, tenzij je een reden hebt.

| Wil je | Gebruik |
|---|---|
| Regels voor een component, vóór je het gebruikt | `npx @nldd/design-system rules --for nldd-toolbar` |
| Eén soort regels | `... lint --select a11y` of `--ignore copy`; groepen: `api`, `a11y`, `copy`, `structure`, `pattern`, `pure` |
| Controleren dat alles uit het designsysteem komt | `... lint --pure`: ook geen `class`, `style`, kale HTML of stylesheet van je app. Voor een project: `"rules": { "pure": "error" }` in `.nldd-lint.json`. Op broncode en op `dist`: de CSS van het designsysteem herkent hij ook gebundeld en geminificeerd, dus alleen de CSS van je app telt. Een melding over kale HTML? Kijk in de [referentie](../nldd-design/reference.md) bij het component eromheen onder "Plain HTML it styles": staat het element daar niet, dan is het opmaak van je app. Lit-templates in `.ts` en `.js` leest de linter alleen in een bestand dat je noemt (`... lint src/app.ts`). Wat een geëxporteerd component teruggeeft, beoordeelt hij in dat bestand: geeft het een `<p>` terug die een ander bestand in `nldd-rich-text` zet, dan krijg je een melding. Zet de `nldd-rich-text` dan in het component zelf |
| Een baseline die alleen kleiner wordt | `... lint --tighten-baseline`: verlaagt wat geaccepteerd is tot wat er nog staat, en voegt nooit iets toe. Een hernoemd bestand neemt zijn regels mee als er precies hetzelfde in staat; anders `... lint --update-baseline <pad>` |
| Beginnen in een project met honderden meldingen | `... lint --statistics`: telling per regel, grootste eerst |
| Een snippet checken zonder bestand | `... lint --stdin --filename snippet.html` |
| Vue, React, Astro, Angular, Django, Jinja, Go, htmx of gewone HTML | `... lint`: leest `.vue`, `.tsx`, `.jsx`, `.js`, `.astro`, `.html`, `.j2` en `.tmpl`. In `.js` leest hij JSX en Lit-templates; een geminificeerde bundel slaat hij over. Een `.mdx` of `.md` leest hij als je hem noemt, met de proza erbij. Een bestand met `nldd-*`-markup dat hij niet kan lezen, zoals `.svelte` of `.php`, meldt hij als `file-not-read`, ook in een scan van een map. Een onderdrukking in zo'n bestand leest hij niet, want hij leest het bestand niet; staat de tag alleen in commentaar, zet het bestand dan in `exclude` van `.nldd-lint.json` of accepteer de melding met `--update-baseline` |
| Tokens die niet bestaan | `... lint`: leest ook `.css`, `.scss`, `.less` en `<style>`-blokken, en meldt een `var(--semantics-…)` die er niet is (`token-not-found`) of een `--_*`-variabele van een component die je zelf zet (`local-variable-no-override`) |
| Bestanden en imports die niet in het pakket zitten | `... lint`: meldt een pad als `node_modules/@nldd/design-system/dist/css/form-section.css` of een import als `@nldd/design-system/styles/variables` als jouw versie die niet heeft (`package-path-not-found`), in elk soort bestand, ook een Dockerfile. Een pad dat code uit delen samenstelt, een CDN-adres zonder versie, een bestand dat je naar een eigen map kopieerde en een pad in documentatie ziet hij niet. In een `.json` kun je niet onderdrukken: accepteer de melding daar met `--update-baseline` |
| Een site die naar HTML bouwt (Astro, MkDocs, Hugo) | `... lint dist`: werkt voor elk framework en ziet hele pagina's. Bij Astro vult dat de bron aan: daar wijst een melding naar het `.astro`-bestand en werkt `--fix`. Scripts onder `dist`, `build`, `coverage`, `.next` en `.nuxt` leest hij niet, ook niet in een bronmap met die naam: in de chunks van een bundler staat de CSS van de componenten zelf |
| Een draaiende app, met wat een expressie of een variabele invult | `... lint --url http://localhost:5173 /aanvragen`: opent de pagina in een browser en leest wat daar staat, met dezelfde regels en dezelfde uitvoer. `--crawl` volgt de links van dezelfde site. Geen hints, geen `--fix`, geen `--pure`. Een pagina die niet laadt, laat de opdracht falen. Vraagt Playwright in je project |
| Zien wat een upgrade breekt | `npx @nldd/design-system@<doelversie> lint` op je huidige code; `--fix` lost de hernoemingen op |
| Zien wat een upgrade op het scherm verandert | `... compare <oude versie> <nieuwe versie> --out beelden`: een map met een gebouwde site of het adres van een draaiende, voor elk. Schrijft per pagina die verschilt een beeld met voor en na en een omlijning om wat veranderde |

De linter vraagt Node 20.19 of nieuwer. Staat het pakket niet in het project, pin dan de versie die je gebruikt: `npx @nldd/design-system@<versie> lint`. Zonder pin krijg je de nieuwste.

## Wat hij niet ziet

In broncode meldt hij alleen wat zeker fout is, per bestand. Een waarde die pas tijdens het draaien bestaat, of een kind uit een ander component, blijft buiten beeld. Met Vite vangt de browser dat tijdens het ontwikkelen op: dezelfde regels staan dan als `[nldd] ...` in de console. Angular en server-rendered apps hebben die laag niet; lint daar ook de HTML die ze opleveren, als je die hebt. Een tag in een string in `.js`, `.ts` of `.py`, zoals een inline Angular-template, leest hij alleen in die HTML.

Geen meldingen betekent dus niet dat het goed is. Bedoeling, koppenstructuur en de opbouw van een pagina beoordeel je zelf, met de patronen in [`nldd-design-build`](../nldd-design-build/SKILL.md).

## Past een regel niet?

Pas de code aan. Gaat de regel hier echt niet op, onderdruk hem dan met een reden:

```html
<!-- nldd-lint-disable-next-line list-item-no-other-children -- de rij wordt verderop vervangen -->
```

Past hij structureel niet, dan is dat een voorstel: zie [`nldd-design-contribute`](../nldd-design-contribute/SKILL.md).

## In een project opnemen

```bash
npx @nldd/design-system lint --update-baseline   # accepteer wat er staat; commit .nldd-lint-baseline.json
```

| Plek | Hoe |
|---|---|
| lint-staged | `{ "*.{html,j2,vue,tsx,jsx}": "nldd lint" }`, met `pure` aan ook `css` en `scss` |
| CI | `npx @nldd/design-system lint --format github` |
| pre-commit | Zie hieronder |

```yaml
- repo: local
  hooks:
    - id: nldd-lint
      name: nldd lint
      entry: nldd lint
      language: node
      additional_dependencies: ['@nldd/design-system@<versie>']
      files: \.(html|j2|vue|tsx|jsx)$
```

Configuratie is zelden nodig. Zo nodig, in `.nldd-lint.json`:

```json
{
  "exclude": ["src/legacy/"],
  "rules": { "table-needs-columns": "off" },
  "wrappers": { "NlddButton": "nldd-button" }
}
```

# HDR-014: Documentatie is Nederlands; code, UI en commits blijven Engels

- **Status:** implemented
- **Date:** 2026-10-30
- **Implementation:** 100
- **Type:** Harness Decision Record (HOW do we work)

## Besluit

De taal volgt het soort tekst.

**Nederlands:** alle documentatie die geen code is. Dat zijn de grootboekdocumenten en hun
registers, alle `CLAUDE.md`-bestanden, `.claude/rules`, de instructies van agents en skills,
de meldingen die een hook aan de agent geeft, en de overige documenten onder `docs/`.

**Engels:** code en de comments in code (scripts en hook-scripts horen daarbij), alle
UI-teksten van de app, commitberichten, `README.md`, `AGENTS.md` en de map `spikes/`.
`AGENTS.md` wordt door `next dev` zelf geschreven en teruggezet; een vertaling zou na de
volgende start weer verdwijnen.

Bestaande Engelstalige documenten worden vertaald. De inhoud van `docs/plan.md` wordt niet
vertaald maar overgezet naar het grootboek, en wordt dan meteen in het Nederlands geschreven.
De volgorde: eerst deze regel, dan de overzetting van het plan, dan de vertaalronde over wat
nog Engels is.

**Vertalen is geen nieuwe beslissing.** Een geïmplementeerd record verandert niet (HDR-001);
bij vertalen verandert alleen de taal, nooit het besluit, de status, de datum of het id. Niet
vertaald worden: keys in front matter en registers, id's, code-identifiers, kopteksten
waar een script of `docs/index.yml` naar verwijst, en de labels `Status`, `Date` en
`Implementation` bovenaan een record. Bestandsnamen van documenten volgen de taal van hun
inhoud: een Nederlands document krijgt een Nederlandse kebab-case naam, met het id-voorvoegsel
(`adr-003-`) ongewijzigd. Bestandsnamen waar gereedschap op steunt blijven Engels: `CLAUDE.md`,
`README.md`, `SKILL.md`, `index.yml`, de registerbestanden en de namen van agents en skills.

**Datums.** In lopende tekst staat een datum voluit als dag-maand-jaar: `13-10-2026`. Nooit
maand-dag, ook niet zonder jaar (`10-13`, `10/13`). Gestructureerde velden blijven `YYYY-MM-DD`:
het label `Date` van een record, en `datum` en de andere datumvelden in registers en front matter.
Bestaande ISO-datums in lopende tekst (`2026-10-13`) blijven staan.

## Waarom

**Kernprincipe:** de grens loopt langs het soort tekst, niet langs de map. Wat draait of
wordt uitgeleverd (code, comments, UI, commits) is Engels; wat kennis en afspraken draagt
(documentatie en instructies) is Nederlands.

De Engelse regel was een uitzondering op de standaard van het grootboek. De grootboek-skill en
de ARC-documenten waarop die rust zijn Nederlands, en de uitzondering moest op drie plekken
worden vastgelegd: de grootboekregel in de root-`CLAUDE.md`, de algemene taalregel daar, en
`docs/grootboek/CLAUDE.md`.

Het besluit om dat om te draaien is van Jarón, genomen op 2026-10-30, om twee redenen. Hij
wil de werkwijze van ARC volgen, en daarin is Nederlands de standaard. En hij gaat zelf over
op Nederlands in het gesprek met Claude, omdat hij zich daarin beter kan uitdrukken.

**Datums.** Maand-dag zonder jaar leest voor een Nederlandse lezer als Amerikaanse notatie, en
is dubbelzinnig: is `10-12` 12 oktober of 10 december? Jarón zag het op 11-12-2026 in
`docs/ios-stt-runs.md` ("gevonden 10-13") en koos dag-maand-jaar, de Nederlandse volgorde. De
gestructureerde velden blijven ISO, omdat `scripts/records.mjs` en `scripts/drift-signal.mjs` ze
zo lezen. Bestaande ISO-datums in lopende tekst blijven staan: ze zijn niet dubbelzinnig, want het
jaar staat vooraan, en omzetten zou ongeveer 110 bestanden raken, met registertekst vlak naast
velden die scripts lezen. Jarón koos voor laten staan.

## Voorgeschiedenis

De eerste versie van dit besluit liet bestaande bestandsnamen ongemoeid ("Bestaande bestandsnamen
blijven zoals ze zijn"). Op 2026-11-06 is dat herzien: de overgezette records hadden al
Nederlandse namen, de oudere records en specs hadden Engelse, en een vertaald document met een
Engelse bestandsnaam is inconsistent. ARC doet het ook zo (zijn voorbeeldbestanden heten
`hdr-009-livegang-checklists.md`). De oudere records en specs zijn hernoemd, hun titels vertaald
en de verwijzingen daarnaar bijgewerkt. Beslist door Jarón.

Tot versie 1.2 (11-12-2026) zei dit besluit niets over datums.

## Gevolgen

- **De vertaalronde is op 2026-11-07 afgerond.** De Engelse documenten zijn vertaald; de
  implementatie staat daarom op 100. Eén bewuste uitzondering: de prompttemplates
  `executor-prompt.md` en `reviewer-prompt.md` van de skill `stage-review` blijven Engels,
  omdat die skill zelf bepaalt dat prompts voor subagents Engels zijn.
- **Niets dwingt de taal af.** `docs:check` herkent geen taal. Een nieuw Engelstalig document
  valt alleen op in review. Een check bouwen we pas als dit zich herhaalt.
- **De labels blijven Engels.** `scripts/records.mjs` leest `- **Date:**` om HDR-012 af te
  dwingen. Een Nederlands label zou die controle stilletjes uitzetten. Wil je de labels toch
  vertalen, dan eerst de controle en haar test aanpassen.
- **De plan-overzetting begint in het Nederlands.** Records uit `docs/plan.md` worden direct in
  het Nederlands geschreven, zodat ze niet nog een keer vertaald hoeven te worden.
- **Drie leidende documenten wijzigen:** de root-`CLAUDE.md` (twee regels) en
  `docs/grootboek/CLAUDE.md` (één regel). De wijziging is vóór de commit aan Jarón getoond.
  De rest van die bestanden is in de vertaalronde vertaald.
- **Datums rechtgezet, en een regel erbij (versie 1.2).** De maand-dag-datums in 25 documenten
  onder `docs/` zijn op 11-12-2026 omgezet naar dag-maand-jaar; ze kwamen allemaal uit september
  en oktober 2026. De root-`CLAUDE.md` kreeg een bullet Datums, die vóór de commit aan Jarón is
  getoond. Dit besluit is de maatregel van het incidentpatroon `date-month-first`. Niets dwingt het
  af: `docs:check` herkent geen datumvorm in lopende tekst, en lopende tekst heeft nu twee vormen,
  ISO en dag-maand-jaar.

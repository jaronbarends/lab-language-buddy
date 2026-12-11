---
paths:
  - "src/components/**"
  - "src/app/**"
  - "src/lib/**"
  - "src/hooks/**"
---

# Huisstijl

De volledige huisstijl, met tabellen en verwijzingen naar de records, staat in
`docs/huisstijl.md`. Lees de sectie die je nodig hebt voordat je iets zichtbaars of een UI-tekst
toevoegt of wijzigt. De code wint: vind je een verschil tussen dat document en de code dat niet
onder § 9 (Afwijkingen) staat, meld het dan en los het niet stilletjes op.

**Visueel**

- Kleur alleen via een semantische of componenttoken uit `src/app/tokens/colors.css`, nooit een
  losse waarde. Een primitieve kleur alleen met een comment waarom.
- Elke kleur heeft een betekenis (§ 2): roze is actie en keuze, blauw de gebruiker, licht blauw
  info, rood een fout, geel het woord dat wordt voorgelezen. Past een element daar niet in, verzin
  dan geen kleur of token, maar zet het als open punt in je rapport.
- Typografie via de tokens: Baloo 2 (display) voor koppen, knoppen en taalnamen, Work Sans voor de
  rest. De basis is 18px; bubbels zijn medium op `--line-height-body-tight`.
- Diepte is de bevel, nooit een schaduw. Hoeken, randen en ruimte via de tokens (§ 4).
- Elke animatie krijgt een variant voor `prefers-reduced-motion: reduce`.
- Gebruik een bestaand component (§ 6). Een nieuwe variant of een nieuw component is een
  beslissing voor Jarón: zet het als open punt in je rapport in plaats van het te bouwen.
- Een icoon komt uit `src/components/ui/icons.tsx` en staat altijd naast tekst.

**Tekst in de UI** (Engels, § 8). Dit geldt voor tekst die de gebruiker ziet, niet voor
foutmeldingen in logs of voor ontwikkelaars.

- Sentence case. Een knop zegt met een werkwoord wat hij doet.
- Iets wat bezig is: een werkwoord op -ing met het teken `…` ("Listening…"). Een status past op
  één regel.
- Een foutmelding zegt wat er gebeurde, en waar het kan wat de gebruiker kan doen. Gewone woorden,
  geen foutcodes, samentrekkingen ("can't").
- De gebruiker is "you", de AI is "the AI". Leg niet uit dat je met een AI praat.

# HDR-039: De huisstijl is een leidend document, met regels die vanzelf laden

- **Status:** implemented
- **Date:** 2026-11-17
- **Implementation:** 100
- **Type:** Harness Decision Record (HOW do we work)

## Kernprincipe

Een builder volgt alleen wat in zijn context laadt. Een stijl die alleen in de code zit, moet
per component opnieuw worden afgeleid, en voor een nieuwe feature is er niets om van af te leiden.
Een document voor de mens en een korte regel die vanzelf laadt waar UI ontstaat, met de code als
waarheid, maakt de stijl overdraagbaar zonder een tweede bron te scheppen.

## Probleem

Jarón wil toekomstige features in dezelfde stijl bouwen. Die stijl stond verspreid:

- De tokens in `src/app/tokens/` (ADR-022, Design system overgenomen uit de bestaande app) zeggen
  welke waarden er zijn, niet waarvoor ze dienen.
- Een tiental records legt elk één stuk vast: knoppen (PDR-008, Knoppen), typografie (PDR-016,
  Typografie en iconen), contrast (PDR-017, Contrast en forced-colors: bewust geaccepteerd), de
  correctie (PDR-005, Hoe de correctie eruitziet) en meer. Een overzicht ontbrak.
- `src/components/CLAUDE.md` zei alleen "gebruik de tokens". De betekenis van de kleuren, welk
  component wanneer, en de schrijfstijl van UI-tekst stonden nergens.
- UI-tekst ontstaat ook buiten `src/components/`: foutmeldingen in `src/lib` en `src/hooks`, de
  titel en het manifest in `src/app`. Daar laadt die `CLAUDE.md` niet.
- Het oude Claude Design-project, dat nu naast de repo staat in `resources/oude-claude-designs/`,
  wijkt op punten af van de code: het nummert de kleurschalen andersom, heeft 16px als basis in
  plaats van 18px en maakt de live-stip blauw in plaats van roze.

Dit is geen incident (geen regel in het incidentregister).

## Besluit

- **`docs/huisstijl.md`** beschrijft karakter, kleur, typografie, vorm, beweging, componenten,
  iconen en schrijfstijl, plus een lijst afwijkingen. Het beschrijft wat er is, noemt tokens bij
  naam zonder hun waarden en verwijst voor het waarom naar de records.
- **De code wint.** Waar code en oud ontwerp verschillen, volgt de huisstijl de code. Waar de code
  het met zichzelf oneens is, staat het verschil als afwijking in § 9 en wordt het later apart
  hersteld, niet in deze branch.
- **Een leidend document.** `docs/huisstijl.md` staat op de lijst in de root-`CLAUDE.md` en in
  `.claude/hooks/leading-documents.json`, valt dus onder de communicatieplicht (HDR-006, Een hook
  herinnert de agent aan de communicatieplicht) en heeft als werkgebied `src/app/tokens`,
  `src/app/elements.css` en `src/components` (HDR-008, Een driftsignaal meldt wanneer de code die
  een leidend document beschrijft is doorgegroeid).
- **`.claude/rules/huisstijl.md`** draagt de korte regels voor builders en laadt bij werk in
  `src/components`, `src/app`, `src/lib` en `src/hooks`. `src/hooks` kwam erbij na de review van
  de pull request (11-12-2026): daar maakt de chat-driver de foutmelding die de gebruiker ziet.
  `src/components/CLAUDE.md` krijgt een verwijsregel; de contexttabel in de root-`CLAUDE.md`
  krijgt een rij.
- **Schrijfstijl hoort erbij**, maar alleen voor de tekst van de app zelf. Wat de AI zegt (PDR-007,
  Persona van de AI) en de uitleg in de correctie vallen erbuiten.

## Waarom

De keuzes van Jarón (2026-11-17):

- **Huisstijl betekent merk én ontwerpregels, voor mens én builder, met schrijfstijl.** Dat zijn
  twee lezers met verschillende behoeften: de mens wil overzicht en karakter, de builder een korte
  regel die hij niet kan missen. Eén document voor beide is te lang voor de context van een builder
  of te kaal voor de mens.
- **De code wint.** De code is wat op de iPhone getest en gereviewd is. Het oude ontwerp is een
  logboek van ontwerprondes; de uitkomsten zitten al in de code.
- **Een rules-bestand in plaats van een sectie in `src/components/CLAUDE.md`.** Alleen dan laden
  de regels overal waar UI-tekst en stijl ontstaan.
- **Leidend.** Builders volgen het document, dus een wijziging verandert alles wat erna gebouwd
  wordt. Zonder communicatieplicht kan een agent het ongemerkt bijwerken.
- **Afwijkingen apart herstellen.** Herstel raakt `src/` en vraagt een builder, een review en een
  test op de iPhone; dat hoort niet in een branch voor documentatie.

Afgewogen door de lead:

- **Geen waarden in het document.** De waarden staan in de CSS; een kopie zou weglopen.
- **`src/lib` en `src/hooks` niet in het werkgebied.** De meeste wijzigingen daar raken geen
  UI-tekst, en elke wijziging zou de huisstijl als achterstallig melden. Het rules-bestand laadt er
  wel.

## Grenzen

- **Meer reconciliatie.** Een pull request die `src/components`, de tokens of `elements.css` raakt,
  reconcileert nu ook de huisstijl (HDR-026, Een pull request die code in een werkgebied raakt,
  sluit met een reconciliatie). `src/components` viel al onder de reconciliatie via zijn eigen
  `CLAUDE.md` en de software-balans; het is één document meer in dezelfde DFT.
- **Drift in foutmeldingen wordt niet gesignaleerd**, omdat `src/lib` en `src/hooks` buiten het
  werkgebied vallen.
- **Het rules-bestand laadt ook bij bestanden in `src/lib` en `src/hooks` zonder UI-tekst**; dat
  kost een paar dozijn regels context.
- **Het karakter (§ 1) is afgeleid** uit de ontwerprondes en de code, niet door Jarón geformuleerd.
  Het document stond op `concept` tot Jarón het accepteerde; dat deed hij op 2026-12-11, waarna
  het op `v1` ging en de wijzigingen in beide `CLAUDE.md`'s erbij kwamen.
- **Niet getest** of een verse builder de regels vanzelf krijgt en volgt.
- **Een visuele weergave volgt later**, apart: eerst een stijlgids in de app (alleen in
  development), daarna een spike met Figma. Dat valt buiten dit besluit.

Verwant: HDR-018 (Contextlagen en een drift-check voor de documentatie)

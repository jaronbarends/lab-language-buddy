# DFT-010: Reconciliatie na ADR-032 — het besluit was nog niet geland

- **Status:** resolved
- **Date:** 2026-12-14
- **Trigger:** de reconciliatie per pull request (HDR-026, Een pull request die code in een
  werkgebied raakt, sluit met een reconciliatie) voor de branch `ios-stt-second-turn`. Eén commit,
  `a8bf29a`, raakt `src/components` en `src/hooks`: het werkgebied van de software-balans, van
  `docs/huisstijl.md` en van `src/components/CLAUDE.md`. Het besluit staat in ADR-032 (Reply
  ontgrendelt audio alleen bij afkappen).

Kosten: niet gemeten. Jarón wilde zonder meting doorwerken.

## SOLL vs IST

**SOLL:** `docs/grootboek/software-architectuur.md`, `docs/huisstijl.md` en
`src/components/CLAUDE.md` zoals ze op `a8bf29a` staan, alle drie helemaal gelezen.
**IST:** de code op `a8bf29a`. Sinds de vorige reconciliatie van de balans (DFT-009, Reconciliatie
na de gedeelde STT-lifecycle-helper, op `5a9e058`) en van `src/components/CLAUDE.md` (DFT-008,
Reconciliatie na Enter en Escape in het bewerkvak, op `b66a147`) veranderden in die werkgebieden
drie bestanden. `docs/huisstijl.md` was nog nooit gereconcilieerd; sinds het werd toegevoegd
(`1b5caeb`) raakte alleen deze commit zijn werkgebied.

- `idle-controls.tsx`: `handleReply` roept `unlockAudio()` alleen nog aan vanuit `aiSpeaking`.
  Vanuit `awaitingUser`, ook als de knop "Start conversation" heet, opent Reply alleen de
  microfoon. De dispatch van `LISTENING_STARTED` is ongewijzigd.
- `use-audio-playback.ts` en `error-controls.tsx`: alleen commentaar.

**Bevinding: niets onwaar, maar twee plekken noemen het nieuwe besluit niet.**

### Bevinding 1 (laag): de balans wijst voor het iPhone-probleem alleen naar ADR-010

§ 4 zegt: "Het afspelen wordt iets vóór het einde van de audio afgekapt, vanwege een probleem dat
op de iPhone is waargenomen (oorzaak onbekend; JNL-004 (Openstaande kwesties), K9; mitigatie in
ADR-010 (Native engine op iPhone: herstart en twee mitigaties))." Dat blijft waar: ADR-032 laat
de vroege pauze staan. Maar dit is de enige plek in de balans die het probleem uit K9 en de
maatregelen ertegen noemt. ADR-032 is een tweede maatregel tegen hetzelfde probleem en stond er
niet, net als zijn principe dat rond het openen van de microfoon geen audio vanzelf mag eindigen.

### Bevinding 2 (laag): de lijst met bewuste keuzes in `src/components/CLAUDE.md` mist ADR-032

Regel 17–18 somt keuzes op die willekeurig lijken en bewust zijn, met hun records. Een `if` om
`unlockAudio()` in `IdleControls` is precies zo'n keuze, en ADR-031 (De AI-bubbel blijft één
element, van wachten tot antwoord) kwam op dezelfde manier in die lijst. Formeel dekt "en, voor
de rest, `docs/index.yml`" het, dus onwaar is de lijst niet.

### Wat klopt, met bewijs

- **Balans, § 3, de rij Leaf controls:** wie dispatcht, is niet veranderd. `IdleControls`
  dispatcht nog `LISTENING_STARTED`.
- **Balans, overige secties:** geen route, geen state, geen key en geen omgeving geraakt.
- **`docs/huisstijl.md`:** "Start conversation" en "Reply" zijn daar voorbeelden van labels, en
  die labels zijn niet veranderd. § 5, de stip die pulseert zolang de microfoon live is, blijft
  waar. Het document gaat niet over geluid of het ontgrendelen van audio.
- **`src/components/CLAUDE.md`, regel 16:** "De Safari/iPhone-regels in
  `.claude/rules/safari-ios.md` gelden voor alles hier" blijft waar.

### Terzijde: de Safari-regel voor builders

Regel 2 van `.claude/rules/safari-ios.md` zegt: ontgrendel audio "in elke handler van een gesture
(klik of toets) die tot afspelen kan leiden". Reply leidt via Send uiteindelijk tot afspelen, dus
een builder kan de regel lezen als een opdracht om het clipje terug te zetten. Het bestand is geen
leidend document en valt buiten de toets van HDR-026, maar het is de plek waar een builder zo'n
wijziging zou beginnen.

## Patroon

Na vijf reconciliaties op rij zonder drift (DFT-005 tot en met DFT-009) is dit de eerste met
bevindingen, en ze zijn van een andere soort. De code spreekt geen document tegen; een nieuw ADR
was nog niet geland op de plekken waar zijn verwante besluiten al staan. Bij ADR-031 gebeurde dat
landen tegelijk met het boeken: de balans en de lijst in `src/components/CLAUDE.md` gingen mee.
Hier waren de aanvullingen in dezelfde sessie voorgesteld, maar ze wachtten op Jaróns akkoord
(communicatieplicht) toen de code werd gecommit. De reconciliatie ving ze op. Eén geval, geen
patroon.

## Besluiten

1. **Balans, § 4:** één zin toegevoegd na de verwijzing naar ADR-010. Reply start het stille
   ontgrendelclipje alleen als hij de AI afkapt, omdat rond het openen van de microfoon geen audio
   vanzelf mag eindigen (ADR-032). Door Jarón goedgekeurd op 14-12-2026.
2. **`src/components/CLAUDE.md`:** "Reply die alleen bij afkappen audio ontgrendelt" toegevoegd
   aan de lijst met bewuste keuzes, en ADR-032 aan de records erachter. Door Jarón goedgekeurd op
   14-12-2026.
3. **`.claude/rules/safari-ios.md`, regel 2:** een uitzondering voor Reply vanuit `awaitingUser`,
   met ADR-032. Door Jarón goedgekeurd op 14-12-2026.
4. **Deze DFT is `resolved`**, met de drie documenten onder `documenten` en `getoetst-tegen:
   a8bf29a`. De commit die deze DFT boekt, raakt behalve `docs/` en `.claude/` alleen
   `src/components/CLAUDE.md`, en dat is documentatie, geen code. Het driftsignaal hoort daarna
   stil te zijn.
5. **Het tijdelijke kostenblok in `docs/grootboek/CLAUDE.md` liep tot en met deze DFT.** De
   heroverweging uit HDR-026 is een eigen beslispunt voor Jarón en zit niet in deze pull request.

Verwant: ADR-032 (Reply ontgrendelt audio alleen bij afkappen)
Verwant: DFT-009 (Reconciliatie na de gedeelde STT-lifecycle-helper — geen drift)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)

# DFT-016: Reconciliatie na PDR-024 — een hook die niets dispatcht, en geluid in de huisstijl

- **Status:** resolved
- **Date:** 2026-12-29
- **Trigger:** reconciliatie per pull request (HDR-026, Een pull request die code in een werkgebied
  raakt, sluit met een reconciliatie) voor de branch `mic-ready-sound`. Commit `f9d168d` voegt
  `src/lib/mic-ready-chime.ts` en `src/hooks/use-mic-ready-chime.ts` toe en wijzigt
  `src/hooks/use-audio-playback.ts` en `src/components/language-buddy.tsx`. `npm run docs:drift`
  noemde vier leidende documenten: de balans, de huisstijl, `src/components/CLAUDE.md` en
  `src/lib/CLAUDE.md`.

## SOLL vs IST

**SOLL:** de vier documenten zoals ze op `main` stonden (`6dd186b`).
**IST:** de code op `f9d168d`. Zodra de microfoon in een beurt luistert, speelt een nieuwe effect
hook (`useMicReadyChime`) een geluid van 210 ms af op het gedeelde audio-element
(`playMicReadyChime` in `use-audio-playback.ts`). Het geluid wordt gemaakt in een pure module
(`createMicReadyChimeDataUri` in `src/lib/mic-ready-chime.ts`). De hook dispatcht niets (PDR-024,
Een geluid als de microfoon klaar is).

**Bevinding 1, laag: de balans zei dat elke effect hook resultaten dispatcht.** § 3, de rij Effect
hooks, zei: "Elk reageert op een beurtstatus en dispatcht resultaten." De nieuwe hook reageert op
de beurtstatus maar dispatcht niets. De rij noemt nu het geluid als aspect, zegt "op dat geluid na
dispatcht elk zijn resultaten", en verwijst naar PDR-024.

**Landing, geen correctie.**
- **Balans § 4.** De zin dat er rond het openen van de microfoon geen audio vanzelf mag eindigen
  (ADR-032, Reply ontgrendelt audio alleen bij afkappen) klopt nog, maar lijkt te botsen met het
  nieuwe geluid. Er staat nu achter dat het geluid pas eindigt nadat de microfoon opneemt, en dat
  het op een iPhone met ElevenLabs en Deepgram is getest.
- **Huisstijl § 5.** Er stond niets over geluid. De sectie heet nu "Beweging en geluid" en heeft een
  alinea over het enige eigen geluid van de app, en over hoe een nieuw geluid wordt besloten en
  getest. Het geluid staat bij § 5 en niet in een eigen sectie, omdat een eigen sectie § 6 tot en
  met § 9 zou vernummeren, en die nummers worden elders aangehaald: in de leeswijzer en de
  inleiding van de huisstijl zelf, in `.claude/rules/huisstijl.md` (§ 6, § 8, § 9) en in de
  registernotitie van PDR-023 (§ 8).

Jarón keurde de teksten voor de balans en de huisstijl op 29-12-2026 goed, volgens de
communicatieplicht voor leidende documenten.

**Geen drift, helemaal gelezen.**
- `src/components/CLAUDE.md`: `language-buddy.tsx` bezit de reducer, rendert per phase en geeft
  state als props door, en alleen de leaf controls dispatchen. Dat klopt nog: de nieuwe hook wordt
  in `LanguageBuddy` gekoppeld en dispatcht niets.
- `src/lib/CLAUDE.md`: niets daarin gaat over een pure helper als deze, en niets klopt niet meer.
- De rest van de balans en de huisstijl: nagelopen op audio, geluid, hooks en de microfoon. Verder
  niets dat niet meer klopt.

**Records in dezelfde pull request.** PDR-024 staat op `implemented`, met de tests van Jarón
(ElevenLabs en Deepgram op de iPhone, en desktop). ADR-032 kreeg een aanvulling (versie 1.1): het
startpiepje is getest, ook met Deepgram, en de regel voor audio die eindigt terwijl de microfoon
nog opengaat, blijft staan. K15 in JNL-004 (Openstaande kwesties) staat op besloten.

## Patroon

Eén geval. Een zin die een eigenschap aan een hele groep toeschrijft ("elk … dispatcht") raakt
achter zodra er een lid bij komt dat anders werkt. In het DFT-register staat geen eerdere drift
over de beschrijving van de effect hooks (doorzocht op "dispatcht" en "effect hook": geen
treffers). Geen maatregel nodig.

## Besluiten

1. **Deze DFT is `resolved`**, met de vier documenten onder `documenten` en
   `getoetst-tegen: f9d168d`. Het driftsignaal hoort daarna voor alle vier stil te zijn.
2. **De balans (§ 3 en § 4) en de huisstijl (§ 5) zijn in dezelfde pull request bijgewerkt**, met
   akkoord van Jarón.
3. **Geen kostenregel.** Het tijdelijke kostenblok liep tot en met DFT-010.

Verwant: DFT-014 (Reconciliatie na ADR-034 — geen drift; de balans krijgt de verbindingsvolgorde)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)
Verwant: PDR-024 (Een geluid als de microfoon klaar is)

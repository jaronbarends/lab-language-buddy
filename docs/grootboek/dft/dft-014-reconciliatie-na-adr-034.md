# DFT-014: Reconciliatie na ADR-034 — geen drift; de balans krijgt de verbindingsvolgorde

- **Status:** resolved
- **Date:** 2026-12-29
- **Trigger:** reconciliatie per pull request (HDR-026, Een pull request die code in een werkgebied
  raakt, sluit met een reconciliatie) voor de branch `elevenlabs-parallel-connect`. Commit
  `ca9f6ed` wijzigt `src/lib/stt/elevenlabs.ts`, dat in het werkgebied van de balans en van
  `src/lib/CLAUDE.md` valt. `npm run docs:drift` noemde die twee.

## SOLL vs IST

**SOLL:** `docs/grootboek/software-architectuur.md` en `src/lib/CLAUDE.md` zoals ze op `main`
stonden (`8734790`).
**IST:** de code op `ca9f6ed`. De ElevenLabs-provider haalt het token op en opent de socket terwijl
de microfoon opengaat (`connect`, `fetchTokenAndOpenSocket`). De audio loopt pas als de stream er is
en `session_started` binnen is (`startStreamingAudio`), en de connect-timer start na
`getUserMedia`. Meldingen, teardown en het vrijgeven van een late stream zijn gelijk gebleven
(ADR-034, STT verbindt terwijl de microfoon opengaat).

**Bevindingen: geen drift.** Beide documenten helemaal gelezen.

- De balans noemt de verbindingsvolgorde nergens. Wat hij over STT zegt, klopt nog: § 1 punt 2
  (een kortlevend token uit een van onze routes), § 2 (de WebSocket met token), § 3 (de rijen
  STT-registry en tokenroutes), § 4 ("start (native, of token + WebSocket)" en de 0,1 tot 0,25 s
  voor de check per call), § 6 (het eenmalige token als queryparameter) en § 9 (een sessie van
  hooguit 120 s).
- `src/lib/CLAUDE.md` zegt dat Deepgram en ElevenLabs rechtstreeks worden aangeroepen met een
  kortlevend token uit onze eigen route. Dat klopt nog; over de volgorde zegt het niets.

**Landing, geen correctie.** ADR-034 landt in de rij STT-registry en -providers van § 3, met een
zin over de verbindingsvolgorde en ADR-034 in de kolom met beslissingen, plus een regel in de
notitie van de front matter. Jarón keurde de tekst op 29-12-2026 goed, volgens de
communicatieplicht voor leidende documenten. `src/lib/CLAUDE.md` blijft ongewijzigd: de regel
geldt alleen voor een provider met token en socket, en wie Deepgram omzet, vindt hem via ADR-034 en
ADR-012 (ElevenLabs Scribe-provider), die er sinds deze pull request naar verwijst.

**Records in dezelfde pull request.** ADR-034 staat op `implemented`, met de gemeten uitkomst. De
schatting van 0,8 tot 0,9 s bleek op de iPhone ~1,07 s te zijn; dat staat in het record en hoort
niet bij de drift van een leidend document. ADR-012 kreeg bij "Nog open" een verwijzing naar
ADR-034 (versie 1.2). K15 in JNL-004 (Openstaande kwesties) kreeg de uitkomst en een nieuwe
richting: het token van tevoren ophalen.

## Patroon

Geen. De balans beschrijft componenten en hun verantwoordelijkheden, niet de volgorde binnen een
provider, dus een wijziging van die volgorde is geen drift. Het DFT-register heeft geen eerdere
drift door een verbindingsvolgorde (doorzocht op "volgorde" en "connect": geen treffers).

## Besluiten

1. **Deze DFT is `resolved`**, met beide documenten onder `documenten` en
   `getoetst-tegen: ca9f6ed`. Het driftsignaal hoort daarna voor beide stil te zijn.
2. **§ 3 van de balans is in dezelfde pull request bijgewerkt**, met akkoord van Jarón.
3. **Geen kostenregel.** Het tijdelijke kostenblok liep tot en met DFT-010.

Verwant: DFT-013 (Reconciliatie na de landing van ADR-033 en PDR-023 — de balans beschreef een app
voor één persoon)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)
Verwant: ADR-034 (STT verbindt terwijl de microfoon opengaat)

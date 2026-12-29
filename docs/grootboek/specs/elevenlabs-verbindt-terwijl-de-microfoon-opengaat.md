---
titel: "ElevenLabs verbindt terwijl de microfoon opengaat"
type: spec
soort: bouwplan
status: concept
datum: 29 december 2026
auteurs: Jarón, Mama Claude
---

# ElevenLabs verbindt terwijl de microfoon opengaat

**Waar het om gaat.** Na een tik op Reply wacht je op een iPhone ongeveer 1,6 s tot de microfoon
luistert. Daardoor begin je soms te praten voordat hij klaar is, en moet je naar het scherm blijven
kijken tot het stipje er is. De meting liet zien waar dat wachten zit: in drie stappen die
**achter elkaar** lopen, terwijl twee ervan niet op de eerste hoeven te wachten. Met deze wijziging
halen we het token en openen we de socket **tegelijk** met de microfoon. Het wachten is dan zo lang
als de langste weg, naar schatting 0,8 tot 0,9 s. Wat je ziet en hoort, verandert niet. Het waarom
en de afgevallen opties staan in ADR-034 (STT verbindt terwijl de microfoon opengaat). Wat er
daarna met de rest van het wachten gebeurt, een geluid of de microfoon eerder openen, staat open
in JNL-004 (Openstaande kwesties), K15. Dit document is het bouwplan en vervalt na oplevering.

## De meting

Gemeten op 29-12-2026 op Jaróns iPhone met ElevenLabs, via ngrok op de dev server, met het
meetpaneel van de branch `spike-mic-ready-timing`. Het zijn beurten #2 tot en met #7: drie na een
uitgesproken AI, twee waarin Reply de AI afkapte en één waarin Jarón het gesprek begon. #1 viel af,
omdat de toestemmingsvraag daar in de microfoonstap zat (2366 ms).

| Stap | Bereik | Gemiddeld | Aandeel |
|---|---|---|---|
| microfoon (`getUserMedia`) | 624–943 ms | ~800 ms | ~48% |
| token (onze route) | 395–593 ms | ~520 ms | ~32% |
| socket open (handshake met ElevenLabs) | 257–319 ms | ~290 ms | ~17% |
| de rest (effect, `session_started`, worklet, `resume`) | | ~40 ms | ~3% |
| **totaal** | 1517–1794 ms | **~1,6 s** | |

Twee voorbehouden. Via ngrok loopt de tokenaanvraag langs Jaróns pc, dus in productie wijkt
`token` af, maar niet bekend is welke kant op (geen omweg, wel mogelijk een koude start van
Vercel). En de dev server draait React in dev-modus; dat zit alleen in de eerste paar
milliseconden. Alle zeven beurten namen op, ook beurt 2 en 3 na een uitgesproken AI met echte TTS
(Azure).

## Wat er verandert

```
Nu:      tik ─ microfoon ───────── token ─────── socket ──── sessie ─ audio     ≈ 1,6 s

Straks:  tik ─ microfoon ──────────────────────────┐
             ─ token ─────── socket ──── sessie ───┴─ audio                    ≈ 0,8–0,9 s
```

Alles gebeurt in [elevenlabs.ts](../../../src/lib/stt/elevenlabs.ts).

- **Het token** wordt opgehaald zodra de provider start, tegelijk met `getUserMedia`. Het blijft
  afbreekbaar via de bestaande `tokenRequest`.
- **De socket** opent zodra het token er is, ook als de microfoon nog niet klaar is.
- **De audio** gaat lopen als allebei klaar zijn: de stream is er en `session_started` is binnen.
  Wat het laatst komt, start `startStreamingAudio`. De vlag `streamingAudioHasStarted` blijft het
  dubbel starten bewaken (ADR-012).
- **De connect-timer** start zoals nu na `getUserMedia`, zodat de toestemmingsvraag niet meetelt.
  Vanaf daar bewaakt hij wat nog loopt: het token, de socket en de sessie.
- **Fouten.** Wat het eerst misgaat, bepaalt de melding, en er komt er hooguit één
  (`createLifecycle`). Weiger je de microfoon terwijl het token nog onderweg is, dan zie je de
  melding over de geweigerde microfoon, niet een verbindingsfout. Mislukt het token of de socket
  terwijl de toestemmingsvraag nog openstaat, dan zie je de verbindingsfout of de weigering
  (ADR-033), en wordt de stream die daarna nog binnenkomt, vrijgegeven via het pad dat er al is
  ("the stream arrived late").
- **Stoppen** (Send, Edit, Cancel, een fout) gaat zoals nu: `teardown` breekt het token af, sluit
  de socket en geeft de stream vrij, in welke volgorde de stappen ook stonden.

## Het randgeval, geaccepteerd

ElevenLabs sluit een socket die geen audio krijgt: "If you stop sending audio, no keepalives are
sent, and the server closes the connection after 15 seconds", en dat is niet in te stellen. Met
deze wijziging staat de socket open voordat de microfoon klaar is. Duurt de toestemmingsvraag van
iOS langer dan ongeveer 15 s, dan sluit ElevenLabs de socket en zie je de bestaande foutmelding
"connection failed", met Try again. Dat kan alleen in de eerste beurt na het herladen, en alleen
als de microfoon voor de site op "Vraag" staat. Er komt geen reconnect: dat is complexiteit voor
iets wat bijna nooit gebeurt, en Try again is er al.

## Wat je verder moet weten

- **Tokens tellen vaker.** Mislukt de microfoon, of tik je op Cancel terwijl er nog "Preparing
  mic…" staat, dan is er nu al een token opgehaald. Dat telt mee voor de daglimiet van de link
  (ADR-033), en gaat af van hetzelfde gratis tegoed van ElevenLabs. Vroeger werd in die gevallen
  geen token opgehaald.
- **De maximale opnameduur** van 120 s per token
  ([route.ts](../../../src/app/api/stt/elevenlabs-token/route.ts)) begint mogelijk iets eerder te
  lopen, als de klok bij het openen van de sessie start. Dat scheelt hooguit het verschil tussen
  de sessie en de microfoon, nu ongeveer nul. Niet nagegaan.
- **Deepgram blijft voorlopig achter elkaar verbinden.** De twee providers lopen hier uiteen tot
  Deepgram volgt; dat volgt mogelijk direct (ADR-034).
- **Bestandsgrootte.** `elevenlabs.ts` staat op 373 regels, met een plafond van 400 in
  `docs/code-architectuur-register.json`. De wijziging hoort in hetzelfde bestand: het is één
  levenscyclus van één verbinding (code-architectuur.md §2.2). Komt het bestand boven de 400, dan
  stopt de builder en meldt hij het. Het plafond ophogen is een registerbeslissing van Jarón.

## Meten na de bouw

Combineer de bouwbranch lokaal met de meetcode (`ad3e2e7` op `spike-mic-ready-timing`), zonder de
meetcode te pushen. Het paneel moet dan **tijden vanaf de tik** tonen in plaats van verschillen
tussen opeenvolgende stappen: de stappen lopen niet meer op volgorde, dus een verschil tussen
token en microfoon kan negatief worden. Draai dezelfde runs als op 29-12-2026: drie beurten na een
uitgesproken AI, twee keer afkappen en één opening, op de iPhone. Vergelijk het totaal.

## Klaar wanneer (test door Jarón)

Op de iPhone en op desktop:

- Beurten na een uitgesproken AI, na afkappen en bij de opening nemen op. Het transcript
  verschijnt en Send werkt.
- Het totaal op het meetpaneel ligt duidelijk onder de 1,6 s van 29-12-2026; de verwachting is 0,8
  tot 0,9 s.
- Eerste beurt na het herladen: de toestemmingsvraag verschijnt, je kiest Sta toe en de beurt
  neemt op. Kies je Weiger, dan zie je de melding over de geweigerde microfoon, geen
  verbindingsfout.
- Cancel terwijl er "Preparing mic…" staat: geen foutmelding, en de volgende Reply werkt.
- Optioneel: laat de toestemmingsvraag langer dan 15 s staan. Je ziet "connection failed", en Try
  again werkt.

Niet te testen zonder een codewijziging: een weigering van de tokenroute (de daglimiet) terwijl de
toestemmingsvraag nog openstaat.

## Uitkomst (29-12-2026)

Gebouwd in `ca9f6ed`, gemeten op de lokale branch `measure-parallel-connect` (`a3e595d`). Alle
beurten namen op, Cancel tijdens het openen gaf geen fout en het randgeval van 15 s gaf de
verbindingsfout met een werkende Try again. Weigeren heeft Jarón overgeslagen, omdat het opnieuw
geven van toestemming in Safari eerder problemen gaf.

Op de iPhone ging het wachten van ~1,65 s naar **~1,07 s** (877 tot 1270 ms), niet naar de
geschatte 0,8 tot 0,9 s. Het token werd telkens in dezelfde milliseconde als de microfoon
afgehandeld, dus de socket opende nog steeds daarna. De hypothese daarover staat in ADR-034 (De
uitkomst). Op desktop: 0,6 tot 0,86 s, vooral token en socket. Wat er nog te winnen valt (het token
van tevoren ophalen) staat in K15.

## Bronnen

**Het denkwerk**
- `docs/grootboek/adr/adr-034-stt-verbindt-terwijl-de-microfoon-opengaat.md`: het besluit, het
  principe en wat afviel.
- `docs/grootboek/journaal/jnl-004-openstaande-kwesties.md`, K15: Jaróns twee redenen, de
  richtingen voor de rest van het wachten (geluid, microfoon eerder openen); K6: bufferen bij
  Deepgram, geparkeerd; K9: de iPhone-problemen rond het openen van de microfoon.
- `docs/grootboek/pdr/pdr-018-geen-open-microfoonmodus.md` en
  `docs/grootboek/adr/adr-032-reply-ontgrendelt-audio-alleen-bij-afkappen.md`: waarom de microfoon
  eerder openen niet de eerste stap werd.
- ElevenLabs, "Keeping the connection alive during silence":
  https://elevenlabs.io/docs/eleven-api/guides/how-to/speech-to-text/realtime/transcripts-and-commit-strategies
  (de regel van 15 s, gelezen op 29-12-2026).

**De realisatie**
- `src/lib/stt/elevenlabs.ts`: `connect`, `fetchTokenAndOpenSocket`, `openSocket`,
  `startStreamingAudio`, `teardown`. Een bouwkeuze die niet in dit plan stond: zonder
  `AudioContext` wordt geen token opgehaald, zodat de melding blijft wat ze was en er geen token
  wordt geteld (comment bovenaan `connect`).
- `src/lib/stt/lifecycle.ts`: één melding per fout, `stop()` bij een late stream.
- `src/app/api/stt/elevenlabs-token/route.ts`: de telling (ADR-033) en de maximale sessieduur.
- Branch `spike-mic-ready-timing`, commit `ad3e2e7`: het meetpaneel (`src/lib/stt/mic-timing.ts`,
  `src/components/dev/mic-timing-panel.tsx`). Gaat niet naar `main`.

**De plek in het systeem**
- `docs/grootboek/adr/adr-012-elevenlabs-scribe-provider.md`: de provider; scope B (de
  connect-volgorde, het token en de timer) stond daar nog open.
- `docs/grootboek/software-architectuur.md`, de rij STT-registry en -providers: waar ADR-034 landt.
- `docs/code-architectuur-register.json`: het plafond van `elevenlabs.ts`.

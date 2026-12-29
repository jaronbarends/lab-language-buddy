---
titel: "Een geluid als de microfoon klaar is"
type: spec
soort: bouwplan
status: concept
datum: 29 december 2026
auteurs: Jarón, Mama Claude
---

# Een geluid als de microfoon klaar is

**Waar het om gaat.** Na een tik op Reply wacht je op een iPhone ongeveer een seconde voordat de
microfoon luistert. Daardoor begin je soms te vroeg te praten, en moet je naar het scherm kijken
tot het stipje er is. Met deze feature klinkt er op het moment dat het stipje verschijnt een kort,
stijgend geluid: nu kun je praten. Het waarom, en wat afviel, staat in PDR-024 (Een geluid als de
microfoon klaar is). Dit document is het bouwplan en vervalt na oplevering.

## Wat je hoort

- **Het geluid:** twee korte, stijgende noten, een kwint (660 Hz, dan 990 Hz), samen 210 ms. Het is
  variant 2 uit de spike, op de iPhone op het gehoor gekozen door Jarón.
- **Wanneer:** zodra `microphoneIsLive` in een beurt `true` wordt (`MICROPHONE_STARTED`), dus
  tegelijk met het stipje. Elke keer dat je opnieuw gaat luisteren, ook na Cancel, klinkt het weer.
  Bij de native engine is dat alleen de eerste sessie van een beurt, net als het stipje.
- **Altijd aan**, voor iedereen, zonder instelling.
- **Het speelt tot het einde.** Er komt geen vroege pauze.
- **Geen geluid bij een mislukte microfoon.** Dat blijft de foutmelding.
- **Elke STT-provider.** Alleen met ElevenLabs getest; Deepgram test je bij de oplevering.

### Het geluid precies

Neem het letterlijk over uit de spike, commit `d8b32b3` op `spike-mic-ready-sound`
(`src/hooks/use-audio-playback.ts`, `FIFTH_LOW_NOTE`, `FIFTH_HIGH_NOTE` en de envelope- en
WAV-code). Daar is het gehoord en gekozen.

| | Lage noot | Hoge noot |
|---|---|---|
| frequentie | 660 Hz | 990 Hz |
| begin | 0 ms | 90 ms (10 ms overlap) |
| duur | 100 ms | 120 ms |
| inzet (raised cosine) | 5 ms | 5 ms |
| exponentiële decay, tijdconstante | 40 ms | 50 ms |
| uitfade naar 0 | 20 ms | 30 ms |

Mono, 16-bit PCM, 44100 Hz, als `data:`-URI. Het geheel wordt geschaald tot het luidste sample 0,75
is. De eerste en laatste sample zijn 0, zodat er niets klikt. De WAV is één sample langer dan de
duur, zodat de laatste sample op het einde van de uitfade valt.

## Wat de spike liet zien

Twee rondes op Jaróns iPhone met ElevenLabs, op 29-12-2026: eerst een vaste toon van 880 Hz op
amplitude 0,3 (vijf beurten), daarna drie varianten om de beurt (zes beurten).

- Elke beurt nam op, ook beurt 2 en 3 na een uitgesproken AI, en ook na afkappen.
- Het geluid kwam uit de luidspreker. De eerste toon was te zacht; variant 2 was luid genoeg.
- De stem van de AI bleef even luid.
- Er kwam niets van het geluid in het transcript, en het eerste woord direct na het geluid werd
  herkend.

Een voorbehoud uit de review: het geluid eindigt ongeveer 0,2 s nadat de microfoon al opneemt. De
regel van ADR-032 (Reply ontgrendelt audio alleen bij afkappen) over audio die eindigt *terwijl*
de microfoon nog opengaat, is hiermee niet getest, en blijft staan.

## Hoe het in de code landt

- **`src/lib/mic-ready-chime.ts`** (nieuw): een pure module die de WAV van het geluid maakt en als
  `data:`-URI teruggeeft. Alleen dit ene geluid: geen varianten, geen rotatie. Het maken van een
  geluid verandert om een andere reden dan het afspelen (code-architectuur § 2.1).
- **`src/hooks/use-audio-playback.ts`**: een geëxporteerde `playMicReadyChime()` speelt het geluid
  op het gedeelde audio-element, dat Start chat al heeft ontgrendeld. Het geluid wordt één keer
  gemaakt. De functie zet geen enkele `on…`-handler, zodat ze niet aankomt aan wat
  `useAudioPlayback` zet en opruimt. Ontbreekt het element, of weigert `play()`, dan volgt alleen
  een `console.warn`; ze gooit nooit. Het stille clipje van `unlockAudio()` blijft in dit bestand:
  het hoort bij het ontgrendelen, niet bij de geluiden die je hoort (besluit van Jarón).
- **`src/hooks/use-mic-ready-chime.ts`** (nieuw): een effect hook die `playMicReadyChime()`
  aanroept zodra de beurtstatus `listening` is en `microphoneIsLive` `true` wordt. Hij dispatcht
  niets. Dat volgt het patroon van de andere hooks: één driver per aspect, die op de state reageert
  (software-balans § 3).
- **`src/components/language-buddy.tsx`**: koppelt de nieuwe hook, naast de andere effect hooks.
- **`src/hooks/use-live-transcription.ts`** blijft ongewijzigd. In de spike stond de aanroep daar,
  in de callback; met de hook komt het geluid één render later, een paar milliseconden. De test
  hieronder dekt dat.

## Klaar wanneer (test door Jarón)

**iPhone met ElevenLabs:**
- Een gesprek dat de AI begint: drie beurten na een uitgesproken AI, twee keer afkappen, en een
  gesprek dat jij begint. Bij elk stipje klinkt het geluid: twee stijgende noten.
- Elke beurt neemt op, je eerste woord na het geluid staat in het transcript, en er staat niets
  vreemds in.
- De stem van de AI blijft even luid.
- Cancel en opnieuw Reply: het geluid klinkt opnieuw.

**Desktop:** het geluid klinkt bij het stipje.

**iPhone met Deepgram** (op verzoek van Jarón): zet `NEXT_PUBLIC_STT_PROVIDER=deepgram` in
`.env.local` en herstart de dev server, want de waarde wordt bij het starten ingebakken. Daarna
moeten beurt 2 en 3 na een uitgesproken AI opnemen. Zet de provider daarna terug op `elevenlabs`.

Niet te testen: de native engine op iOS 27, die in de tweede beurt los hiervan al niet opneemt
(K9).

## Uitkomst (29-12-2026)

Gebouwd zoals hierboven. Het geluid is sample voor sample gelijk aan variant 2 van de spike: de
builder en de reviewer hebben het allebei gedecodeerd en vergeleken. Twee dingen veranderden na
de review: de functie heet `createMicReadyChimeDataUri` (ze geeft een `data:`-URI terug), en het
commentaar bij `playMicReadyChime()` noemt de voorwaarde dat er geen AI-spraak mag lopen, omdat
ze de `src` van het gedeelde element vervangt.

Jarón testte alles uit "Klaar wanneer" en alles slaagde: de iPhone met ElevenLabs (ook na Cancel
en bij de opening), desktop, en de iPhone met Deepgram (beurt 2 en 3 na een uitgesproken AI).

## Bronnen

**Het denkwerk**
- `docs/grootboek/pdr/pdr-024-geluid-als-de-microfoon-klaar-is.md`: het besluit en wat afviel.
- `docs/grootboek/journaal/jnl-004-openstaande-kwesties.md`, K15: Jaróns twee redenen en de
  richtingen voor het wachten op de microfoon.
- `docs/grootboek/adr/adr-032-reply-ontgrendelt-audio-alleen-bij-afkappen.md`: waarom het geluid
  eerst op een iPhone getest moest worden.
- `docs/huisstijl.md` § 1: het karakter waar het geluid bij past.

**De realisatie**
- Branch `spike-mic-ready-sound`: `d8b32b3` (de drie varianten), en de eerste spike daarvoor. Gaat
  niet naar `main`.
- `src/hooks/use-audio-playback.ts`: het gedeelde audio-element, `unlockAudio()`.
- `src/lib/stt/elevenlabs.ts`: waar `onMicrophoneStarted` wordt gemeld.

**De plek in het systeem**
- `docs/grootboek/software-architectuur.md`, § 3, de rij effect hooks.
- `docs/code-architectuur.md` § 2.1 en § 2.2: waarom het geluid een eigen bestand krijgt en het
  stille clipje blijft staan.

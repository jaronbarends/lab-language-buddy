# ADR-034: STT verbindt terwijl de microfoon opengaat

- **Status:** accepted
- **Date:** 2026-12-29
- **Implementation:** 0
- **Type:** Architecture Decision Record (WHAT do we build)

## Besluit

Een STT-provider die een token en een socket nodig heeft, haalt het token op en opent de socket
**tegelijk** met het openen van de microfoon, niet erna. De audio gaat pas lopen als de microfoon
en de sessie allebei klaar zijn. De connect-timer start na de microfoon, zodat de
toestemmingsvraag niet meetelt.

Het principe eronder: **het wachten tot de microfoon luistert is de langste weg, niet de som van de
stappen.** Een stap die niet op een andere hoeft te wachten, wacht er ook niet op.

Dit geldt nu voor ElevenLabs. Deepgram blijft achter elkaar verbinden tot hij wordt omgezet; dat
volgt mogelijk direct (Jarón, 29-12-2026). De native engine heeft geen token en geen socket.

## Waarom

**Twee krachten.** Aan de ene kant het wachten: na een tik op Reply duurde het op een iPhone 1,5
tot 1,8 s voordat de microfoon luisterde. Jarón begint daardoor soms te vroeg te praten, en wil na
de tik niet naar het scherm hoeven kijken (JNL-004, Openstaande kwesties, K15). Aan de andere kant
wat er misgaat als de stappen niet meer op elkaar wachten: een socket die openstaat zonder audio,
een token dat wordt opgehaald ook als de microfoon het niet haalt, en een volgorde van fouten die
niet meer vastligt.

**De meting** (29-12-2026, iPhone, ElevenLabs, via ngrok op de dev server, zes beurten): microfoon
~800 ms, token ~520 ms, socket ~290 ms, de rest ~40 ms. Achter elkaar is dat ~1,6 s. Het token en
de socket hebben de microfoon niet nodig. Tegelijk is het ~800 ms tegenover ~810 ms, dus naar
schatting 0,8 tot 0,9 s in totaal. De cijfers en voorbehouden staan in de spec
(`specs/elevenlabs-verbindt-terwijl-de-microfoon-opengaat.md`).

**Het randgeval, geaccepteerd.** ElevenLabs sluit een socket die 15 s geen audio krijgt, en dat is
niet in te stellen. Blijft de toestemmingsvraag van iOS langer open, dan volgt de bestaande
verbindingsfout met Try again. Dat kan alleen in de eerste beurt na het herladen en alleen met de
microfoon op "Vraag". Een reconnect om het af te vangen kost meer dan het oplevert.

## Afgewogen

- **Alleen het token tegelijk, de socket daarna** (~1,1 s). Er staat dan nooit een socket open
  zonder audio. Afgevallen: de ~290 ms van de socket is een derde van wat er dan overblijft.
- **De microfoon eerder openen**, zodra de AI klaar is of vanaf Start. Dat neemt de grootste stap
  weg, ~800 ms. Niet als eerste stap gekozen: het valt in het gebied van PDR-018 (Geen
  open-microfoonmodus) en K9, waar een microfoonstream vanaf Start "nooit geprobeerd" is, en het
  opent de microfoon op het moment waarvan ADR-032 (Reply ontgrendelt audio alleen bij afkappen)
  zegt dat er rond het openen geen audio vanzelf mag eindigen. Niet afgewezen: het staat open in
  K15.
- **Bufferen**: de audio vanaf het openen van de microfoon lokaal bewaren en versturen als de
  verbinding er is (K6, voor Deepgram). Voor de gebruiker levert het hetzelfde op als tegelijk
  verbinden, met meer code. K6 blijft geparkeerd.
- **Een reconnect bij het randgeval.** Zie hierboven.

## Gevolgen

- **Code:** `connect`, `fetchTokenAndOpenSocket`, `openSocket` en `startStreamingAudio` in
  `src/lib/stt/elevenlabs.ts`.
- **ADR-012 (ElevenLabs Scribe-provider)** had scope B nog open staan: de connect-volgorde, het
  token en de timer. De volgorde van ElevenLabs ligt nu hier vast. Wordt scope B opgepakt, dan
  is dit de volgorde die gedeeld wordt.
- **ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier):** een token telt
  nu ook mee als de microfoon mislukt of de beurt wordt afgebroken tijdens "Preparing mic…".
- **Deepgram** verbindt anders dan ElevenLabs tot hij volgt.
- **Landing:** de rij STT-registry en -providers in `docs/grootboek/software-architectuur.md`, bij
  de oplevering, met akkoord van Jarón (communicatieplicht).
- **De rest van het wachten** (een geluid wanneer de microfoon klaar is, of de microfoon eerder
  openen) is K15. Na de oplevering wordt opnieuw gemeten.

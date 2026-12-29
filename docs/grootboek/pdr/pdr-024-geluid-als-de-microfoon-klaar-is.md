# PDR-024: Een geluid als de microfoon klaar is

- **Status:** implemented
- **Date:** 2026-12-29
- **Implementation:** 100
- **Type:** Product Decision Record (WHY this way)

## Besluit

Zodra de microfoon in een beurt luistert, op het moment dat het stipje verschijnt, klinkt er een
kort geluid: **twee stijgende noten, een kwint, samen 210 ms.** Het betekent: nu kun je praten.

- **Altijd aan, voor iedereen**, ook voor gasten. Er is geen instelling.
- **Het geluid speelt tot het einde.** Een vroege pauze, zoals bij de stem van de AI, is niet
  nodig.
- **Voorlopig geen geluid als de microfoon niet start.** Je ziet dan de foutmelding, zoals nu.

## Waarom

- **Twee redenen van Jarón.** Na een tik op Reply duurt het even voordat de microfoon luistert: op
  een iPhone ~1,65 s, en na ADR-034 (STT verbindt terwijl de microfoon opengaat) nog ~1,07 s.
  Daardoor begint hij soms te praten voordat de microfoon klaar is, en vallen zijn eerste woorden
  weg. En hij wil na de tik niet naar het scherm hoeven kijken tot het stipje er is. Een geluid
  helpt tegen allebei. Een korter wachten helpt alleen tegen het eerste, zolang het niet nul is
  (JNL-004, Openstaande kwesties, K15).
- **Het geluid is op het gehoor gekozen**, op de iPhone, uit drie varianten: een vaste toon, deze
  stijgende kwint, en een ronde "bloop". Stijgend klinkt als "klaar, ga maar". Kort en zacht van
  inzet past het bij het karakter van de app: warm en speels, maar rustig genoeg dat het gesprek
  centraal staat (`docs/huisstijl.md` § 1). Jarón vond het luid genoeg.
- **Altijd aan.** Het geluid hoort bij de kern van het gesprek, net als de stem van de AI, die je
  ook niet uitzet. Een schakelaar kost UI en een extra keuze voor elke gast, voor een geval dat we
  nog niet kennen. De app heeft geen instellingen buiten het setupformulier en onthoudt niets na
  herladen (PDR-002, Geen persistentie), dus een schakelaar zou je na elke herlaadbeurt opnieuw
  moeten zetten.
- **Geen geluid bij een mislukte microfoon.** Jarón koos om het eerst zonder te bouwen en dat
  eventueel later toe te voegen. Het brengt dezelfde iPhone-vragen mee, omdat het ook rond de
  microfoon klinkt.
- **Het breekt de opname niet.** Een geluid op dit moment valt onder de regel van ADR-032 (Reply
  ontgrendelt audio alleen bij afkappen): eerst op een iPhone testen. In twee rondes op een iPhone
  met ElevenLabs namen alle elf beurten op, ook beurt 2 en 3 na een uitgesproken AI. Het geluid
  kwam uit de luidspreker, de stem van de AI bleef even luid, er kwam niets van het geluid in het
  transcript, en het eerste woord direct na het geluid werd wel herkend.

## Afgewogen

- **Het wachten wegnemen in plaats van hoorbaar maken**: het token van tevoren ophalen, of de
  microfoon eerder openen. Niet nu gekozen. Ze blijven mogelijk, ook naast het geluid (K15).
- **Een geluidsbestand**, uit een vrije bibliotheek of aangeleverd door Jarón. Afgevallen tegen een
  geluid dat in code wordt gemaakt: geen licentie, geen bestand, en makkelijk bij te stellen.
- **De vaste toon en de bloop**, de twee andere varianten. Afgevallen op het gehoor.
- **Een schakelaar** in het setupformulier of in het gespreksscherm. Afgevallen, zie hierboven. Is
  later toe te voegen als het geluid in de praktijk stoort.

## Gevolgen

- **Landing:** het gespreksscherm, als geluid bij het verschijnen van het stipje. Het bouwplan
  staat in `specs/geluid-als-de-microfoon-klaar-is.md`. In de huisstijl komt een sectie over
  geluid, en in de software-balans een regel bij de effect hooks, allebei met akkoord van Jarón
  (communicatieplicht).
- **ADR-032** krijgt een aanvulling: het startpiepje is getest.
- **Getest met ElevenLabs en Deepgram.** Het geluid speelt bij elke STT-provider. Bij de
  oplevering (29-12-2026) testte Jarón het op de iPhone met ElevenLabs (beurten na een uitgesproken
  AI, na afkappen, na Cancel, en bij de opening) en met Deepgram (beurt 2 en 3 na een uitgesproken
  AI): alles nam op, en de stem van de AI bleef even luid. Native is niet getest; die werkt op iOS
  27 toch al niet in de tweede beurt (K9).
- **K15** is hiermee besloten. De andere richtingen zijn niet afgewezen.

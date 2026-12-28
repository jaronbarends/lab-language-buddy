# PDR-023: Wat een gast ziet zonder toegang, boven de limiet of na K beurten

- **Status:** implemented
- **Date:** 2026-12-23
- **Implementation:** 100
- **Type:** Product Decision Record (WHY this way)

## Besluit

Een gast die niet (meer) verder kan, krijgt een melding die zegt waarom, en geen knop die het
niet kan oplossen.

- **Zonder cookie: een eigen scherm, meteen bij het openen.** Op de plek van het setup-scherm komt
  de kop van het setup-scherm met een `InfoFeedback` eronder, zonder knop: *"Use your invitation
  link"*, *"Language buddy currently works on an invitation-only basis. Please use the invitation
  link you received."* Er is één tekst voor iedereen, ook als de app vanaf het beginscherm wordt
  geopend.
- **Met een uitnodigingslink die niet werkt: hetzelfde scherm, met een foutmelding.** Opent iemand
  `/i/<code>` met een code die niet bestaat of uitgezet is, dan komt er geen cookie en staat er een
  `ErrorFeedback` met titel: *"Invitation link invalid"*, *"The invitation link you used is invalid
  or expired. Please check the link you received and try again."* Een onbekende en een uitgezette
  code krijgen dezelfde tekst. Heeft de bezoeker al een geldig cookie van eerder, dan wint dat en
  opent gewoon de app.
- **Boven de limiet of met een uitgezette link: het foutpaneel, zonder Try again.** De melding
  heeft een eigen titel en tekst, en alleen End session blijft staan:
  - eigen limiet bereikt: *"Daily limit reached"*, *"Sorry, Language buddy has reached its limit of
    [n] turns per day. Please come back tomorrow to practice again."*;
  - daglimiet van de openbare link, door alle bezoekers samen: *"Daily limit reached"*, *"Sorry,
    Language buddy has reached its usage limit for today. Please come back tomorrow to practice
    again."*;
  - link uitgezet, of een cookie met een code die niet (meer) bestaat: *"Invitation link
    inactive"*, *"Sorry, the invitation link you originally used is no longer valid."* Voor de gast
    is dat dezelfde situatie.
- **Na K beurten of na de maximale leeftijd: hetzelfde paneel, met alleen End session.** De titel
  is *"Conversation limit reached"*. De tekst is *"Sorry, this conversation has reached its limit
  of [n] turns."*, of bij de leeftijd *"Sorry, this conversation has reached its time limit. End the
  session to start a new one."*
- **Bij de twee daglimieten en bij K beurten een tweede regel:** *"(The app is free, so
  unfortunately we have to limit our costs.)"* Die staat direct onder de tekst, zoals de detailregel
  onder "Something went wrong".

## Waarom

- **De spanning.** Een recruiter die de app probeert, mag niet het gevoel krijgen dat hij kapot is.
  Vandaag lijkt elke weigering op een storing: "Something went wrong", met een Try again die tot
  morgen blijft falen. ADR-033 (Elke betaalde route controleert en telt de link vóór de
  leverancier) maakt weigeringen gewoon, dus ze moeten er ook gewoon uitzien.
- **Zonder cookie meteen, niet pas bij de eerste call.** Anders kiest de gast eerst een taal en een
  niveau voor niets. Afgevallen: de app gewoon openen en de eerste call laten falen.
- **Geen tekst over het beginscherm.** Jarón is de enige met de app op zijn beginscherm, en wie de
  app nog niet gezien heeft, installeert hem niet. Afgevallen: de zin over het beginscherm alleen
  tonen vanaf het beginscherm, met de media query `(display-mode: standalone)`. Dat kon, maar er is
  geen geloofwaardig scenario voor.
- **Het foutpaneel, en niet een apart scherm.** De gast houdt zijn gesprek in beeld. De weigering
  komt in de praktijk altijd eerst bij chat of STT, en die tonen allebei het foutpaneel al. TTS draait
  alleen na een gelukt chatantwoord en de evaluatie alleen bij een gebruikersbeurt, dus die tellen
  nooit hoger dan chat. Afgevallen: een apart scherm zoals zonder cookie (het gesprek verdwijnt), en
  Try again laten staan (een knop die niets oplost).
- **Een eigen tekst als de hele openbare link op is.** Wie zelf drie beurten deed, moet niet lezen
  dat de app "a limit of 100 turns per day" heeft.
- **Een eigen melding voor een link die niet werkt.** Zonder die melding ziet wie een verkeerde of
  uitgezette link opent, de uitnodiging om "the invitation link you received" te openen, terwijl
  die dat net deed. "Invalid or expired" dekt beide gevallen, en voor wie de link net opent past
  "originally used" uit de tekst van een uitgezette link niet. Jarón vond het bij zijn test op
  24-12-2026.
- **Een limiet zegt sorry, en waarom hij er is.** Na zijn test herschreef Jarón de teksten: een
  limiet begint met "Sorry", en bij de daglimieten en K beurten legt een tweede regel uit dat een
  gratis app zijn kosten moet beperken. Zo leest een limiet als een keuze en niet als een storing.
  Afgevallen: "limit our costs for AI usage"; dat schuurt tegen de regel in `docs/huisstijl.md` § 8
  dat de app niet uitlegt dat je met een AI praat (uit PDR-020, Een infomelding als de gebruiker
  het gesprek begint), en "limit our costs" zegt genoeg.
- **Geen waarschuwing vóór het einde van een gesprek.** Met een ruime K komt een gast er zelden aan.
  Afgevallen voor nu: "2 turns left in this conversation"; dat kan later.

Besloten door Jarón op 22 en 23-12-2026, in het spec-gesprek over de landing van ADR-033. Na zijn
test op 24-12-2026 kwamen de melding voor een link die niet werkt en de herschreven teksten erbij.
De teksten zijn van Jarón; de agent stelde de punt in de zin tussen haakjes voor en het weglaten
van "for AI usage", en Jarón nam die over.

## Gevolgen

- TTS en evaluatie houden hun huidige gedrag bij een weigering (alleen tekst, of "Evaluation
  failed"). Dat zie je hooguit als een link midden in een beurt wordt uitgezet.
- **Landing.** Geland op de branch `guest-access` als `NoAccessScreen` voor `/` zonder cookie, als
  een reden van de weigering in de fouttoestand van de reducer en als een variant van
  `ErrorControls` zonder Try again; de teksten staan in `src/lib/refusal-notices.ts`. Jarón testte
  het op 24 en 28-12-2026, ook op de iPhone. `docs/huisstijl.md` kreeg `BrandHeader` en de titel van
  een melding (§ 3, § 4, § 6 en § 8), in DFT-013 (Reconciliatie na de landing van ADR-033 en
  PDR-023).
- Bron: JNL-004 (Openstaande kwesties), K14, en PDR-022 (Gasten gebruiken de app zonder account,
  via uitnodigingslinks), dat dit als open punt had.

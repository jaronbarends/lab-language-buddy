# PDR-023: Wat een gast ziet zonder toegang, boven de limiet of na K beurten

- **Status:** accepted
- **Date:** 2026-12-23
- **Implementation:** 0
- **Type:** Product Decision Record (WHY this way)

## Besluit

Een gast die niet (meer) verder kan, krijgt een melding die zegt waarom, en geen knop die het
niet kan oplossen.

- **Zonder cookie: een eigen scherm, meteen bij het openen.** Op de plek van het setup-scherm komt
  het logo met een `InfoFeedback` eronder, zonder knop: *"To begin using Language buddy, open the
  invitation link you received."* Er is één tekst voor iedereen, ook als de app vanaf het
  beginscherm wordt geopend.
- **Boven de limiet of met een uitgezette link: het foutpaneel, zonder Try again.** De melding
  heeft een eigen titel en tekst, en alleen End session blijft staan:
  - eigen limiet bereikt: *"Daily limit reached"*, *"The app has a limit of [n] turns per day. You
    can practice again tomorrow."*;
  - daglimiet van de openbare link, door alle bezoekers samen: *"Daily limit reached"*, *"Language
    buddy has reached its limit for today. You can practice again tomorrow."*;
  - link uitgezet, of een cookie met een code die niet (meer) bestaat: *"Invitation link
    inactive"*, *"The invitation link you originally used is no longer valid."* Voor de gast is
    dat dezelfde situatie.
- **Na K beurten of na de maximale leeftijd: hetzelfde paneel, met alleen End session.** De titel
  is *"Conversation limit reached"*. De tekst is *"This conversation has reached its limit of [n]
  turns. End the session to start a new one."*, of bij de leeftijd *"This conversation has reached
  its time limit. End the session to start a new one."*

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
- **Geen waarschuwing vóór het einde van een gesprek.** Met een ruime K komt een gast er zelden aan.
  Afgevallen voor nu: "2 turns left in this conversation"; dat kan later.

Besloten door Jarón op 22 en 23-12-2026, in het spec-gesprek over de landing van ADR-033. De
teksten zijn van Jarón, behalve die voor een openbare link die op is en die voor de tijdslimiet:
die stelde de agent voor, en Jarón nam ze over.

## Gevolgen

- TTS en evaluatie houden hun huidige gedrag bij een weigering (alleen tekst, of "Evaluation
  failed"). Dat zie je hooguit als een link midden in een beurt wordt uitgezet.
- **Landing.** Nog niet geland. Het besluit landt als een nieuw scherm voor `/` zonder cookie, als
  een reden van de weigering in de fouttoestand van de reducer en als een variant van
  `ErrorControls` zonder Try again. Het bouwplan staat in
  `docs/grootboek/specs/uitnodigingslinks-en-limieten.md`. Of `docs/huisstijl.md` een regel
  bijkrijgt (§ 6 of § 8), blijkt bij de reconciliatie.
- Bron: JNL-004 (Openstaande kwesties), K14, en PDR-022 (Gasten gebruiken de app zonder account,
  via uitnodigingslinks), dat dit als open punt had.

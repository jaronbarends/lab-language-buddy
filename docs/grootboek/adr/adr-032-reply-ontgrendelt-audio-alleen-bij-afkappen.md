# ADR-032: Reply ontgrendelt audio alleen bij afkappen

- **Status:** implemented
- **Date:** 2026-12-14
- **Implementation:** 100
- **Type:** Architecture Decision Record (WHAT do we build)

## Besluit

Reply roept `unlockAudio()` alleen aan als hij de AI afkapt, dus vanuit `aiSpeaking`. Vanuit
`awaitingUser`, ook als de knop "Start conversation" heet, speelt Reply niets af en opent hij
alleen de microfoon.

Het principe eronder: **rond het openen van de microfoon mag er geen audio vanzelf eindigen.** Een
geluid dat met het openen van de microfoon samenvalt (een stil clipje, een startpiepje) gaat
hiertegen in en moet eerst op een iPhone worden getest.

## Waarom

**Twee krachten.** iOS laat het gedeelde audio-element alleen spelen als het ooit binnen een tik
is gestart (ADR-026, Safari/iPhone-eisen). Daarom start elke tik die tot AI-spraak kan leiden een
stil clipje van ongeveer 2 ms. Op een iPhone met iOS 27.2.1 brak juist dat clipje de opname van
Deepgram in de tweede beurt. Na een uitgesproken AI speelde het bij Reply tot zijn natuurlijke
einde, precies terwijl de microfoon openging. Het microfoonstipje kwam en verdween meteen, en
Deepgram sloot de socket omdat er geen audio binnenkwam.

**De toets.** Met het clipje mislukte Deepgram in beurt 2 bij elke run: rondes 4 en 5 in
`docs/ios-stt-runs.md`, ook met de microfoon in Safari op "Sta toe". Zonder het clipje lukte het 3
van 3 keer (ronde 6). Afkappen nam al op (3 van 3). Volgens de code pauzeert de cleanup van
`useAudioPlayback` het clipje daar in dezelfde task als de tik, zodat het niet uitspeelt; dat is
uit de code gelezen, niet op de telefoon waargenomen. Waarom een
natuurlijk einde de opname breekt, is niet bekend. De aantallen zijn klein en de runs niet
gelogd, maar Deepgram mislukte daarvoor zonder uitzondering.

**Waarom de unlock in `awaitingUser` niet nodig is.** Na Reply spreekt de AI pas weer na Send, en
Send roept `unlockAudio()` zelf aan, synchroon vóór de dispatch. Dat is nagegaan in de reducer en
de handlers, bij de review op de branch.

**Waarom niet ook bij afkappen.** Het afkappad werkte en blijft precies zoals het was. Zo voegt dit
besluit geen pad toe dat niet is getest.

## Voorgeschiedenis

In oktober noemde K9 het uitspelende clipje "uitgesloten door runs". Dat rustte op één run met de
native engine, zonder vroege pauze, op een oudere iOS (test 12 van ronde 1). Voor Deepgram op
iOS 27.2.1 houdt die uitsluiting geen stand.

## Gevolgen

- Native herstelt hier niet door. Op iOS 27 blijft elke herkenningssessie na de eerste doof, los
  van de audio: WebKit-bug 321436. Jarón koos op 14-12-2026 om op Apple te wachten. Zie JNL-004
  (Openstaande kwesties), K9.
- De vroege pauze uit ADR-010 (Native engine op iPhone: herstart en twee mitigaties) blijft
  staan.
- Start chat, Send en Try again starten het clipje nog wel. Het speelt dan uit lang voordat de
  microfoon opengaat, en in de runs nam de beurt erna gewoon op.
- **Het startpiepje is getest (29-12-2026, versie 1.1).** PDR-024 (Een geluid als de microfoon
  klaar is) laat een geluid van 210 ms klinken zodra de microfoon live is (`MICROPHONE_STARTED`),
  op het gedeelde audio-element, tot het vanzelf eindigt. Op een iPhone met ElevenLabs namen alle
  elf beurten van twee rondes op, ook beurt 2 en 3 na een uitgesproken AI (op een spike-branch die
  niet naar `main` ging en daarna is weggegooid). Het geluid eindigt ongeveer 0,2 s nadat de microfoon
  al opneemt, dus dit test niet de regel hierboven voor audio die eindigt terwijl de microfoon nog
  opengaat. Die regel blijft staan. Bij de oplevering van PDR-024 testte Jarón het geluid ook met
  Deepgram, de engine waarvan het stille clipje de opname brak: beurt 2 en 3 na een uitgesproken AI
  namen op.
- Code: `handleReply` in `src/components/conversation/idle-controls.tsx`, en de commentaren bij
  `unlockAudio()` in `src/hooks/use-audio-playback.ts` en bij `handleTryAgain` in
  `src/components/conversation/error-controls.tsx`.

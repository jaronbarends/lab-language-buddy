# iPhone: native spraakherkenning, tweede beurt en volume — samenvatting van de runs

De runs achter kwestie K9 in JNL-004 (Openstaande kwesties; gevonden 13-10-2026, onderzocht 14-10-2026).
Eén iPhone (iOS-versie tot en met ronde 4 niet vastgelegd; ronde 5 op iOS 27.2.1), Safari, `NEXT_PUBLIC_STT_PROVIDER=native` tenzij een
rij Deepgram zegt, Nederlands tenzij anders vermeld, de AI opent het gesprek, twee beurten van
de gebruiker per run.

De ruwe consolelogs staan niet in de repo: het zijn tweeduizend regels herhaalde `result`- en
`audio`-events plus een tijdelijk tunneladres. Ze staan naast de repo, in
`resources/stt-ios-logs/` (`stt-logging.md`, `-round2.md`, `-round3.md`), en de aantallen
hieronder kunnen daartegen worden gecontroleerd.

## Termen

- **natural**: de spraak van de AI werd uit zichzelf tot het einde afgespeeld (het audio-element
  bereikte `ended`).
- **cut**: er werd op Reply getikt terwijl de AI nog sprak; **cut late**: in de laatste seconde.
- **EP**: early pause, de spraak werd 0.15 s voor het einde gepauzeerd, zodat het element nooit
  eindigt.
- **HS**: een `getUserMedia`-stream die naast de herkenning openstaat.
- **ok / fail** voor een beurt: de native engine gaf tekst terug / hij startte (`audiostart`) en
  ontving daarna niets, en eindigde na 20 tot 40 s in `audio-capture` ("Source is stopped").
  Met HS eindigde ook de eigen track van de vastgehouden stream ("MediaStreamTrack ended due to
  a capture failure") in elke mislukte beurt.
- **gap**: seconden van het einde van de spraak van de AI tot `start requested`.

## Aantallen

| Setup | Beurt 1 | Beurt 2 |
|---|---|---|
| natural, no EP, no HS | 14 van 15 ok | **2 van 13 ok** |
| cut or cut late, no EP, no HS | 7 van 8 ok | 8 of 8 ok |
| natural, **EP**, no HS | 4 van 4 ok | **4 van 4 ok** |
| natural, no EP, **HS** | 3 van 4 ok | 0 of 3 ok |
| natural, **EP + HS** (2 unlogged runs) | 2 van 2 ok | 2 of 2 ok |

Volume van de spraak van de AI in beurt 2 ten opzichte van beurt 1, op het gehoor: zachter
zonder HS, ook met alleen EP (een algemene indruk, niet per run genoteerd); **gelijk met HS**,
in de drie gelogde runs van ronde 3 die beurt 2 bereikten en in de twee EP + HS-runs. Met
Deepgram als STT-engine werd geen verschil gehoord. De stem van de AI is TTS en hangt niet af van
de STT-engine; in ronde 3 en de EP + HS-runs werd een vaste zin gebruikt, zodat de vergelijking
niet afhing van wat de AI zei.

Niet meegeteld: tests 18 tot 21 van ronde 1, vlak vóór de telefoon opnieuw werd opgestart, met
EP aan (18: native, beurt 1 fail; 19: Deepgram, beurt 1 fail, socket gesloten bij gebrek aan
audio; 20: Deepgram, beurt 1 ok, de AI maakte geen geluid; 21: native, beurt 1 fail, de AI maakte
geen geluid). Het afspeellog zag er in alle vier normaal uit.

## Ronde 1 (`stt-logging.md`)

| Test | Setup | T1 | T2 | Opmerking |
|---|---|---|---|---|
| 1–5 | cut | ok | ok | 5 in het Noors; events gelogd, audio-element nog niet |
| 6–9 | natural | ok | fail | 6 meldde nooit een fout; 7 tot 9 `audio-capture` |
| 10 | natural | ok | fail | events van het audio-element gelogd vanaf hier |
| 11 | cut | ok | ok | |
| 12 | natural; stille clip van `unlockAudio()` meteen gepauzeerd | ok | fail | |
| 13 | natural; `audioSession.type = "play-and-record"` gezet vóór `start()` | ok | fail | het type was in beurt 2 al zo |
| 14 | cut; als 13 | **fail** | – | de enige mislukte beurt na een cut |
| 15 | natural, daarna cut late; als 13 | ok | ok | |
| 16 | cut, daarna cut late; als 13 | ok | ok | |
| 17 | EP | ok | ok | derde bericht van de AI werd nog afgespeeld |
| 18–21 | EP, vóór de herstart | zie hierboven | | niet meegeteld |

## Ronde 2 (`stt-logging-round2.md`, na de herstart)

| Test | Setup | T1 (gap) | T2 (gap) |
|---|---|---|---|
| 1 | EP | ok (6.3) | ok (16.3) |
| 2 | EP | ok (21.7) | ok (4.6) |
| 3 | EP | ok (1.4) | ok (0.6) |
| 4 | natural | **fail** (0.9) | – |
| 5 | natural | ok (0.5) | ok (32.2) |
| 6 | natural | ok (25.6) | fail (1.5) |
| 7 | natural, korte gap gevraagd | ok (0.6) | fail (0.3) |
| 8 | natural, korte gap gevraagd | ok (0.2) | fail (0.2) |
| 9 | natural, lange gap gevraagd | ok (23.7) | fail (23.2) |
| 10 | natural, lange gap gevraagd | ok (26.6) | ok (22.2) |

De gap voorspelt het resultaat niet: mislukkingen kwamen bij 0.2 s en bij 23 s, successen bij
0.2 s, 0.5 s en 27 s.

## Ronde 3 (`stt-logging-round3.md`, geen EP, HS, vaste zin van de AI)

| Test | T1 (gap) | T2 (gap) | Volume T2 ten opzichte van T1 |
|---|---|---|---|
| 1 | **fail** (1.1) | – | – |
| 2 | ok (1.2) | fail (1.6) | gelijk |
| 3 | ok (1.2) | fail (1.7) | gelijk |
| 4 | ok (0.8) | fail (1.7) | gelijk |

## Ronde 4 (11-12-2026, Deepgram, ElevenLabs en native, niet gelogd)

Gedaan bij het testen van de gedeelde lifecycle-helper (F2), op `main` en op de branch
`stt-lifecycle`; die branch verandert alleen hoe een engine stopt en een fout meldt. EP stond aan;
HS bestaat alleen in de native engine. Er zijn geen consolelogs, en de aantallen zijn Jaróns
schatting achteraf.

| Engine | Setup | Runs | T1 | T2 |
|---|---|---|---|---|
| Deepgram | natural, EP | ongeveer 3–4 | ok | **fail**, elke keer: socket gesloten met code 1011, geen audio ontvangen |
| Deepgram | cut | 3 | ok | ok |
| ElevenLabs | natural, EP | 1–2 | ok | ok |
| native, met de helper | natural, EP + HS | 6 | 3 van 6 ok | fail (1 geprobeerd): `audio-capture` |
| native, zonder de helper | natural, EP + HS | 5 | 2 van 5 ok | fail (1 geprobeerd): `audio-capture` na lang wachten |

Elke run begon met herladen, en iOS vroeg daarna elke keer om toegang tot de microfoon. Een
mislukte beurt 1 met native gaf geen melding en geen tekst: het microfoonstipje kwam niet, of kwam
en verdween snel.

## Ronde 5 (12-12-2026, native en Deepgram, iOS 27.2.1, niet gelogd)

Gedaan voor K9 op de branch `ios-stt-second-turn`. De microfoon stond in Safari voor het adres
van de app op "Sta toe", en iOS vroeg niet meer om toegang. EP stond aan; HS alleen in de
native engine. Er zijn geen consolelogs; de aantallen zijn Jaróns notities per run.

| Engine | Setup | Runs | T1 | T2 |
|---|---|---|---|---|
| native | natural, EP + HS, de AI begint | 5 | 2 van 5 ok | niet geprobeerd |
| native | EP + HS, de gebruiker begint | 5 | 1 van 5 ok | niet geprobeerd |
| native | cut in elke beurt, EP + HS | 5 | 1 van 5 ok | 0 van 1 ok |
| Deepgram | natural, EP | 2 | 2 van 2 ok | 0 van 2 ok |

- Een mislukte native beurt gaf geen tekst, geen melding en geen microfoonstipje, ook niet
  even.
- Deepgram in beurt 2: het stipje verscheen en verdween bijna meteen. Er kwam geen specifieke
  melding op het scherm.
- De rij met cut is een herhaling. Een eerste set van vijf telt niet mee: één uitkomst was niet
  meer bekend, en er lag niet vast of een mislukking in beurt 1 of in beurt 2 zat. Tijdens de
  herhaling stond de wijziging uit de volgende stap (Reply start het stille clipje van
  `unlockAudio()` alleen nog bij afkappen) vermoedelijk al op de dev-server. Het afkappad
  verandert daar niet door.

## Ronde 6 (12-12-2026, met de wijziging aan Reply, iOS 27.2.1, niet gelogd)

Op de branch `ios-stt-second-turn`, met één wijziging: Reply start het stille clipje van
`unlockAudio()` alleen nog als hij de AI afkapt. Na een uitgesproken AI, en bij "Start
conversation", speelt er bij het openen van de microfoon dus geen geluid meer. "Sta toe" en EP
stonden aan, HS alleen in native. Een tijdelijk label in de app toonde de ingestelde engine.

| Engine | Setup | Runs | T1 | T2 |
|---|---|---|---|---|
| Deepgram | natural, EP, wijziging aan Reply | 3 | 3 van 3 ok | **3 van 3 ok** |
| native | natural, EP + HS, wijziging aan Reply | 3 | 1 van 3 ok | 0 van 1 ok |

## Ronde 7 (12-12-2026, native zonder HS, iOS 27.2.1, niet gelogd)

Als ronde 6, met een tweede wijziging in de native engine, via een tijdelijke schakelaar: geen
vastgehouden stream meer, en daardoor start de eerste sessie meteen in de tik op Reply, in
plaats van na het wachten op `getUserMedia`. Het zijn dus twee veranderingen tegelijk.

| Engine | Setup | Runs | T1 | T2 |
|---|---|---|---|---|
| native | natural, EP, wijziging aan Reply, geen HS | 5 | **5 van 5 ok** | **0 van 5 ok** |

- Beurt 1: het microfoonstipje kwam in elke run.
- Beurt 2: geen stipje. Na ongeveer 60 s verscheen "The microphone couldn't be started." In
  `native.ts` hoort die melding alleen bij de fout `audio-capture`.
- Het volume van de AI is niet beoordeeld.

## Ronde 8 (12-12-2026, native zonder HS, afkappen in beurt 2, iOS 27.2.1, niet gelogd)

Dezelfde code als ronde 7. Beurt 1 zoals in ronde 7 (de AI praat uit, EP). In beurt 2 werd de AI
afgekapt met Reply.

| Engine | Setup | Runs | T1 | T2 |
|---|---|---|---|---|
| native | T1 natural, T2 cut; EP, wijziging aan Reply, geen HS | 5 | 3 van 5 ok | **0 van 3 ok** |

- Een mislukte beurt 1 (runs 2 en 4) en elke beurt 2: geen microfoonstipje. Er is niet gewacht op
  een foutmelding.

## Ronde 9 (12-12-2026, native met `stop()`, iOS 27.2.1, niet gelogd)

Als ronde 7 en 8, met één wijziging erbij: de native engine beëindigt een sessie aan het einde van
een beurt met `stop()` in plaats van `abort()`.

| Engine | Setup | Runs | T1 | T2 |
|---|---|---|---|---|
| native | T1 natural; T2 natural (run 1) of cut (run 3); EP, wijziging aan Reply, geen HS, `stop()` | 3 | 2 van 3 ok | **0 van 2 ok** |

- Elke mislukte beurt: geen microfoonstipje.

## Wat de runs laten zien

- De tweede beurt mislukt wanneer de spraak van de AI uit zichzelf eindigde, en ook voor de eigen
  track van de vastgehouden stream, dus de microfoonbron is dood voor elke gebruiker, niet alleen
  voor `SpeechRecognition`.
- EP herstelt de opname (4 van 4 tegenover 2 van 13, p ongeveer 0.006 als het geen verschil
  maakte) maar niet het volume; HS herstelt het volume maar niet de opname; beide samen
  herstelden beide.
- Met Deepgram (ronde 4) mislukt beurt 2 met EP elke keer, en afkappen herstelt hem; ElevenLabs
  nam met EP wel op. EP is dus geen mitigatie voor elke engine. Kleine aantallen, niet gelogd.
- Native deed het in ronde 4 slechter dan in ronde 1 tot 3: beurt 1 in 5 van 11 tegenover 14 van
  15 eerder, en beurt 2 mislukte ondanks EP. Met en zonder de lifecycle-helper even slecht. Wat
  er sinds oktober veranderde, is niet bekend.
- Ronde 5: de toestemmingsvraag verklaart de mislukte eerste beurten van native niet (3 van 10
  zonder vraag, tegenover 5 van 11 mét in ronde 4). Afkappen helpt native ook niet meer: beurt 1
  lukte 1 van 5 keer na afkappen, tegenover 7 van 8 in oktober. Native mislukt nu dus vrijwel los
  van wat de audio van de AI doet, en zonder dat de microfoon zichtbaar start. Deepgram houdt het
  patroon uit ronde 4: beurt 1 lukt, beurt 2 na een uitgesproken AI niet.
- Ronde 6: zonder het uitspelende clipje bij Reply nam Deepgram in beurt 2 op in 3 van 3 runs,
  tegenover 0 van 2 in ronde 5 en geen enkele keer in ronde 4. De aantallen zijn klein, maar
  Deepgram mislukte daarvoor herhaalbaar. Dat spreekt de uitsluiting van het clipje in K9
  tegen, die op test 12 van ronde 1 rust (native, zonder EP, één run). In elk geval voor
  Deepgram op iOS 27.2.1 geldt die uitsluiting niet. Native herstelt er niet door.
- Ronde 7: zonder HS lukte native beurt 1 in 5 van 5 runs, tegenover 5 van 18 in rondes 5 en 6.
  Of dat komt door het wegvallen van de tweede opname of door de start in de tik zelf, is niet
  bekend. Beurt 2 mislukt nu juist herhaalbaar, met `audio-capture` na ongeveer 60 s en zonder
  dat de microfoon zichtbaar start.
- Ronde 8: afkappen redt native beurt 2 niet meer (0 van 3; in oktober 8 van 8). Bij native hangt
  de fout in beurt 2 dus niet af van hoe de AI-spraak eindigde. Beurt 1 zonder HS lukte over
  rondes 7 en 8 in 8 van 10 runs: veel beter dan daarvoor, maar niet altijd.
- Ronde 9: `stop()` in plaats van `abort()` helpt native beurt 2 niet (0 van 2).
- Rondes 5 tot en met 9 passen bij WebKit-bug 321436 (gelezen op 12-12-2026, status NEW,
  InRadar, geen reactie van Apple). Melders zien sinds iOS 27 dat elke herkenningssessie na de
  eerste doof blijft, ook zonder audio op de pagina. Herladen helpt niet, Safari geforceerd
  afsluiten wel, en na 45 tot 90 s zonder activiteit herstelt het vanzelf. `stop()` in plaats van
  `abort()`, een instantie hergebruiken en `getUserMedia` vooraf helpen niet. `getUserMedia` en
  de herkenning kunnen er niet naast elkaar bestaan. Dat laatste past bij de slechtere beurt 1 met
  HS. Een eigen afleiding, niet getoetst: als de doofheid een herlaadbeurt overleeft, verklaart
  dat de mislukte eerste beurten na een run die minder dan een minuut eerder eindigde.
- Geen experiment in strikte zin: de runs waren niet gerandomiseerd, de EP-runs kwamen eerst in
  ronde 2, en de telefoon werd vóór ronde 2 opnieuw opgestart.
- Niet begrepen: waarom beide maatregelen werken, de mislukte eerste beurten (14, 18, 19, 21,
  test 4 van ronde 2, test 1 van ronde 3), en de stille AI in tests 20 en 21.

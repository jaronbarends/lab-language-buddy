---
titel: Openstaande kwesties
status: discovery
datum: 2026-11-06
kernvraag: Welke vragen stonden open toen het plan werd afgebouwd of toen een journaal sloot, en wat is er per vraag bekend en niet bekend?
doel-records:
  - "per kwestie een record zodra er een besluit valt"
---

# JNL-004 — Openstaande kwesties

**Kernvraag.** Welke vragen stonden open toen het plan werd afgebouwd of toen een journaal sloot,
en wat is er per vraag bekend en niet bekend?

**Hoofdboodschap.** Het plan eindigde met negen open vragen. Dit journaal neemt ze over als
kwesties, met de bevindingen, cijfers en voorbehouden zoals het plan ze vastlegde. Niets is hier
besloten: waar een kwestie een status heeft (bewust geaccepteerd, niet gedaan, uitgesteld,
gedeeltelijk gemitigeerd), is dat de status uit het plan. Richtingen die het plan noemt zijn
onbevestigde ideeën, geen besluiten. Sinds 2026-11-08 staan hier ook vier kwesties uit JNL-003
(Animatie van chatbubbels), dat die dag sloot terwijl ze nog openstonden: K10 tot en met K13. K10
was daar al besloten, maar is niet gebouwd; K11 en K12 zijn daar geparkeerd; K13 was een
opruimpunt dat bleef liggen. Sinds 2026-11-09 staat hier ook K14, de bescherming van de
serverroutes, die uit JNL-001 (Instapjournaal: de software-balans) kwam toen dat sloot. Sinds
29-12-2026 staat hier ook K15, het wachten op de microfoon, dat uit een spec-gesprek kwam en niet
uit een gesloten journaal.

**Hoe dit is gemaakt.** K1 tot en met K9 zijn overgenomen uit de open vragen van `docs/plan.md`
bij de overzetting van het plan naar het grootboek (HDR-015). Bewoording en getallen zijn niet
aangepast. K10 tot en met K13 zijn op 2026-11-08 overgenomen uit JNL-003, met de bevindingen en
voorbehouden zoals ze daar stonden. K14 is op 2026-11-09 overgenomen uit JNL-001, K7. K1 kreeg op
2026-11-10 een scherpere titel (eerst: "Er zijn geen tests; review is de enige kwaliteitspoort") en
een gedateerde aanvulling; de tekst uit het plan staat er ongewijzigd boven. K9 kreeg op
11-12-2026 een gedateerde aanvulling over Deepgram, onder de tekst uit het plan, en op 14-12-2026
een tweede, plus een verwijzing ernaar bij de uitgesloten stille clip. K14 kreeg op 18-12-2026 een
gedateerde aanvulling met de discovery en de spike van 17 en 18-12-2026, en dezelfde dag een eerste
besluit (PDR-022, Gasten gebruiken de app zonder account, via uitnodigingslinks). Op 21-12-2026
kwam er een tweede aanvulling bij, met de besluiten over de eenheid van gebruik, een maximale
gesprekslengte, de STT-provider, de check, Jaróns eigen toegang, het ontgrendelen via Safari en de
afscherming van Convex, en wat één call kan kosten; de lijst "Nog open" verhuisde daarbij van de
eerste aanvulling naar de tweede. Dezelfde dag zijn die besluiten geboekt in ADR-033 (Elke betaalde
route controleert en telt de link vóór de leverancier), met een slotalinea onder K14. Op
29-12-2026 kwam er een aanvulling bij over de vangnetten bij de leveranciers en het README-punt,
waarmee K14 besloten is; K1 kreeg die dag een gedateerde regel. K15 is op 29-12-2026 geschreven,
uit het gesprek over een geluid wanneer de microfoon klaar is en de meting die daaruit volgde; K6
kreeg die dag een verwijzing ernaar.

## Kwesties

| # | Kwestie | Status |
|---|---|---|
| K1 | `src/` heeft geen testsuite | geparkeerd (heroverwegen op 01-02-2027, of eerder bij een regressie in productie die een test had gevangen) |
| K2 | De Spaanse vlag is 81 KB | open (niet gedaan) |
| K3 | Een sessie beëindigen is één tik en niet terug te draaien | open (consistent met de opdracht) |
| K4 | "Cancel edit" breekt af op een 320px-viewport | open (niet opgelost) |
| K5 | Knoppen onder het toetsenbord tijdens het bewerken | geparkeerd (bewust geaccepteerd voor nu, later heroverwegen) |
| K6 | Audio bufferen terwijl de Deepgram-socket opent | geparkeerd (niet gebouwd, uitgesteld) |
| K7 | De invariant van het vastgehouden antwoord heeft geen enkele eigenaar | geparkeerd (uitgesteld) |
| K8 | De twee Gemini-wrappers en -routes zijn bijna-kopieën | geparkeerd (uitgesteld) |
| K9 | Native engine op iPhone: zacht geluid en geen opname in de tweede beurt | open (opname: Deepgram gerepareerd met ADR-032, native op iOS 27 wacht op WebKit-bug 321436; volume niet onderzocht op iOS 27) |
| K10 | Meelezen: de highlight start pas als de tekst volledig zichtbaar is | besloten, niet gebouwd (JNL-003, K5) |
| K11 | De spraak start pas als de bubbel zijn eindmaat heeft | geparkeerd (JNL-003, K12) |
| K12 | De denkbubbel wacht ook na een Retry 800ms | geparkeerd (JNL-003, K15) |
| K13 | De AI-tak in `TurnBubble` is dode code | open (JNL-003, opruiming die bleef liggen) |
| K14 | Hoe de serverroutes te beschermen (vervolg op ADR-002) | besloten (gasten in PDR-022, het mechanisme in ADR-033, de schermen voor gasten in PDR-023; geland op 28-12-2026 op de branch guest-access, gereconcilieerd in DFT-013; de vangnetten bij de leveranciers en het README-punt besloten op 29-12-2026) |
| K15 | Wachten op de microfoon: hoorbaar maken of wegnemen | besloten (het wachten korter in ADR-034, van ~1,65 naar ~1,07 s op de iPhone; hoorbaar gemaakt met een geluid in PDR-024) |

Open betekent dat er niets over is besloten of gedaan; geparkeerd dat het bewust is uitgesteld of
geaccepteerd; besloten, niet gebouwd dat het besluit er is en de code nog niet. Tussen haakjes
staat de status uit het plan, of bij K10 tot en met K13 de plek in JNL-003 waar de kwestie vandaan
komt.

### K1 — `src/` heeft geen testsuite

**Wat er open staat.** Er zijn geen tests, dus review is nu de enige kwaliteitspoort.

**Wat de bron zegt.** `word-timing.ts` en de reducer zijn pure code en zouden bij Vitest passen.
De Gemini-aanroep zit nu in `askGemini`, zodat de foutpaden van de route getest kunnen worden
met die aanroep vervangen.

**Aangevuld op 2026-11-10.** De vraag is nu: krijgt `src/` een testsuite, dus een testrunner (een
script in `package.json` dat tests onder `src/` draait), en wat wordt er getest? De twee alinea's
hierboven komen uit het plan en kloppen niet meer helemaal:

- Er zijn wel tests, maar alleen onder `scripts/`, voor de tooling die documenten herschrijft
  (`npm run test:scripts`); zo besliste HDR-017 (Geen testsuite, behalve scripts die documenten
  herschrijven). Onder `src/` staat geen testbestand en geen testrunner, volgens de stand van
  2026-11-10 in HDR-028 (Mutatietests bij het risky-regime zijn geparkeerd tot `src/` een
  testsuite heeft).
- Review is niet de enige poort. Voor `src/` leunt de staffel op lint en typecheck, ook bij
  `risky` (triage-vraag 4, volgens HDR-028). Wat audio, opname of layout raakt, krijgt daarnaast
  een handmatige test op een echte iPhone.

**Wat ervan afhangt.** HDR-028 gaat pas weer open als `src/` een testrunner krijgt. De vragen
die dan op tafel liggen (wie de mutaties draait, alleen `risky` of ook `normal`, handmatig of met
een tool) staan in dat record.

**Niet besloten.** Of `src/` een suite krijgt, welke runner, en wat er getest wordt. De richting
uit het plan (Vitest, `word-timing.ts`, de reducer, `askGemini`) is niet aan de huidige code
getoetst.

**Geparkeerd op 29-12-2026 (Jarón).** Bij het README-punt van K14 bleek een testsuite voor `src/`
het grootste stuk van "de lat hoger leggen". Jarón wil op den duur mogelijk een suite, maar niet
nu. Heroverwegen op 01-02-2027, of eerder zodra er een regressie in productie komt die een test
had gevangen, wat het eerst komt. Niets herinnert aan de datum; die staat alleen hier en in de
tabel. Tot er een besluit valt, geldt HDR-017.

Verwant: HDR-017 (Geen testsuite, behalve scripts die documenten herschrijven), HDR-028
(Mutatietests bij het risky-regime zijn geparkeerd tot `src/` een testsuite heeft)

### K2 — De Spaanse vlag is 81 KB

**Wat er open staat.** De Spaanse vlag (het volledige wapenschild) is 81 KB, tegen ongeveer 250
bytes voor elk van de andere vijf. Het detail is onzichtbaar op 24 px, en de vlag is in feite de
hele vlaggenpayload.

**Wat de bron zegt.** Hier is niets mee gedaan.

Verwant: ADR-016 (Vlaggen: flag-icons)

### K3 — Een sessie beëindigen is één tik en niet terug te draaien

**Wat er open staat.** Het beëindigen van een sessie vraagt geen bevestiging en er wordt niets
bewaard.

**Wat de bron zegt.** Dit is consistent met de opdracht, maar de knop staat naast Reply.

### K4 — "Cancel edit" breekt af op 320px

**Wat er open staat.** Op een viewport van 320px breekt "Cancel edit" af, met 2,2px, en de
andere knoppen in dezelfde rij ook.

**Wat de bron zegt.** 320px is de oorspronkelijke iPhone SE en iPhones met Display Zoom; iOS
26-toestellen zijn verder 375px of breder. Niet opgelost: die 2,2px dichten betekent een gap,
een lettergrootte of de zijmarge van het scherm aanpassen, en daar was niet om gevraagd.

Verwant: PDR-008 (Knoppen)

### K5 — Knoppen onder het toetsenbord tijdens het bewerken

**Wat er open staat.** Edit, Cancel edit en Send worden tijdens het bewerken deels of geheel
bedekt door het toetsenbord.

**Wat de bron zegt.** Jarón zag dit op een iPhone met een lang concept, met de app aan het
beginscherm toegevoegd. Met het toetsenbord open in de staat `editing` komen Edit en Cancel edit
onder het toetsenbord te liggen en wordt Send deels bedekt door de accessoirebalk van het
toetsenbord (de pijltjes en het vinkje). Bij heel korte concepten wordt een kleiner deel
bedekt; dat is gemeld, niet gemeten. In een Safari-tab staan de knoppen boven het toetsenbord,
maar worden ze bedekt door de adresbalk van Safari en de accessoirebalk. Het vinkje op de
accessoirebalk sluit het toetsenbord en maakt de knoppen vrij. De oorzaak is de `100dvh`-kolom,
die het toetsenbord niet verkleint; de 40vh-begrenzing van de tekst maakt het erger maar is niet
de hele oorzaak. Het is voor nu geaccepteerd en wordt in een latere fase heroverwogen (besluit
van 2026-10-02). Het versoepelt de eis uit de opdracht dat Send, Edit en Cancel bruikbaar blijven
met het toetsenbord open.

**Richtingen (onbevestigde ideeën, geen besluiten).** Dat het scherm de hoogte van
`window.visualViewport` volgt, eerst als spike; dat de bediening tijdens het bewerken boven de
editor komt; en de viewport-instelling `interactive-widget`, waarvan het gedrag in iOS Safari
niet is gecontroleerd.

Verwant: ADR-023 (Safari/iPhone: safe area en geaccepteerde beperkingen)

### K6 — Audio bufferen terwijl de Deepgram-socket opent

**Wat er open staat.** De recorder start pas als de socket open is. Wat eerder wordt gezegd
wordt dus niet opgenomen, en het scherm toont "Preparing mic…" tot het zover is.

**Wat de bron zegt.** Dit kwam naar voren in de review van de fase waarin de Deepgram-provider
werd gebouwd. Het alternatief is `MediaRecorder` starten direct na `getUserMedia`, de chunks in
volgorde bewaren (de eerste draagt de WebM-header) en ze versturen zodra de socket open is: geen
verloren woorden en geen wachttijd voor het spreken. Het kost code voor de volgorde en voor
sneller-dan-realtime doorsturen, en het eerste transcript komt in één golf. Nog niet gebouwd.
Gemeten op een iPhone na die review: het opzetten van de microfoonverbinding duurt ongeveer 1,5
seconde, wat Jarón te lang vindt; dit moet daarom op een later moment worden gebouwd.

Verwant: ADR-011 (Deepgram-provider), K15 (Wachten op de microfoon: hoorbaar maken of wegnemen;
toegevoegd 29-12-2026)

### K7 — De invariant van het vastgehouden antwoord heeft geen enkele eigenaar

**Wat er open staat.** `pendingReply` hoort alleen te bestaan zolang de evaluatie van de laatste
gebruikersbeurt `pending` is. `AI_TURN_RECEIVED`, `EVALUATION_RECEIVED`, `EVALUATION_FAILED` en
`lastUserTurnIsBeingEvaluated` controleren dat elk afzonderlijk, en het type zegt het niet.

**Wat de bron zegt.** Dit kwam naar voren in de review van de fase waarin de evaluatie werd
gebouwd en is uitgesteld. Het is geen probleem zolang geen enkele actie het wachten kan
beëindigen. Zodra er een wordt ontworpen (annuleren, opnieuw proberen), maak dan eerst één
helper `releaseHeldReply(state)` in de reducer waar elke zo'n actie doorheen gaat, en verplaats
het vastgehouden antwoord pas in het type van de evaluatie als dat niet genoeg is.
`DEV_FORCED_TURN_STATE` kan elke combinatie zetten, maar alleen de stepper gebruikt die.

Verwant: ADR-018 (Sessiestate: één reducer, beurtstatus als discriminated union)

### K8 — De twee Gemini-wrappers en -routes zijn bijna-kopieën

**Wat er open staat.** `askGemini` en `askGeminiForEvaluation` herhalen de key-controle, de
aanroep van `interactions.create`, de controle op lege uitvoer en het parsen van de JSON; de twee
`route.ts`-handlers herhalen het foutpad.

**Wat de bron zegt.** Dit kwam naar voren in dezelfde review als K7 en is uitgesteld. De modellen
zijn bewust aparte constanten, en de evaluatie-aanroep heeft nu `store: false`, dus ze verschillen
al. Maak een helper zoals `callGeminiJson` bij de derde Gemini-aanroep, of wanneer de twee
blijvend uiteenlopen, zodat de parameters dan bekend zijn.

Verwant: ADR-019 (Chat-API en gespreksgeschiedenis)

### K9 — Native engine op iPhone: zacht geluid en geen opname in de tweede beurt

**Wat er open staat.** Twee problemen met de native engine op een iPhone, gevonden op 2026-10-13
bij het zoeken naar "het tweede bericht van de AI is zachter". Voor beide is er sinds 2026-10-14
een mitigatie (een vroege pauze in de playback-hook, een vastgehouden microfoonstream in
`native.ts`) en geen van beide is begrepen. Alle runs staan samengevat in `docs/ios-stt-runs.md`.
De ontwikkelomgeving staat weer op `NEXT_PUBLIC_STT_PROVIDER=native` (2026-10-14).

**Zacht geluid.** Op een iPhone met de native engine is alles wat de AI daarna zegt zachter zodra
de microfoon is gebruikt. Als de gebruiker het gesprek begint, is zelfs het eerste AI-bericht
zacht; als de AI begint, is het eerste bericht luid en zijn de latere dat niet. De TTS-provider
doet er niet toe (Azure en Google allebei), en de playback-hook is niet de oorzaak: het gedeelde
`Audio`-element houdt `volume` op 1, staat niet gedempt, en `navigator.audioSession.type` blijft
de hele tijd `auto`, zodat de pagina niet kan zien wat iOS verandert. Met Deepgram op dezelfde
iPhone was geen verschil in volume te horen, zowel als de AI begon als als de gebruiker begon
(op het gehoor, niet gemeten). De native engine maakt het dus zacht, en de eigen `getUserMedia`
van de app met de standaardconstraints doet dat niet.

**Geprobeerd, werkte niet.** `navigator.audioSession.type = "playback"` in `unlockAudio()` en
vóór `play()`: het volume bleef laag, en in een pagina die dit had gezet faalde `getUserMedia`
van Deepgram met `InvalidStateError: AudioSession category is not compatible with audio
capture`. Zet het niet. Teruggedraaid; er staat niets van in de code.

**Niet geprobeerd.**
- `echoCancellation`, `noiseSuppression` en `autoGainControl` op `false` in
  `getUserMedia({ audio })` (`deepgram.ts`). Alleen de moeite waard als Deepgram alsnog zacht
  blijkt te zijn, wat niet zo was.
- Afspelen via een `AudioContext` in plaats van het `<audio>`-element. Nu minder waarschijnlijk
  dat het helpt: het speelt via dezelfde audiosessie.
- Vanaf de Start-klik een microfoonstream open houden. Dit werd eerst afgewezen op de
  redenering dat een open opname iOS in play-and-record houdt en de spraak zacht maakt. Het is
  nooit zo geprobeerd, en een stream die *naast de native herkenning* wordt vastgehouden bleek
  het volume juist te herstellen (zie hieronder).

**Geen opname in de tweede gebruikersbeurt: gevonden op 2026-10-14, gemitigeerd, niet begrepen.**
Het loggen van elk `SpeechRecognition`-event en de events van het audio-element op een iPhone
liet zien dat iOS de engine niet beëindigt: één sessie start, `audiostart` vuurt, en daarna komt
er niets; na 20 tot 40 s volgt `error: audio-capture` ("Source is stopped"). De eigen track van
de vastgehouden stream eindigt ook, en met Deepgram gebeurde het één keer als een gesloten
socket (geen audiodata). De microfoonbron is dus dood voor elke gebruiker en het ligt niet aan de
Web Speech API. Het gebeurt wanneer de spraak van de AI **tot het natuurlijke einde** speelde
vóór de beurt van de gebruiker, en vooral in de **tweede** beurt:
- met natuurlijke einden nam beurt 2 op in 2 van de 13 runs en beurt 1 in 14 van de 15;
- met de vroege pauze nam beurt 2 op in 4 van de 4 (p ongeveer 0,006 als het geen verschil
  maakte);
- toen Reply de AI afkapte, nam het op in 8 van de 8.

Geen strikte A/B: de runs waren niet gerandomiseerd en de telefoon is herstart tussen de runs met
vroege pauze en de meeste andere.

Werkhypothese, niet aangetoond: het natuurlijke einde van de AI-audio *nadat de microfoon één
keer is gebruikt* breekt de volgende opname, wat zou passen bij beurt 1 die goed gaat.

Uitgesloten door runs:
- de stille clip van `unlockAudio()` die nog speelt als de herkenning start (voor Deepgram op
  iOS 27.2.1 weerlegd, zie de aanvulling van 14-12-2026);
- een start te kort na het einde (mislukkingen kwamen bij 0,2 s en bij 23 s, successen bij 0,2 s
  en bij 27 s);
- `audioSession.type = "play-and-record"` vóór `start()`;
- de herstartlogica in `native.ts` (één sessie, nooit beëindigd);
- het `statechange`-event bij `ended` (het vuurt ook in runs die wel opnamen, en niet in een run
  die faalde).

`audioSession.state` is `undefined` op deze iPhone; `type` blijft `auto`.

De mitigatie zit in de playback-hook: de spraak wordt 0,15 s vóór het einde gepauzeerd en
`AI_SPEECH_FINISHED` wordt van daaruit verstuurd, zodat het element nooit eindigt; het derde
AI-bericht speelde nog. Met het controle-interval van 50 ms snijdt dit 0,10 tot 0,15 s van het
einde van elke spraak. Jarón luisterde op een iPhone en op desktop Chrome: de audio heeft aan het
einde genoeg stilte, zodat er geen gesproken tekst verloren ging (welke TTS-providers en zinnen
zijn gecontroleerd is niet vastgelegd).

Ook onverklaard: mislukte eerste beurten af en toe (ongeveer 1 op 8 zonder de vroege pauze), en,
vlak vóór de telefoon werd herstart, runs waarin de AI helemaal geen geluid gaf terwijl het
playback-log er normaal uitzag.

**Desktop Chrome met een Bluetooth-headset.** Het tweede AI-bericht begint op vol volume en zakt
na ongeveer een zin. Met de Windows-instelling "andere geluiden verminderen wanneer een
communicatie-activiteit wordt gedetecteerd" op "Do nothing" zakte het nog steeds; met de headset
uit was het beter (volume niet gemeten). De waarschijnlijke oorzaak is dat de headset naar zijn
belprofiel (HFP) schakelt zodra de microfoon opent, wat buiten de app valt. Niet geprobeerd: de
headset voor uitvoer en een andere microfoon voor invoer. Op 2026-10-14 testte Jarón desktop
Chrome met dezelfde headset met beide mitigaties (de vroege pauze en de vastgehouden
microfoonstream) aanwezig, en de daling trad niet op. Dat verzwakt de HFP-verklaring (een headset
die naar zijn belprofiel schakelt had met een open stream ook moeten dalen); de oorzaak blijft
onbekend. Het volume is op het gehoor beoordeeld, niet gemeten.

**Zacht geluid: gemitigeerd op 2026-10-14 door een microfoonstream vast te houden.** De vroege
pauze raakt het volume niet: daarmee is de AI in beurt 2 nog steeds zachter dan in beurt 1 (op
het gehoor). `native.ts` opent nu een `getUserMedia({ audio: true })`-stream die niets leest,
vóór de eerste sessie start, en geeft hem vrij in `stop()`; daarmee klinkt de AI in beurt 2 even
luid als in beurt 1 (3 gelogde runs, plus 2 met ook de vroege pauze, op het gehoor, met één vaste
zin zodat de woorden van de AI niet uitmaakten). Het herstelt de opname niet (0 van 3 in beurt 2
zonder de vroege pauze), dus beide zijn nodig. Waarom het werkt is niet bekend. Met Deepgram als
STT-engine was het verschil er al niet of veel kleiner.

**Neveneffecten van de vastgehouden stream, niet gecontroleerd.** De microfoonindicator staat aan
zolang de native engine luistert, zoals bij Deepgram al zo was; een geweigerde microfoon wordt
door de engine gemeld, niet door de stream; een stream die uit zichzelf sterft wordt niet
opgemerkt.

**Beide mitigaties draaien in elke browser, zonder platformcontrole.** De problemen zijn op de
iPhone gezien; op desktop werd de spraak ook zachter en de mitigatie voorkwam dat ook, en dat de
herkenning niet start is op desktop niet gezien. Jarón koos ervoor geen onderscheid tussen
platforms te maken, om de code eenvoudig te houden. Als de mitigatie op de iPhone niet meer nodig
is, is ze op desktop waarschijnlijk ook niet nodig.

**Als dit wordt opgepakt (richting uit de bron, geen besluit).** Draai de native engine op een
iPhone met beide mitigaties langer dan deze runs (de mislukte eerste beurten), en maak uit of
iOS toch standaard Deepgram moet gebruiken. De native standaard van 2026-10-12 rustte op een
indruk uit de spike; Jarón liet hem op 2026-10-14 staan.

**Aangevuld op 11-12-2026: Deepgram mislukt in de tweede beurt.** Gevonden bij het testen van de
gedeelde lifecycle-helper (F2) op een iPhone met Deepgram als STT-engine; de iOS-versie is niet
vastgelegd. De runs staan als ronde 4 in `docs/ios-stt-runs.md`.

- Speelde de spraak van de AI tot het einde, dan mislukte beurt 2 elke keer (ongeveer 3 tot 4
  runs, ook na herladen): Deepgram sloot de socket met code 1011, "did not receive audio data or
  a text message within the timeout window" (NET-0001). Op `main`, zonder de helper, gebeurde
  hetzelfde, dus de fout hoort hier en niet bij F2.
- Kapte Jarón de AI af met Reply, dan nam beurt 2 op (3 van 3).
- Met ElevenLabs als engine en de AI tot het einde nam beurt 2 op (1 tot 2 runs).

Wat dit verandert aan het beeld hierboven:

- De vroege pauze staat voor elke engine aan (`use-audio-playback.ts`), en toch mislukte Deepgram
  elke keer. Voor de native engine herstelde ze de opname (4 van 4); voor Deepgram is ze niet
  genoeg, en afkappen wel. Waarom is niet bekend.
- Met de native engine was de fout intermitterend, met Deepgram is hij herhaalbaar. Een hypothese
  is daarmee in een paar runs te toetsen (een gevolg, geen besluit).
- ElevenLabs nam wel op. Dat past niet bij "de microfoonbron is dood voor elke gebruiker"
  hierboven, maar rust op één of twee runs. Een verschil dat een spoor kan zijn, niet getoetst:
  ElevenLabs leest de microfoon via een `AudioContext` met een worklet, Deepgram via een
  `MediaRecorder` op de stream.

Het microfoonstipje van iOS ging in een mislukte beurt eerst aan en vóór Send weer uit.
Vermoedelijk is dat de eigen teardown van de engine nadat Deepgram de socket sloot. Had iOS de
microfoon gestopt, dan was naar verwachting de recorder gestopt en had de app "The microphone
stopped." gemeld, niet de socketfout. Niet nagegaan.

**Aangevuld op 11-12-2026, later die dag: native mislukt nu ook vaak in beurt 1.** Bij stap 3 van
F2 (native) op dezelfde iPhone, steeds na herladen. De runs staan in ronde 4 van
`docs/ios-stt-runs.md`.

- Beurt 1 lukte in 5 van de 11 runs: 3 van 6 met de helper, 2 van 5 met de oude `native.ts` (de
  wijziging tijdelijk opzij gezet). De helper is dus niet de oorzaak. In oktober lukte beurt 1 in
  14 van 15. Een mislukte beurt 1 gaf geen melding en geen tekst; het microfoonstipje kwam niet,
  of kwam en verdween snel.
- Beurt 2, met de AI tot het einde, mislukte in beide runs waarin hij werd geprobeerd (één per
  versie): na lang wachten `audio-capture`. In oktober nam beurt 2 met de vroege pauze 4 van 4
  keer op.
- iOS vroeg na elk herladen opnieuw om toegang tot de microfoon. Dat is het standaardgedrag van
  Safari zolang de microfoon voor een site op "Vraag" staat; op "Sta toe" onthoudt Safari de
  toestemming (WebKit bug 215884). Of de vraag in oktober ook kwam, is niet vastgelegd.

Wat dit verandert:

- Sinds oktober is er iets veranderd waardoor native en Deepgram op deze iPhone slechter opnemen.
  Een iOS-update is een vermoeden: de iOS-versie van toen is niet vastgelegd. De vroege pauze
  lijkt voor geen van beide meer genoeg. ElevenLabs haalde vandaag als enige ook beurt 2.
- Native is de standaard-STT-engine (ADR-009, STT: providerkeuze en configuratie). Of dat zo
  blijft, ligt bij Jarón en hoort niet bij F2.
- Richting (onbevestigd idee, geen besluit): zet de microfoon voor de site in Safari op "Sta toe"
  en herhaal beurt 1 een paar keer. Verdwijnen de mislukte eerste beurten, dan speelt de
  toestemmingsvraag mee.

**Aangevuld op 14-12-2026: Deepgram gerepareerd, native wacht op Apple.** Getest op 12-12-2026 op
dezelfde iPhone, nu met iOS 27.2.1 en de microfoon voor de site in Safari op "Sta toe". De runs
staan als rondes 5 tot en met 9 in `docs/ios-stt-runs.md`.

- **Deepgram is gerepareerd met ADR-032 (Reply ontgrendelt audio alleen bij afkappen).** Het
  verschil tussen afkappen en de vroege pauze zat niet in de AI-spraak, maar in het stille clipje
  dat Reply via `unlockAudio()` start. Na een uitgesproken AI speelde dat tot het einde terwijl de
  microfoon openging; bij afkappen pauzeert de playback-hook het volgens de code in dezelfde tik
  (uit de code gelezen, niet op de telefoon waargenomen). Zonder het
  clipje nam Deepgram beurt 2 op in 3 van 3 runs. Daarvoor mislukte hij elke keer, ook met "Sta
  toe". De uitsluiting van het clipje hierboven geldt dus niet voor Deepgram op iOS 27.2.1.
  Waarom een uitspelend clipje de opname breekt, is niet begrepen.
- **De toestemmingsvraag speelt niet mee.** Met "Sta toe" lukte native beurt 1 in 3 van 10 runs,
  tegenover 5 van 11 met de vraag.
- **Native loopt tegen een WebKit-bug aan.** Bug 321436 (gelezen op 12-12-2026: status NEW,
  InRadar, geen reactie van Apple) beschrijft wat we zien. Sinds iOS 27 blijft elke
  herkenningssessie na de eerste doof, ook zonder audio op de pagina. Herladen helpt niet,
  Safari geforceerd afsluiten wel, en na 45 tot 90 s zonder activiteit herstelt het vanzelf.
  `getUserMedia` en de herkenning kunnen er niet naast elkaar bestaan, wat verklaart waarom de
  vastgehouden stream beurt 1 slechter maakte. Daarmee is ook duidelijk wat er sinds oktober
  veranderde: iOS 27.
- **Geprobeerd en niet gebouwd.** Zonder vastgehouden stream lukte native beurt 1 in 8 van 10
  runs, maar beurt 2 mislukte steeds (0 van 8, ook na afkappen). `stop()` in plaats van `abort()`
  hielp beurt 2 niet (0 van 2), net als bij de melders van de bug. Beide zijn teruggedraaid. De
  stream blijft, omdat hij op desktop het volume beschermt en native op iOS 27 in beurt 2 met of
  zonder stream niet werkt.
- **De enige gemelde workaround** (twee melders): laat de browser vóór elke sessie iets
  uitspreken met `speechSynthesis`, start de herkenning direct daarna met korte sessies
  (`continuous = false`), en breek een sessie nooit af met `stop()` of `abort()`. Voor deze app
  betekent dat een hoorbare uiting per sessie, en dat Send, Edit en Cancel de herkenning niet meer
  mogen beëindigen. Of een stille uiting ook werkt, heeft niemand geprobeerd. Niet gebouwd.
- **Besluit van Jarón (14-12-2026): wachten op Apple.** Er wordt niet om de bug heen gebouwd.
  Heroverwegen na een iOS-update: lees de status van bug 321436 na en probeer native beurt 2 een
  paar keer. Welke engine de standaard is, staat hier los van (ADR-009, STT: providerkeuze en
  configuratie) en ligt bij Jarón.
- **Nog open.** Het zachte volume, de andere helft van deze kwestie, is op iOS 27 niet onderzocht.

Verwant: ADR-010 (Native engine op iPhone: herstart en twee mitigaties), ADR-032 (Reply
ontgrendelt audio alleen bij afkappen). De runs: `docs/ios-stt-runs.md`.

### K10 — Meelezen: de highlight start pas als de tekst volledig zichtbaar is

**Wat er open staat.** Het besluit is er, de code niet: de meelees-highlight start nog steeds
zodra de state `aiSpeaking` is, terwijl de tekst van het antwoord nog infaadt.

**Wat de bron zegt.** Besloten door Jarón op 2026-10-23 (JNL-003, K5): de highlight start pas als
de tekst volledig zichtbaar is, dus na de fade (op 550 ms), niet aan het einde van de scale
(350 ms). De prijs is een vertraging van ongeveer de duur van de onthulling; blijkt die merkbaar,
dan is dit de kwestie om te heropenen. Onder reduced motion is er geen onthulling, dus ook geen
vertraging (JNL-003, K8). Hoe de highlight wordt tegengehouden (de start van de audio, de
`spokenWordCount` of alleen de styling) is een bouwdetail, niet besloten, en vraagt eerst een blik
op de playback-hook.

Verwant: PDR-015 (Markering van het gesproken woord), PDR-013 (Animatie van bubbels). Overgenomen
uit JNL-003 (Animatie van chatbubbels), K5, op 2026-11-08.

### K11 — De spraak start pas als de bubbel zijn eindmaat heeft

**Wat er open staat.** Jarón wil dat de spraak van de AI pas start als de bubbel zijn eindmaat
heeft. Er is niets gebouwd.

**Wat de bron zegt.** Geparkeerd op 2026-10-27 tot het in de praktijk hindert (JNL-003, K12). Het
TTS-verzoek start als het antwoord binnenkomt, samen met de animatie (`use-audio-playback.ts`), en
de gemeten kloof tussen antwoord en spraak was ongeveer 0,85 s voor 240 tekens en 1,55 s voor 584
(Azure, de standaardprovider; desktop Chrome, 2026-10-05, iPhone niet gemeten). De onthulling
duurt 350 ms en de fade eindigt op 550 ms, dus met een echte provider start de spraak normaal
gesproken sowieso na de animatie. Een kort antwoord, een snelle of gecachte respons, of de
mock-TTS kan eerder starten. K10 blijft zoals besloten: de highlight start na de fade (550 ms),
niet aan het einde van de scale (350 ms).

Verwant: PDR-013 (Animatie van bubbels), ADR-020 (TTS-providers en stemmen). Overgenomen uit
JNL-003, K12, op 2026-11-08.

### K12 — De denkbubbel wacht ook na een Retry 800ms

**Wat er open staat.** Na een fout drukt de gebruiker op Retry en gaat de sessie opnieuw naar
`aiThinking`. De foutstate had de wachtbubbel verwijderd, dus hij mount vers, en de laatste beurt
is nog steeds die van de gebruiker, dus `followsSentTurn` (`turns.at(-1)?.author === "user"`) is
waar en de bubbel wacht 800 ms, onzichtbaar, op een "Evaluating…"-moment dat lang geleden voorbij
is. De gebruiker ziet 800 ms niets na het drukken op Retry. Hetzelfde geldt als de thread tijdens
`aiThinking` opnieuw mount.

**Wat de bron zegt.** Gevonden in de review van JNL-003 K14 (2026-10-28) en op 2026-10-30 door
Jarón geparkeerd als niet belangrijk (JNL-003, K15). De eenvoudige oplossing, als hij wordt
opgepakt: in `conversation-thread.tsx` de vertraging alleen toepassen als de evaluatie van de
laatste gebruikersbeurt nog pending is (`evaluation.status === "pending"`), wat bij een nieuwe
verzending altijd zo is en bij een retry meestal niet. Kanttekeningen: het is een benadering (als
de chat sneller mislukt dan de evaluatie, is de evaluatie bij Retry nog pending en komt de
vertraging terug, een zeldzamer geval); het retry-pad in de reducer is niet nagelopen; en de
propnaam `followsSentTurn` belooft dan te veel, dus hernoem hem met de wijziging (bijvoorbeeld
`followsFreshTurn`; twee bestanden).

Uit dezelfde review open gelaten, beide cosmetisch en dev-only of latent: nadat de
gebruikerspreview vóór de AI-preview was verplaatst, staat een achtergebleven AI-previewantwoord
boven een nieuwe "verstuurde gebruikersbubbel"; en `.waiting` in `bubble-reveal.module.css`
hardcodet `transform-origin: top left` terwijl `.reveal` `--reveal-origin` leest, wat zou
uiteenlopen als het anker van de AI-bubbel ooit veranderde.

Verwant: ADR-031 (De AI-bubbel blijft één element, van wachten tot antwoord), ADR-021 (Fouten en
herstel). Overgenomen uit JNL-003, K15, op 2026-11-08.

### K13 — De AI-tak in `TurnBubble` is dode code

**Wat er open staat.** `TurnBubble` heeft nog takken voor een AI-beurt (het anker op
`turn-bubble.tsx:37-38`, het label `"AI: "` op regel 50), maar krijgt alleen beurten van de
gebruiker: de thread rendert hem alleen voor `author === "user"` (`conversation-thread.tsx:101-111`)
en de dev-preview maakt een beurt met `author: "user"` (`user-bubble-preview-store.ts:53`). De
AI-bubbel is sinds 2026-10-23 een eigen component, `AiBubble` (ADR-031), met zijn eigen versie van
die markup.

**Wat de bron zegt.** In JNL-003 genoteerd als opruiming die bleef liggen: "de AI-tak in
`TurnBubble` is dode code en de markup ervan is gedupliceerd in `AiBubble`". Op 2026-11-08
nagekeken in de code (commit 9c15d01): nog steeds zo. Er is niets over besloten.

**Richting (onbevestigd idee, geen besluit).** De AI-takken weghalen en de prop van `TurnBubble`
versmallen tot een gebruikersbeurt, zodat het type zegt wat de component krijgt.

Verwant: ADR-031 (De AI-bubbel blijft één element, van wachten tot antwoord). Overgenomen uit
JNL-003 ("Waar je verder gaat"), op 2026-11-08.

### K14 — Hoe de serverroutes te beschermen (vervolg op ADR-002)

**Wat er open staat.** Niets controleert wie `/api/chat`, `/api/evaluation`, `/api/tts` of de twee
tokenroutes aanroept, en elk daarvan gebruikt een betaalde vendor-key. Iedereen die de
productie-URL kent, kan ze aanroepen. ADR-002 (De serverroutes hebben geen authenticatie van de
aanroeper, voorlopig geaccepteerd) heeft dat risico voorlopig geaccepteerd en zegt dat een nieuwe
ADR hem vervangt zodra er een beschermingsmechanisme is.

**Besluit: geparkeerd (2026-11-09, Jarón).** De kans dat iemand de productie-URL achterhaalt
beoordeelt Jarón als heel klein; dat is een inschatting, geen meting. Heroverwegen rond
2026-12-09. Er bestaat geen mechanisme dat hieraan herinnert: de datum staat alleen hier, en
Jarón houdt hem zelf bij.

**Voorwaarde voor de heroverweging.** ADR-002 noemt de bestedingslimieten per leverancier als
enige vangnet buiten de code, en Jarón heeft daar nog geen overzicht van (JNL-001, K3). Dat
overzicht hoort er bij de heroverweging te zijn; het bepaalt hoe groot de schade van een
misbruikte key zou zijn. Het is een taak van Jarón, buiten de repo.

**Wat de bron zegt.** JNL-001, K7, was nog niet onderzocht. Er is geen discovery gedaan en er ligt
geen voorstel. K7 noemde als uiteinden van de opties bescherming op platformniveau voor de
deployment (Vercel Deployment Protection, die voor het productiedomein bewust niet is ingesteld,
JNL-001 K3) en een controle binnen de routes. Voor beide geldt wat K7 vroeg: wat het kost aan
complexiteit en in de iPhone-flow. Dat is niet uitgezocht, en of Vercel Deployment Protection op
het productiedomein werkt voor aanroepen vanuit de app is evenmin nagegaan.

**Aangevuld op 18-12-2026: discovery gestart, geen besluit.** Uit het gesprek van 17 en 18-12-2026
in de lead-sessie. Hoofdboodschap: een toegangscheck via uitnodigingslinks en Convex is haalbaar en
kost per call 55 tot 135 ms als de route erop wacht; wat er gebouwd wordt, is nog niet besloten.

- **De wens verandert de doelgroep.** Jarón wil dat anderen de app kunnen gebruiken zonder account:
  bezoekers van zijn portfoliosite en mogelijke opdrachtgevers. Gebruikers met eigen instellingen
  (bijvoorbeeld de laatst gebruikte taal) kan hij zich later voorstellen. Dat botst met "one user,
  no accounts" in de README en met PDR-002 (Geen persistentie): een productbesluit dat eerst een
  PDR vraagt. Nog niet genomen.
- **Het misbruik.** Iedereen kan de routes aanroepen, ook met curl; er is geen app voor nodig. CORS
  helpt niet: de browser handhaaft het, niet de server, en een POST met `Content-Type: text/plain`
  slaat de preflight over terwijl `readRequestBody` (`chat-request.ts`) het content-type niet
  controleert. De tokenroutes geven direct toegang tot Deepgram en ElevenLabs. Een cookie is een
  bearer token: wie de waarde heeft, kan hem ook in curl meesturen. `SameSite=Lax` voorkomt alleen
  dat een andere site het cookie van een bezoeker gebruikt. Zonder frictie én zonder misbruik kan
  niet helemaal; de ontwerpvraag wordt hoeveel één anonieme bezoeker en alle bezoekers samen
  maximaal mogen kosten.
- **Richting in bespreking (geen besluit).** Een uitnodigingslink (`/i/<code>`) laat de server een
  `HttpOnly`-cookie zetten; bij elke call controleert de server de code (actief, vervaldatum,
  daglimiet) en telt hij het gebruik. Een openbare portfoliolink is met intrekken niet te beschermen,
  alleen met limieten (een daglimiet voor de code en een limiet per IP; een IP-adres is een
  persoonsgegeven, dus gehasht en kort bewaren). Persoonlijke links hebben een onraadbaar deel
  nodig. De proxy doet alleen een optimistische check (is er een cookie); de opzoeking in de
  database hoort in de route handlers (Next 16-docs, `authentication.md`). Opslag: Convex, omdat
  latere gebruikers denkbaar zijn; Upstash Redis was het kleinere alternatief voor alleen codes en
  tellers.
- **Cookies in de web-app op het beginscherm: uit bronnen, geen spike nodig.** De web-app heeft
  eigen opslag, los van Safari; sinds iOS 17.2 kopieert "Zet op beginscherm" de cookies één keer
  (release notes Safari 17.2). Door de server gezette first-party cookies vallen niet onder de
  7-dagenlimiet van ITP (webkit.org/tracking-prevention; WebKit-bug 237350). Gevolg: ontgrendelen in
  Safari en daarna de app toevoegen werkt; een al geïnstalleerde app moet dan opnieuw worden
  toegevoegd, of krijgt een ontgrendelpagina in de app.
- **De spike (18-12-2026).** Branch `spike-guest-access` (commit d157896, wordt niet gemerged), een
  Convex-dev-deployment in `eu-west-1` en een preview op Vercel in `fra1`. Eén run:

  | Meting | Mediaan | Spreiding |
  |---|---|---|
  | ping, warm (alleen netwerk) | 40 ms | 37–55 ms |
  | check, warm (20 calls na elkaar) | 55 ms | 51–65 ms |
  | check, nieuwe verbinding (5 calls, 6 s ertussen) | 116 ms | 70–135 ms |

  Convex stuurt geen `Keep-Alive: timeout`, dus Node sluit een verbinding na 4 s; tussen twee
  beurten is een nieuwe verbinding het normale geval. Per beurt liggen twee calls op het kritieke
  pad (chat, daarna TTS): ongeveer 0,1 tot 0,25 s extra. De orde van grootte staat vast, het exacte
  getal niet (één run, 5 samples in de gepaste meting).
- **Opties voor de check (geen besluit).** (1) Op de check wachten bij elke call. (2) Eén keer
  controleren, daarna een ondertekend cookie vertrouwen en het gebruik na de response tellen
  (`after()` van Next, nog na te gaan in de Next 16-docs); een budget kan dan een paar calls worden
  overschreden. (3) De check parallel aan de vendor-call draaien; een geweigerde call kost dan toch
  een vendor-call.
- **Omgeving.** Jarón zette op 17-12-2026 de function-regio van Vercel van `iad1` (Washington, nooit
  bewust gekozen) op `fra1` (Frankfurt). Elke vendor-call vertrekt nu vanuit Frankfurt; voor Azure
  TTS hangt het effect af van `AZURE_SPEECH_REGION`, waarvan de waarde hier niet bekend is. Convex
  maakt functies standaard publiek aanroepbaar; een echte check moet worden afgeschermd.
- **Besluit: gasten, via uitnodigingslinks (18-12-2026, Jarón).** Een openbare link voor de
  portfoliosite en persoonlijke links, met limieten en een telling per link; geen accounts. Gekozen
  uit drie opties (ook: alleen persoonlijke links, of nog niet openstellen). Vastgelegd in PDR-022
  (Gasten gebruiken de app zonder account, via uitnodigingslinks), dat PDR-001 en PDR-002 gedeeltelijk
  vervangt.

**Aangevuld op 21-12-2026: wat als gebruik telt, en wat één call kan kosten.** Uit het gesprek van
21-12-2026 in de lead-sessie. Hoofdboodschap: de telling is besloten (één getal N per link, geteld
per route), maar een telling begrenst het aantal calls, niet hun grootte. Daarom is ook besloten
over de grootte: een maximale gesprekslengte voor de Gemini-routes, en ElevenLabs voor STT, omdat
dat token per sessie te begrenzen is en dat van Deepgram niet. De check wacht bij elke call, zodat
de limieten hard zijn.

- **Drie lagen.** De bescherming bestaat uit drie lagen: wie een route mag aanroepen (de check op de
  link), hoe vaak (de telling), en hoe groot één call mag worden. Elke optie die calls telt, laat de
  derde laag open.
- **Besluit: de eenheid van gebruik (21-12-2026, Jarón).** Eén getal N "beurten per dag" per link:
  elke betaalde route mag per link per dag N keer worden aangeroepen. Een normale beurt roept elke
  route één keer aan: het STT-token, `/api/chat`, `/api/evaluation` en `/api/tts` (nagelezen in de
  code). De limiet per bezoeker op de openbare link telt op dezelfde manier, met een eigen getal.
  Afgevallen: elke call telt 1 in één teller (een abstract getal, en een misbruiker kan de hele
  limiet op één route opmaken); alleen `/api/chat` telt (de andere routes zijn dan onbegrensd, en de
  openbare link is per definitie bekend); geschatte kosten in euro's (vraagt de prijzen per
  leverancier, en dat overzicht ontbreekt). De prijs: een Retry kost een extra chat-call, dus wie
  vaak een fout krijgt, haalt iets minder dan N beurten. Landt in de ADR over het mechanisme.
- **Gemini: de geschiedenis groeit.** De invoer is begrensd: 5.000 tekens voor chat en evaluatie
  (`chat-schema.ts`), 1.500 voor TTS (`tts/types.ts`). De geschiedenis niet: elke chat-call stuurt
  `previousInteractionId` mee, en Google zet het gesprek tot dan toe als context vóór de invoer. Wie
  met curl calls aan elkaar rijgt met telkens 5.000 tekens, maakt elke volgende call groter: na 50
  calls draagt de 51e zo'n 250.000 tekens mee, grofweg 60.000 tokens. De evaluatie-call hangt aan
  dezelfde keten. Google bewaart een keten (hoe lang is niet nagezocht), dus hij kan over dagen
  doorgroeien tot het contextvenster van het model. Dat de context meetelt in de prijs is
  aangenomen, niet nagekeken. Ook de lengte van het antwoord is niet begrensd: `gemini-chat.ts` en
  `gemini-evaluation.ts` zetten geen `max_output_tokens`. Wat helpt:
  `generation_config.max_output_tokens` (staat in de types van de SDK), en een grens aan de
  geschiedenis, door voor de Gemini-routes tokens te tellen (de response heeft
  `usage.total_input_tokens`) of door een maximale gesprekslengte die de server bewaakt.
- **Besluit: een maximale gesprekslengte voor Gemini (21-12-2026, Jarón).** De server accepteert een
  `previousInteractionId` alleen als hij het id zelf heeft uitgegeven, voor dezelfde link, en hij
  weigert als het gesprek K beurten lang is of ouder dan een maximale leeftijd. Zo heeft elke chat-
  en evaluatie-call een bekende maximale grootte, is het slechtste geval per dag uit te rekenen in
  tokens (N calls maal de grootste call) zonder prijzen, en groeit een keten niet over dagen door.
  Het kan zonder database, met een ondertekend kenmerk naast het id; dat is een richting, nog geen
  ontwerp. Afgevallen: tokens tellen voor chat en evaluatie (een tweede, abstract getal, en de
  kosten zijn pas na de call bekend, zodat één call de limiet ruim kan overschrijden); alleen de
  invoer verkleinen (remt de groei, begrenst niets). De prijs: na K beurten moet een gast een nieuw
  gesprek beginnen. K wordt ruim gekozen. Landt in de ADR over het mechanisme.
- **STT: een token is een kaartje.** Wie het heeft, kan het buiten de app gebruiken. Uit de docs
  van beide leveranciers, gelezen op 21-12-2026 via een samenvatting met citaten:
  - ElevenLabs (`realtime_scribe`): voor één keer, verloopt na 15 minuten, opent één realtime
    transcriptiesessie. `max_session_duration_seconds` begrenst die sessie; wij zetten hem niet, en
    de docs noemen geen standaard.
  - Deepgram (`/v1/auth/grant`): een JWT, standaard 30 seconden geldig (`ttl_seconds`, hooguit
    3600; wij sturen `{}`), met `usage::write` voor `/listen` (opgenomen en streaming), `/speak`
    (TTS), `/read` en `/agent`. Een WebSocket die binnen die tijd opengaat, blijft open tot hij
    wordt gesloten. Of één token meerdere calls toestaat, zeggen de docs niet met zoveel woorden; ze
    suggereren van wel. Een manier om het token tot live STT te beperken staat er niet in.
  - Beide tokenroutes zijn bereikbaar, ook die van de STT-provider die de app niet gebruikt.
- **Besluit: ElevenLabs voor STT in productie (21-12-2026, Jarón).** Elk ElevenLabs-token krijgt een
  maximale sessieduur (`max_session_duration_seconds`), zodat STT per link hooguit N sessies van die
  duur kost. Deepgram blijft in de code als alternatief; de tokenroute van de provider die de app niet
  gebruikt, staat dicht. Waarom: Jarón vindt de herkenning van ElevenLabs vooralsnog beter, en het is
  de enige optie waarin onze eigen code begrenst wat één token kost. Afgevallen: Deepgram voor Jarón
  en ElevenLabs voor gasten (de provider wordt dan per gebruiker gekozen terwijl de app draait, wat
  botst met ADR-009, STT: providerkeuze en configuratie, en het hangt af van hoe Jarón zelf toegang
  houdt); Deepgram houden en de rest van het risico accepteren. Landt in de ADR over het mechanisme.
- **Het vangnet bij de STT-leveranciers (21-12-2026).** Volgens Jarón:
  - Deepgram: Pay As You Go met $200 aan credits, automatisch bijladen uit, geen creditcard
    gekoppeld.
  - ElevenLabs: de workspace staat op het gratis plan, met 10.000 credits per periode (reset op
    19-01-2027) en automatisch bijladen uit.

  Uit de bronnen, gelezen via een samenvatting met citaten:
  - De terms van Deepgram beloven geen harde stop: *"If you do not have sufficient Credits for a
    request, we may decline to process your request."* Verwerkt Deepgram hem toch, dan betaal je de
    overschrijding (5.5). Het tegoed in de console loopt achter. In de praktijk antwoordt Deepgram
    met `402` en `ASR_PAYMENT_REQUIRED` (één voorbeeld, een GitHub-issue van een andere app). Of een
    al geopende WebSocket wordt afgekapt als het tegoed op is, is niet gevonden.
  - Het gratis plan van ElevenLabs omvat volgens de FAQ van de API-prijspagina 2,5 uur realtime
    STT; de tabel op dezelfde pagina noemt 4,5 uur voor het laagste niveau.

  Gevolg: met het gratis plan kost misbruik bij ElevenLabs geen geld. Wel kan het tegoed op raken,
  en dan stopt STT voor iedereen, ook voor Jarón, tot de reset. Deepgram raakt dit pas als Jarón
  terugschakelt; dan is het tegoed van $200 een zacht plafond.
- **Besluit: de check wacht bij elke call (21-12-2026, Jarón).** Optie (1) van de drie hierboven:
  vóór er iets naar een leverancier gaat, controleert de server in één stap de link en de limieten
  en telt hij de call. Na N calls wordt elke volgende geweigerd, en een link die Jarón uitzet, werkt
  meteen niet meer; zo maakt het de belofte van PDR-022 waar dat misbruik per dag hooguit kost wat de
  daglimieten toestaan. De prijs: 0,1 tot 0,25 s extra per beurt (uit de spike), omdat chat en TTS
  elk op de check wachten. Afgevallen: één keer controleren en daarna een ondertekend cookie
  vertrouwen (zolang het cookie geldig is, kijkt niemand naar de teller, dus een misbruiker met curl
  komt met snelheid ver boven de limiet, en een uitgezette link werkt door tot het cookie verloopt);
  de check parallel aan de vendor-call (een call boven de limiet heeft de leverancier dan al bereikt;
  of een afgebroken call wordt gerekend, is niet nagezocht). Landt in de ADR over het mechanisme.
- **Besluit: Jarón komt binnen met een eigen persoonlijke link (21-12-2026, Jarón).** Hij gebruikt
  hetzelfde mechanisme als een gast: een eigen `/i/<code>` met ruime limieten (een hoge N en K), één
  keer te openen per browser of apparaat. Zijn gebruik wordt ook geteld. Waarom: één weg naar binnen
  is makkelijker veilig te houden dan twee; een gelekt cookie kost hooguit zijn eigen limiet en de
  link is uit te zetten. En Jarón merkt het zelf, in dagelijks gebruik, als het beveiligingssysteem
  een fout heeft of Convex eruit ligt. Afgevallen: een eigen geheim in een env var dat de check
  overslaat (geen vertraging en niet afhankelijk van Convex, maar een tweede pad door de beveiliging;
  lekt het, dan is de toegang onbegrensd en ongeteld, en intrekken vraagt een nieuwe deploy). De
  prijs: Jarón krijgt dezelfde 0,1 tot 0,25 s per beurt, en ligt Convex eruit, dan werkt de app ook
  voor hem niet. Landt in de ADR over het mechanisme.
- **Besluit: ontgrendelen gaat via Safari (21-12-2026, Jarón).** Wie de app op het beginscherm wil,
  opent eerst zijn link in Safari en voegt de app daarna toe; iOS kopieert het cookie dan één keer
  mee (zie hierboven, cookies in de web-app). In de app komt geen ontgrendelpagina: zonder cookie
  zegt de app alleen dat de link in Safari geopend moet worden. Het cookie krijgt daarom een lange
  geldigheid (richting: een jaar; het getal is nog open). Waarom: Jarón is nu de enige die de app op
  het beginscherm gebruikt, en een gast zoals een recruiter gebruikt hem in de browser; één keer per
  geldigheidsduur opnieuw toevoegen weegt niet op tegen een extra scherm, invoerveld en route.
  Afgevallen: een ontgrendelpagina in de app, waarin je de code of link plakt (werkt ook voor een al
  geïnstalleerde app en na een verlopen cookie, maar is een extra scherm en route); die kan er later
  alsnog bij als gasten met een app op het beginscherm echt voorkomen. De prijs: Jarón verwijdert
  zijn app bij de livegang één keer en voegt hem opnieuw toe, en daarna telkens als het cookie
  verloopt. Landt in de ADR over het mechanisme.
- **Besluit: Convex afschermen met een geheim argument (21-12-2026, Jarón).** Alleen de check-functie
  is openbaar, en die weigert zonder een geheim dat alleen onze server kent (een env var in Vercel en
  in Convex, nooit in een `NEXT_PUBLIC_`-variabele). Al het andere, zoals links aanmaken, uitzetten
  en het gebruik bekijken, is een internal function en gaat via het Convex-dashboard; een
  beheerscherm in de app komt er niet (Jarón: beheer binnen de app is overkill, en PDR-022 vraagt er
  niet om). Waarom: de docs van Convex noemen deze vorm van toegangscontrole zelf (*"a function
  argument that is unguessable … provided that this ID is never exposed to any client"*, uit
  `best-practices.mdx`; internal functions zijn alleen aan te roepen door andere Convex-functies,
  het dashboard en de CLI, uit `internal-functions.mdx`; beide in `node_modules/convex/docs`,
  versie 1.52.0, overgebleven van de spike). Het is de kleinste oplossing, en het is dezelfde route
  als in de spike, dus de gemeten vertraging geldt. Afgevallen: een openbare HTTP-action met het
  geheim in een header die een internal check aanroept (nettere scheiding, maar een extra stap in
  Convex die de spike niet heeft gemeten); Convex-auth met een JWT van onze server (veel opzet voor
  één server die met zijn eigen database praat). Volgens Jarón later aan te passen als het niet
  bevalt. Landt in de ADR over het mechanisme.
- **Nog open.** De getallen (N per link, de limiet per bezoeker, K en de maximale leeftijd van een
  gesprek, de maximale sessieduur bij ElevenLabs, de geldigheidsduur van het cookie); voor Gemini de
  lengte van het antwoord (vraagt eerst een meting van normale antwoorden, want een te krappe grens
  kapt de JSON af); of het gratis STT-tegoed van ElevenLabs genoeg is voor gasten plus Jaróns eigen
  gebruik; wat een gast ziet zonder geldige link, boven de limiet of na K beurten; de voorwaarde
  hierboven, het
  overzicht van de bestedingslimieten per leverancier (Deepgram en ElevenLabs staan hierboven,
  Gemini en de TTS-provider ontbreken nog); en wat de README bij openstellen vraagt: beslissen of
  deze codebase de basis blijft, en de lat hoger leggen (gescheiden omgevingen, CI). Op te ruimen na
  het besluit over het mechanisme: de tabellen `invites` en `usage` in de Convex-dev-deployment, de
  Preview-variabele `NEXT_PUBLIC_CONVEX_URL` in Vercel en de branch `spike-guest-access`.

**Geboekt op 21-12-2026.** De zeven besluiten van de tweede aanvulling staan samen in ADR-033
(Elke betaalde route controleert en telt de link vóór de leverancier), dat ADR-002 vervangt. Bij
het boeken kwamen twee open punten bij de lijst hierboven: hoe een bezoeker van de openbare link
wordt herkend voor zijn limiet (de discovery noemde een IP-adres, gehasht en kort bewaard; niet
besloten), en het ontwerp van de grens aan de gesprekslengte. Convex als opslag stond in de eerste
aanvulling als richting en de besluiten van de tweede bouwen erop voort; Jarón bevestigde het op
22-12-2026, bij het nalezen van ADR-033.
De opruimpunten hierboven zijn met dit besluit aan de beurt.

**Opgeruimd op 22-12-2026.** De branch `spike-guest-access` is verwijderd, lokaal en op origin, en
Jarón haalde de Preview-variabele `NEXT_PUBLIC_CONVEX_URL` weg in Vercel. De tabellen `invites` en
`usage` in de Convex-dev-deployment blijven staan, net als de functies van de spike (besluit van
Jarón, 22-12-2026). Ze bevatten alleen testdata: één invite `spike-test` en één teller. De bouw van
ADR-033 hergebruikt of leegt ze wanneer hij zijn eigen schema pusht; een overgebleven document dat
niet in het nieuwe schema past, laat die push falen (`schemas.mdx`).

**Aangevuld op 22 en 23-12-2026: het spec-gesprek.** Jarón wil heel ADR-033 af hebben voordat de
openbare link op zijn portfolio gaat, en dat zo snel mogelijk; een deel eerst bouwen heeft voor hem
geen zin. In het spec-gesprek zijn de open punten besloten. Een bezoeker van de openbare link is
een gehasht IP-adres, en de gesprekslengte bewaakt een ondertekend token; beide staan in ADR-033,
versie 1.1. Wat een gast bij een weigering ziet, staat in PDR-023 (Wat een gast ziet zonder
toegang, boven de limiet of na K beurten). De voorlopige getallen en de technische keuzes staan in
het bouwplan `docs/grootboek/specs/uitnodigingslinks-en-limieten.md`. Nog open: de lengte van het
Gemini-antwoord (een meting in de bouw); of het gratis STT-tegoed van ElevenLabs genoeg is (een
schatting, niet gemeten: 300 tot 540 beurten per maand voor iedereen samen, bij 30 s per opname);
het overzicht van de bestedingslimieten voor Gemini en TTS; en het README-punt.

**Aangevuld op 29-12-2026: de vangnetten bij de leveranciers en het README-punt.** Uit de sessie
over de open punten na de gastentoegang. Hoofdboodschap: elke leverancier heeft nu een stop achter
de code, en de lat blijft waar hij ligt, met een testsuite voor `src/` als volgende stap (K1).
ADR-033 begrenst wat de app per dag doorlaat; de stops bij de leveranciers vangen op wat de code
niet tegenhoudt, zoals een gelekte vendor-key of een fout in de check. Daarmee is K14 besloten.

- **Wat de code per dag doorlaat.** Een grove rekensom voor het slechtste geval: iemand met curl
  die elke call maximaal maakt (5.000 tekens invoer, 1.024 tokens uitvoer, 1.500 tekens TTS,
  gesprekken van K beurten), met de getallen uit het bouwplan. Eerder te hoog dan te laag:
  aangenomen is dat Google de hele gesprekscontext als invoer rekent, zonder korting voor caching.
  De prijzen komen van de prijspagina's van Google en Azure, gelezen op 29-12-2026.

  | Per dag | Gemini 3.1 flash-lite ($0,25 / $1,50 per 1M tokens in / uit) | TTS Azure ($15 per 1M tekens) |
  |---|---|---|
  | `portfolio` (N 100, K 30) | ~$2 | ~$2,25 |
  | Jaróns link, als zijn cookie lekt (N 200, K 100) | ~$12 | ~$4,50 |

  Normaal gebruik valt ruim binnen de gratis tegoeden: een antwoord is 50 tot 66 tokens en ongeveer
  250 tekens TTS.
- **Gemini: wat er stond.** Volgens Jarón: Tier 1 en een spend cap van €5 per maand op het project,
  ingesteld in AI Studio. Of het account prepay of postpay is en of auto-reload aanstaat, toont die
  pagina niet. Uit de billing-docs van de Gemini API, gelezen via een samenvatting met citaten: de
  cap is geen harde stop (de facturering loopt tot ongeveer 10 minuten achter, en Google noemt de
  functie experimenteel), en daarnaast dwingt Google per tier een maandplafond af op het billing
  account (Tier 1: $250).
- **Besluit: de €5 blijft (29-12-2026, Jarón).** Normaal gebruik blijft er ver onder. Maximaal
  misbruik van de portfoliolink haalt hem in ongeveer 2,5 dagen, en daarna werkt de chat voor
  niemand tot de eerste van de maand. Het advies was $10; €5 halveert wat een gelekte key kost. Niet
  nagegaan: of dev en productie dezelfde Gemini-key gebruiken; zo ja, dan telt dev mee voor de €5.
- **TTS: wat er stond.** Productie gebruikt Azure (`TTS_PROVIDER=azure` in Vercel, volgens Jarón).
  De key hoorde bij een Foundry-resource (type `AIServices`, swedencentral) op S0, de betaalde
  prijsklasse: elk teken kost geld en er is geen stop. Google kan voor Cloud Text-to-Speech geen
  harde stop geven: de officiële lijst van diensten met een spend cap noemt alleen de Gemini API,
  Vertex AI, Cloud Run en Cloud Run functions. Azure heeft bij Pay-As-You-Go alleen budget-alerts
  (niet nagelezen). Wel een harde stop is F0, de gratis prijsklasse van een Speech-resource: 0,5M
  neurale tekens per maand en 20 calls per minuut, daarna antwoordt Azure met 429 tot de reset, en
  kosten ontstaan nooit. Dat komt uit antwoorden op Microsoft Q&A, een aanwijzing; de officiële docs
  zijn niet gelezen. Of een Foundry-resource F0 kent, spreken die antwoorden elkaar tegen.
- **Besluit: een losse Speech-resource op F0 voor productie (29-12-2026, Jarón).** De
  Foundry-resource blijft voor lokaal werk, zodat dev niet meetelt voor het gratis tegoed van
  productie; er kan maar één F0 per subscription per regio zijn. Waarom: de app gebruikt alleen
  Speech, en het is dezelfde ruil als bij ElevenLabs en Gemini: beschikbaarheid opgeven voor een
  plafond dat hard is. Afgevallen: S0 met een budget-alert (waarschuwt, stopt niets); S0 zoals het
  was (een gelekte key is onbegrensd). De prijs: is het tegoed op, of komen er meer dan 20 calls per
  minuut, dan stopt TTS voor iedereen. `/api/tts` maakt van de 429 een 500, zoals bij elke
  TTS-fout; wat een gebruiker dan ziet, is niet nagekeken. Jarón richtte de resource in, zette de
  key in Vercel voor Production en testte het op 29-12-2026: een beurt in productie gaf spraak, en
  de metrics van de nieuwe resource lieten het verbruik zien.
- **Het STT-tegoed van ElevenLabs: wat er bekend is.** Het gratis plan geeft 10.000 credits per
  periode. Hoeveel realtime STT dat is, daarover spreekt de prijspagina zichzelf tegen: 2,5 uur
  volgens de FAQ, 4,5 uur volgens de tabel. Afgerekend wordt per seconde; of dat de audio is of de
  open sessie, zegt de pagina niet. Gemeten door Jarón: 417 credits op 28-12-2026 voor 10 tot 20
  beurten, dus 21 tot 42 credits per beurt. Dat is één dag, waarop hij ook productie testte na de
  merge. Het hele tegoed is daarmee 240 tot 480 beurten per maand, voor Jarón, gasten en lokaal
  werk samen, als dev dezelfde key gebruikt. Misbruik van de portfoliolink (100 tokens per dag van
  hooguit 120 s) kan het in één dag opmaken. Het verbruik is te volgen in het dashboard van
  ElevenLabs. Convex telt per link per dag het aantal STT-tokens, dus het aantal opnames, en
  bewaart die tellingen (`usage:listUsage` met een dag); alleen de tellingen per bezoeker
  verdwijnen elke nacht. Hier stond eerst dat Convex alleen de tellingen van vandaag bewaart,
  afgeleid uit een zin in ADR-033 en niet uit de code; hersteld op 29-12-2026.
- **Besluit: het gratis plan blijft, voorlopig (29-12-2026, Jarón).** Jarón gebruikt de app zelf
  niet dagelijks en verwacht dat het tegoed volstaat. Dat wijkt af van "a daily tool" in de README
  en "dagelijks gebruikt" in de root-`CLAUDE.md`; dat komt aan de orde bij het README-punt.
  Afgevallen: Starter voor $6 per maand, met 27 uur realtime STT volgens de tabel (het advies);
  eerst een week meten. De prijs: raakt het tegoed op, dan stopt STT voor iedereen tot de reset,
  ook als er die dag een gast langskomt.
- **Besluit: deze codebase blijft de basis (29-12-2026, Jarón).** De README stelde in oktober dat
  bij het openstellen beslist moest worden of deze codebase de basis blijft of eerst wordt
  omgebouwd. De gastentoegang paste erin als toevoeging, in één pull request (#80), zonder
  bestaande structuur te veranderen. Ook accounts met eigen instellingen zouden vooral iets erbij
  zijn: een auth-laag, een tabel in Convex, en de check per gebruiker in plaats van per link.
  Opgeslagen gesprekken zijn groter (een datamodel, de AVG, hervatten in de reducer en de koppeling
  met Google), maar ook vooral een toevoeging. Opnieuw bekijken: als een wijziging niet meer als
  toevoeging past. Afgevallen: eerst refactoren (er was geen concrete reden); open laten. Er is
  hiervoor geen volledige review van de codekwaliteit gedaan.
- **Besluit: de omgevingsscheiding blijft zoals ze is (29-12-2026, Jarón).** Convex en Azure zijn
  gescheiden tussen dev en productie. Geaccepteerd: lokale STT-tests gaan af van hetzelfde gratis
  tegoed van ElevenLabs als dat van gasten, want het tegoed hoort bij het account; en er is geen
  staging, dus een merge in `main` gaat meteen naar productie en een fout in de configuratie blijkt
  pas daar. Afgevallen: lokaal Deepgram voor gewoon werk (dev test dan meestal een andere STT dan
  productie, terwijl STT op Safari het kwetsbare deel is; dit is de eerste stap als het tegoed krap
  wordt); staging met eigen keys en een eigen Convex-deployment voor previews (het meeste werk,
  voor fouten in de configuratie die zelden voorkomen).
- **Besluit: CI blijft zoals ze is, en K1 komt op de lijst (29-12-2026, Jarón).** De checks van
  HDR-003 (De checks van de repo draaien op pull requests naar `main`) draaien op elke PR, en Jarón
  merget op groen; `main` wordt niet beschermd. Afgevallen: verplichte checks via
  branchbescherming (een beheerder kan die omzeilen, en de agent pusht met Jaróns rechten, dus het
  houdt vooral een vergissing bij het mergen tegen). Het grootste gat is dat er geen tests van
  `src/` zijn: regressies in gedrag ziet pas wie ze tegenkomt, en in een openbare repo die op het
  portfolio staat, is het ontbreken ervan zichtbaar. Dat zou een eigen punt na deze ronde worden,
  als K1; later die dag parkeerde Jarón K1 tot 01-02-2027 (zie K1).

Verwant: ADR-002 (De serverroutes hebben geen authenticatie van de aanroeper, voorlopig
geaccepteerd), PDR-002 (Geen persistentie). Overgenomen uit JNL-001, K7, op 2026-11-09.

### K15 — Wachten op de microfoon: hoorbaar maken of wegnemen

**Wat er open staat.** Na een tik op Reply duurt het op een iPhone ongeveer 1,6 s voordat de
microfoon luistert (ElevenLabs, gemeten op 29-12-2026). Jarón begint daardoor soms te praten
voordat de microfoon klaar is, en wil na de tik niet naar het scherm hoeven kijken tot het stipje
er is. Dat zijn zijn twee redenen. Zijn eerste wens was een geluid op het moment dat de microfoon
klaar is. ADR-034 (STT verbindt terwijl de microfoon opengaat) bracht het wachten op de iPhone
terug tot gemiddeld ~1,07 s (877 tot 1270 ms; de schatting was 0,8 tot 0,9 s). Dat is nog steeds
lang genoeg om te vroeg te beginnen en om te willen kijken. Wat er met de rest gebeurt, staat hier
open.

**Wat de bron zegt.** De meting (zes beurten, via ngrok op de dev server; de tabel en de
voorbehouden staan in `specs/elevenlabs-verbindt-terwijl-de-microfoon-opengaat.md`): microfoon
~800 ms, token ~520 ms, socket ~290 ms, de rest ~40 ms, en dat liep achter elkaar. Na ADR-034
(zelfde opzet): microfoon ~775 ms, het token in dezelfde milliseconde als de microfoon, de socket
~280 ms daarna. Op de iPhone is het wachten nu dus microfoon plus socket. Waarom het token niet
eerder wordt afgehandeld, is een hypothese: terwijl iOS de microfoon opzet zonder vraag, verwerkt
Safari niets anders van de pagina (ADR-034, De uitkomst). Op desktop is de microfoon er na ~70 ms
en is het wachten token plus socket, 0,6 tot 0,86 s. Het meetpaneel voor de verbinding van ADR-034
staat op de lokale branch `measure-parallel-connect` en gaat niet naar `main`; dat voor de oude
volgorde is op 29-12-2026 weggegooid, omdat die code niet meer bestaat.

**De richtingen (geen besluit).**
- **Een geluid wanneer de microfoon klaar is.** Het wachten blijft, maar je hoort wanneer het
  voorbij is. Dit valt samen met het openen van de microfoon, het moment waarvan ADR-032 (Reply
  ontgrendelt audio alleen bij afkappen) zegt dat een startpiepje eerst op een iPhone moet worden
  getest. Volgens ADR-032 is het gedeelde audio-element dan al ontgrendeld door Start chat. Een
  spike moet uitwijzen: neemt de iPhone nog op in beurt 2 en 3 na een uitgesproken AI, hoor je
  het geluid (K9: met open microfoon kan iOS zachter afspelen), en komt het geluid in het
  transcript. Een geluid bij een mislukte microfoon (je kijkt dan immers niet naar het scherm):
  Jarón koos op 29-12-2026 om het geluid eerst zonder te bouwen en dat eventueel later toe te
  voegen.
- **De microfoon eerder openen**, zodra de AI klaar is of vanaf Start. Dat neemt de grootste stap
  weg (~800 ms). Het valt in het gebied van PDR-018 (Geen open-microfoonmodus), die bij deze
  variant moet worden bijgewerkt. In K9 staat een microfoonstream vanaf Start als "nooit
  geprobeerd". Openen zodra de AI klaar is, raakt het moment uit ADR-032, en het oranje lampje van
  iOS brandt terwijl je nadenkt, ook bij gasten die nog nergens op tikten. Dit idee kwam van Jarón.
- **Het token van tevoren ophalen**, bijvoorbeeld zodra de AI uitgesproken is, zodat de socket bij
  de tik kan openen. Op de iPhone blijft dan naar schatting alleen de microfoon over (~0,8 s), op
  desktop alleen de socket (~0,3 s). De prijs: elke beurt kost vooraf een token, ook als hij nooit
  wordt genomen; dat telt mee voor de daglimiet van de link (ADR-033) en gaat af van het gratis
  tegoed van ElevenLabs. Een token is volgens het commentaar in de tokenroute 15 minuten geldig,
  dus een oud token moet opnieuw worden opgehaald. Ontstaan uit de meting na ADR-034.
- **Bufferen** (K6): de audio vanaf het openen van de microfoon bewaren en versturen zodra de
  verbinding er is. Na ADR-034 levert het weinig meer op, tenzij in combinatie met de microfoon
  eerder openen.

**Besluit: het geluid (29-12-2026, Jarón).** Het wachten wordt hoorbaar gemaakt: zodra de
microfoon luistert, klinken twee stijgende noten (PDR-024, Een geluid als de microfoon klaar is).
In twee rondes met spikes op de iPhone, met ElevenLabs, namen alle elf beurten op. De microfoon
eerder openen, het token van tevoren ophalen en bufferen zijn niet gekozen, maar ook niet
afgewezen: ze blijven mogelijk, ook naast het geluid. Deepgram volgen (ADR-034) is een losse stap.

Verwant: ADR-034, ADR-032, PDR-018, PDR-024, K6, K9. Geschreven op 29-12-2026.

---
titel: Metingen van de corrector
status: discovery
datum: 2026-10-06
kernvraag: Wat is er gemeten aan de corrector, en wat houdt niet stand of is nog niet beoordeeld?
doel-records:
  - "per kwestie een record zodra er een besluit valt"
---

# JNL-005 — Metingen van de corrector

**Kernvraag.** Wat is er gemeten aan de corrector, en wat houdt niet stand of is nog niet
beoordeeld?

**Hoofdboodschap.** Er zijn vier rondes metingen: de vergelijking van drie promptvarianten (6 en
7 oktober), dezelfde invoer opnieuw met de echte prompts, de contextmeting van 10 oktober, en de
registerregel op vier modelvarianten (29 december). De vergelijking en de context staan als besluit
in ADR-007 (Evaluatie per beurt, in een eigen call), de promptregels in ADR-008 (Prompts van de
corrector) en het model van de corrector in ADR-035 (De corrector draait op Helium met weinig
denken). Dit journaal bewaart de cijfers en de voorbehouden, en de zwakke plekken die gemeten maar
niet opgelost zijn. De metingen zijn klein en grof: lees ze als richting.

**Hoe dit is gemaakt.** Overgenomen uit het gedeelte van `docs/plan.md` over de evaluatiefase bij de
overzetting van het plan naar het grootboek (HDR-015). Bewoording en getallen zijn niet aangepast.
K5 kwam er op 2026-11-13 bij, uit een gesprek met Jarón over iets wat hij in gebruik opmerkte; die
kwestie staat niet in het plan. Op 29-12-2026 is K5 besloten in een sessie met Jarón, op zijn
verzamelde voorbeelden. Daar kwamen K6 en K7 uit voort.

## Kwesties

| # | Kwestie | Status |
|---|---|---|
| K1 | Het spellingverbod houdt niet stand als spelling het enige zichtbare gebrek is | open (gemeten, niet opgelost) |
| K2 | De transcriptiehint werkt voor een deel van de gevallen | open (gemeten, niet opgelost) |
| K3 | De aparte call levert meer aanhalingstekens in de tekst | open (gemeten, niet opgelost) |
| K4 | Speech-to-text-fouten worden als taalfouten gecorrigeerd | open (niet beoordeeld) |
| K5 | Correcties volgens de schrijfnorm op wat in spreektaal gewoon is | besloten 2026-12-29 (ADR-008 versie 1.3, ADR-035) |
| K6 | Na de registerregel blijven correcties van het type "kan natuurlijker" | open (gemeten, niet opgelost) |
| K7 | De uitleg is vaag: "use X as Y" zonder concrete zin | open (op Helium in de set niet meer gezien, in gebruik niet gemeten) |

Bij K1 tot en met K4 staat tussen haakjes de status uit het plan: gemeten maar niet opgelost, of
niet beoordeeld.

## De metingen

### Drie varianten, 6 en 7 oktober

`gemini-3.1-flash-lite`, Noors B1, 5 runs per invoer over 8 invoeren: duidelijke fouten, correcte
zinnen, een lange zin met een kleine fout, een fout die op een speech-to-text-fout lijkt, een zin in
kleine letters en een zin zonder diakrieten. Drie varianten, 40 calls elk: A de prompt voor één
call, C één call met een expliciete tweede rol voor `correction`, D een aparte correctorcall met de
bewoording van de originele app.

| | A | C | D |
|---|---|---|---|
| Segmenttypes verkeerd | 7 | 4 | 0 |
| Correctie op een correcte zin | 0 | 0 | 0 |
| Correctie waar alleen spelling of diakrieten niet klopten (10 calls) | 10 | 10 | 10 |
| ...waarvan alleen spelling | 6 | 3 | 4 |
| `eld` (een waarschijnlijke transcriptiefout) `null` of als zodanig gemarkeerd, van 5 | 1 | 0 | 3 |
| Aanhalingstekens in de tekst, van 30 | 4 | 3 | 7 |

De segmentregels in de `description`-velden van het schema zetten in plaats van in de prompt is
geprobeerd en was slechter: meer verkeerde types, en de uitleg in de verkeerde taal.

### Opnieuw met de echte prompts

De regels in `system_instruction`, via `/api/evaluation` op de dev server, 40 calls over dezelfde 8
invoeren (de eerdere meting zette de regels in `input`):

- verkeerde types 1 van 30;
- een correctie op de twee correcte zinnen 0 van 10;
- een correctie op de zin in kleine letters en de zin zonder diakrieten 10 van 10, waarvan 5 alleen
  spelling;
- `eld` `null` of als transcriptiefout gemarkeerd 2 van 5;
- aanhalingstekens in de tekst 8 van 30.

De toegevoegde regel om niet naar een fout te zoeken veranderde niets bij de invoeren waar alleen de
spelling afweek. De latency van de call: mediaan 2550 ms (1897 tot 3241), vier verzoeken tegelijk,
dev server inbegrepen. Dat is ruim onder de time-out van 10 s en ongeveer even lang als de
chatcall.

### De context, 10 oktober

`gemini-3.1-flash-lite`, Nederlands B1, de AI vraagt hoe de gebruiker zijn koffie neemt, de
gebruiker antwoordt `Ik vind zwart het lekkerst.`, 6 runs per variant:

- zonder het gesprek maakten 6 van 6 correcties bezwaar tegen *lekkerst* (het zou alleen voor smaak
  zijn, terwijl het antwoord op een vraag over drinken was);
- met het gesprek 0 van 6, allemaal `null`;
- een echte fout in een later bericht werd met de geschiedenis nog gevonden (3 van 3);
- het verborgen startbericht werd in de feedback niet genoemd (0 van 3);
- drie runs via de echte route gaven ook `null`.

### Registerregel en model, 29 december

**Methode.** Nederlands B1 (het niveau dat Jarón gebruikt), zonder gesprekscontext, drie runs per
zin, via `askGeminiForEvaluation`: de functie die `/api/evaluation` aanroept, zonder de
toegangscontrole. Een kandidaat-prompt of -model draaide als kopie in de scratchpad, zodat er in
`src/` niets veranderde. De laatste meting draaide de gebouwde code zelf. De correcties per run, met
Jaróns oordelen bij de nulmeting, staan in `C:\_GitHub\lab-language-buddy\resources\register-nulmeting.md`,
buiten de repo; het bouwplan is `specs/registerregel-en-model-van-de-corrector.md`.

**De set.** Zeven zinnen die goede spreektaal zijn (R1–R6 van Jarón zelf, R7 het verzonnen voorbeeld
uit K5) en twee controles. C1 is Jaróns zin "Ik heb net naar de markt gegaan. Nee, ben ik naar de
markt gegaan en daar ik heb appels gekocht.": de echte fout is "daar ik heb", en de hulpwerkwoordfout
heeft hij zelf hersteld. C2 is "Hun hebben gisteren een nieuwe auto gekocht.", het grensgeval van de
registerregel. Het oordeel over R1–R7 is van Jarón: goede spreektaal, dus geen correctie.

| | 3.1 Flash-Lite zonder regel | 3.1 Flash-Lite met regel | 3.5 Flash-Lite met regel | Helium met regel | Helium `low` met regel | Gebouwde code (Helium `low`) |
|---|---|---|---|---|---|---|
| Onterecht op de goede zinnen (van 21) | 14 | 12 | 8 | 12 | 12 | 12 |
| C1: "daar ik heb" gevonden | 1/3 | 3/3 | 0/3 | 3/3 | 3/3 | 3/3 |
| C1: feedback op de herstelde poging | 3/3 | 2/3 | 3/3 | 0/3 | 0/3 (één keer een compliment) | 0/3 |
| C2: uitleg de goede kant op | 2/3 | 0/3 | 3/3 | 3/3 | 3/3 | 3/3 |
| Mediaan latency | niet gemeten | niet gemeten | 0,7 s | 7,9 s, 10 van 27 boven 10 s | 1,8 s, max 3,4 s | 2,1 s, max 3,5 s |
| Kosten per correctie | 1× | 1× | ~1,5× | ruim 30× | ~6×, ~$0,003 zonder geschiedenis | ~6× |

Helium met standaard thinking draaide met een limiet van 8192: met 1024 liepen 22 van de 27 calls
vast op status `incomplete`; met 8192 dacht Helium mediaan 2004 thought tokens per call (172 tot
6451). Met `low` was het hoogste
verbruik 467 thought- en output-tokens samen (mediaan 209). De kosten zijn gemeten tokens maal de
lijstprijzen van 29-12-2026.

Wat het laat zien:

- Op flash-lite helpt de registerregel nauwelijks. Alleen R4 verdwijnt, en bij R1 gebruikt het
  model de woorden van de regel om juist de verboden correctie te geven ("In informal speech, it
  sounds more natural to connect these two sentences").
- Flash-lite legt een echte fout ook verkeerd om uit: bij C2 met de regel 3 van 3 keer "use «Hun»
  instead of [Zij]". Een leerder neemt dat over.
- De zelfcorrectieregel van ADR-008 hield op flash-lite bij C1 niet, en op Helium wel.
- R1 en R2 waren zonder regel geen registercorrecties: het model verzon er iets bij, en had het bij
  "Nederlandstalig" mis. Met de regel op Helium verdween R1 bij de gebouwde code (0 van 3); R2 bleef.
- Wat op Helium overblijft, is van het type "kan natuurlijker" (K6).

**Voorbehoud.** Twee controlezinnen en drie runs per zin; een verschil van één run is ruis. Het
verschil op de controles, 3 van 3 tegen 0 van 3, is duidelijk, maar smal. Zonder gesprekscontext kan
de uitkomst anders zijn dan in gebruik; vóór en na is wel hetzelfde.

## De kwesties uitgewerkt

### K1 — Het spellingverbod houdt niet stand

**Wat er open staat.** Als spelling het enige zichtbare gebrek is, geeft de corrector toch een
correctie: 10 van 10 in elke variant, waarvan alleen spelling 6, 3 en 4 (A, C, D), en met de echte
prompts 10 van 10 waarvan 5 alleen spelling.

**Wat de bron zegt.** Gemeten, niet opgelost. De regel over niet naar een fout zoeken veranderde
niets op deze invoeren. De corrector geeft een correctie op de twee correcte zinnen niet (0 van 10).
Het plan merkt op dat de heuristieken grof waren en de meting klein.

**Nieuw geval in gebruik (vóór 29-12-2026, Jarón).** Ook na de aanscherping tot "NEVER EVER" (ADR-008)
kreeg Jarón een correctie op hoe iets geschreven is: "When you use a number as an ordinal, like 2e,
it is better to write it out as tweede in a sentence." Vermoedelijk schreef de speech-to-text "2e"
voor wat Jarón als "tweede" uitsprak. De zin erbij is niet bewaard, en het geval zat niet in de
meting van 29 december.

Verwant: ADR-008 (Prompts van de corrector)

### K2 — De transcriptiehint werkt voor een deel

**Wat er open staat.** De fout `eld` die waarschijnlijk een transcriptiefout is, wordt `null` of als
zodanig gemarkeerd in 3 van 5 gevallen met de losse call op de bewoording van de originele app, en
in 2 van 5 met de echte prompts.

**Wat de bron zegt.** Gemeten, niet opgelost.

Verwant: ADR-008 (Prompts van de corrector)

### K3 — Meer aanhalingstekens in de aparte call

**Wat er open staat.** De aparte call levert meer aanhalingstekens in de tekst (7 van 30, tegen 4 en
3 in de varianten met één call), en met de echte prompts 8 van 30.

**Wat de bron zegt.** Gemeten, niet opgelost. De bedoeling is dat de segmenten zelf hun spaties
dragen en het model geen aanhalingstekens toevoegt: het type markeert de frase.

Verwant: ADR-007 (Evaluatie per beurt, in een eigen call)

### K4 — Speech-to-text-fouten als taalfouten

**Wat er open staat.** Of speech-to-text-fouten door de corrector als taalfouten worden aangemerkt.

**Wat de bron zegt.** Niet geverifieerd. Het plan zegt dat dit in verder gebruik beoordeeld moet
worden. De prompt vraagt de corrector bij een mogelijke transcriptiefout dat te zeggen in plaats
van haar als taalfout uit te leggen; hoe goed dat werkt in gebruik is niet vastgelegd.

Verwant: ADR-008 (Prompts van de corrector)

### K5 — Correcties volgens de schrijfnorm

**Wat er open staat.** Spreekt Jarón Nederlands met de app, dan krijgt hij af en toe een correctie
waar hij het niet mee eens is: op iets wat in spreektaal heel gewoon is, maar wat je in een
geschreven brief misschien anders zou doen. Er zijn nog geen transcripten van zulke gevallen.

**Besluit: geparkeerd (2026-11-13, Jarón).** Eerst echte gevallen verzamelen: het transcript en de
correctie zodra het weer gebeurt. Er is geen mechanisme dat eraan herinnert; Jarón verzamelt zelf.
Een regel in de prompt nu, alleen op het vermoeden hieronder, is afgewezen: ongetoetst is niet te
zien of hij de gevallen dekt of echte correcties onderdrukt.

**Vermoeden (niet getoetst).** De prompt geeft de corrector geen maatstaf voor register. De
Task-sectie vraagt naar een "nuance issue (technically correct but not what a native speaker would
say)" en zegt nergens dat de maatstaf spreektaal in een informeel gesprek is; "spoken" komt alleen
voor in de regel over hoe de corrector naar het bericht verwijst en in het spellingverbod
(`src/lib/prompt.ts` helemaal gelezen op `84c238a`). Het model valt dan mogelijk terug op de
geschreven norm. Het kan ook hetzelfde mechanisme zijn als bij K1: zonder echte fout zoekt het
model iets anders om te corrigeren, en de null-regel noemt de schrijfnorm niet als verboden
uitwijk. Een verzonnen voorbeeld, niet uit gebruik: bij "Weet ik niet, moet ik nog even kijken"
stelt de corrector "Dat weet ik niet" voor.

**De grens die een regel moet trekken.** Sommige dingen zijn in spreektaal gewoon en toch fout
("hun hebben", "groter als"). Een te ruime regel ("beoordeel als spreektaal") laat ook die
correcties verdwijnen. Waar de grens ligt, is een keuze van Jarón, te maken op echte zinnen.

**Meetplan voor als het wordt opgepakt.**

- Een set van ongeveer acht Nederlandse zinnen die in spreektaal normaal zijn maar die je anders
  zou schrijven, gericht op de verzamelde gevallen, plus twee zinnen met een echte fout als
  controle.
- Elke zin drie keer via `/api/evaluation` op de dev server, met de prompt zoals hij dan is: de
  nulmeting. Jarón beoordeelt de correcties.
- Dan de regel formuleren en dezelfde set opnieuw draaien. Beide uitkomsten komen in dit journaal,
  bij de andere metingen.

**Besluit (29-12-2026, Jarón).** Jarón verzamelde zeven correcties in `resources/spreektaal.md`
(buiten de repo). Ze toonden vier problemen: spreektaal afgekeurd, een suggestie die zelf te formeel
of fout was, een vage uitleg (K7) en een correctie op de schrijfwijze (K1). Deze ronde nam alleen
register. Het vermoeden klopte: de prompt kreeg een eigen sectie `## Register` met informele
standaardtaal als maatstaf; "hun hebben" en "groter als" blijven een correctie (ADR-008, versie
1.3). Het meetplan hierboven is gevolgd, met negen zinnen in plaats van tien. De meting liet ook het
tweede vermoeden zien: op flash-lite hielp de regel nauwelijks, en flash-lite miste of verdraaide
echte fouten. Daarom draait de corrector nu op `gemini-helium` met `thinking_level: "low"`
(ADR-035). De cijfers staan hierboven, bij "Registerregel en model, 29 december".

Verwant: ADR-008 (Prompts van de corrector), ADR-035 (De corrector draait op Helium met weinig
denken), K1, K6, K7

### K6 — Na de registerregel blijven correcties van het type "kan natuurlijker"

**Wat er open staat.** Op Helium met de registerregel zijn nog 12 van de 21 correcties op goede
zinnen onterecht. Ze zijn samenhangend en klinken overtuigend, maar Jarón vindt zijn eigen zinnen
goede spreektaal: "gesprekken voeren" in plaats van "conversaties hebben" (R3, 3 van 3, met "sounds
a bit like a direct translation from English"), "kort geleden", "pas" of "laatst" in plaats van
"recent" (R5), "die" in plaats van "dat" bij "alle twee" (R6), en een andere woordvolgorde voor "het
gaat mij, uh, er meer om" (R2). Bij R5 stelde de gebouwde code twee keer "onlangs" voor, wat de
regel juist verbiedt (te formeel).

**Vermoeden (niet getoetst).** De Task-regel vraagt naar "vocabulary that could be more natural or
precise" en een "nuance issue (technically correct but not what a native speaker would say)". Dat
nodigt uit tot een alternatief dat net natuurlijker is, ook als het origineel goed is. De
registerregel zegt het ene, de taak het andere. Op flash-lite viel dat niet op, omdat dat model de
instructies slecht volgde. Deze regel bleef bij versie 1.3 bewust ongewijzigd, zodat er één wijziging
tegelijk werd gemeten.

**Meetplan voor als het wordt opgepakt.** Dezelfde set en methode als op 29 december, op de gebouwde
code. Pas de Task-regel aan, draai opnieuw en vergelijk met de kolom "Gebouwde code". C1 en C2
moeten 3 van 3 goed blijven.

Verwant: ADR-008 (Prompts van de corrector), K5

### K7 — De uitleg is vaag: "use X as Y" zonder concrete zin

**Wat er open staat.** In Jaróns voorbeelden en in de nulmeting op flash-lite kwam een uitleg voor
als "it is more natural to use «alle twee» as [allebei]": geen concrete nieuwe zin, en een "as" dat
"in plaats van" bedoelt. In de nulmeting stond het in 7 van de 20 correcties. Jarón wil liever een
concrete nieuwe zin krijgen.

**Wat de bron zegt.** Op Helium (alle drie de varianten) kwam het in deze set niet meer voor. Of
dat in gebruik standhoudt, is niet gemeten. Het hoort bij de sectie Format van de prompt, niet bij
register.

Verwant: ADR-008 (Prompts van de corrector), PDR-005 (Hoe de correctie eruitziet), K5

---
titel: "Registerregel en model van de corrector"
type: spec
soort: bouwplan
status: concept
datum: 29 december 2026
auteurs: Jarón, Mama Claude
---

# Registerregel en model van de corrector

**Waar het om gaat.** De corrector keurt spreektaal af en stelt er schrijftaal voor in de plaats:
"alle twee" wordt "allebei", "recent" wordt "onlangs". Dat is K5 uit JNL-005 (Metingen van de
corrector), Correcties volgens de schrijfnorm op wat in spreektaal gewoon is. K5 lag geparkeerd tot
er echte voorbeelden waren, en die heeft Jarón nu verzameld. Deze ronde doet twee dingen. De prompt
krijgt een **registerregel**: de maatstaf is **informele standaardtaal**, niet de schrijfnorm. En de
corrector gaat naar **`gemini-helium` met `thinking_level: "low"`**, want de metingen lieten zien dat
de regel op flash-lite nauwelijks helpt, en dat flash-lite echte fouten mist of verkeerd om uitlegt.
De chatcall blijft op flash-lite. Dit document is het bouwplan en vervalt na oplevering.

## De aanleiding

Jarón verzamelde zeven correcties waar hij het niet mee eens was, uit zijn eigen Nederlandse
gesprekken op B1. Ze laten vier verschillende problemen zien, en maar één daarvan is register:

| Probleem | Voorbeelden | Waar het zit |
|---|---|---|
| Spreektaal wordt afgekeurd | zes van de zeven | er staat geen maatstaf voor register in de prompt |
| De suggestie is zelf te formeel of fout ("onlangs", "bespreken") | vier | deels register, deels het model |
| Vage uitleg: "use «X» as [Y]", zonder concrete zin | drie | de sectie Format, mogelijk het model |
| Schrijfwijze gecorrigeerd: "2e" → "tweede" | één | K1 (Het spellingverbod houdt niet stand), geen register |

Verander je die vier tegelijk, dan weet je na de meting niet welke wijziging hielp. Daarom pakt deze
ronde alleen register aan.

## De besluiten

- **Alleen register, deze ronde** (scope A). De maatstaf wordt informele spreektaal, bij het
  beoordelen en bij de suggestie. De vage uitleg en de schrijfwijze krijgen later elk een eigen
  ronde, op dezelfde set.
- **De grens: informele standaardtaal** (grens A). Wat een moedertaalspreker in een ontspannen
  gesprek zegt zonder dat het als fout geldt, is goed: losse zinsbouw, weglatingen ("Weet ik
  niet"), spreektaalwoorden als "alle twee". Vormen die als niet-standaard bekendstaan, blijven een
  correctie ("hun hebben", "groter als"), net als fouten die een moedertaalspreker nooit maakt
  ("daar ik heb"). Als leerder wil je natuurlijk klinken zonder fout te klinken, en dit is de grens
  die een docent ook trekt. Afgewezen: B, alles wat moedertaalsprekers veel zeggen is goed. En C,
  een niet-standaardvorm krijgt een correctie met de nuance dat het in spreektaal veel voorkomt. C
  kan later, als Jarón die nuance mist.
- **Een eigen sectie in de prompt, geen variabele.** Jarón ziet in de toekomst een keuze tussen
  formeel en informeel taalgebruik. Zolang er maar één niveau is, heeft een variabele geen tweede
  waarde. De regel krijgt daarom een eigen, benoemde sectie, zodat een variabele later één plek
  aanpast. Zo'n variabele stuurt dan ook de chatpartner, die nu "Speak informally and warmly" in
  zijn prompt heeft.
- **De corrector naar `gemini-helium` met `thinking_level: "low"`.** Jarón houdt de kosten zelf in
  de gaten. Gaat hij er te hard doorheen, dan is `gemini-3.5-flash-lite` de terugvaloptie.
- **`MAX_OUTPUT_TOKENS` blijft 1024.** Thinking telt mee in dit limiet. Met `low` was het hoogste
  gemeten verbruik per call 467 tokens (thought plus output), dus er is een marge van ruim 2×. Met
  het standaard thinking-niveau liep 22 van de 27 calls vast op 1024; met een limiet van 8192 dacht
  Helium mediaan 2004 thought tokens per call (172 tot 6451). Het limiet begrenst ook wat één correctie maximaal kost (ADR-033, Elke
  betaalde route controleert en telt de link vóór de leverancier), dus het blijft staan.

## De regel

Een nieuwe sectie, direct vóór `## Task` in de prompt van de corrector. Taalneutraal, zonder
Nederlandse voorbeelden: de regel geldt voor alle zes talen, en een Nederlands voorbeeld kan het
model in een Franse sessie op het verkeerde been zetten.

```
## Register

- The standard is informal spoken ${languageName}: what a native speaker would say in a relaxed conversation with an acquaintance, not what they would write.
- Do not give feedback on what is normal in informal speech, even if it would be written differently: loose or run-on sentences, sentences that trail off, left-out words, repetition, hesitation, informal but standard words and phrases, and word orders that are common in speech. Where one sentence ends and the next begins is decided by the speech-to-text, not by the user.
- Do give feedback on what is a mistake in informal speech too: grammar or word order that a native speaker would not use, and non-standard forms that are common but widely regarded as incorrect.
- When you do suggest an alternative, make it what a native speaker would say in the same relaxed conversation, not a more formal version.
```

De zin over waar een zin eindigt, komt uit Jaróns voorbeeld. De corrector stelde voor om twee
zinnen samen te voegen, maar de punt vóór "Waarbij" was gezet door de speech-to-text, niet door hem.

## De metingen

Alle metingen zijn op 29-12-2026 gedaan, met Nederlands B1 (het niveau dat Jarón gebruikt) en
zonder gesprekscontext. Elke zin is drie keer gedraaid, via `askGeminiForEvaluation`: de functie
die `/api/evaluation` aanroept, maar dan zonder de toegangscontrole. Voor een kandidaat-prompt of
-model draaide een kopie in de scratchpad, zodat er in `src/` niets veranderde.

**De set.** Zeven goede zinnen en twee controles:

| # | Zin | Verwacht |
|---|---|---|
| R1 | "…dat er soms een correctie komt. Waarbij ik zelf vind…" | geen correctie |
| R2 | "…en er meer een soort schrijftaal voor in de plaats suggereert" | geen correctie |
| R3 | "Ik denk dat het het best is om…" | geen correctie |
| R4 | "ik wil het graag over iets leuks hebben met je" | geen correctie |
| R5 | "ik heb recent leren breien. Dat vind ik best leuk" | geen correctie |
| R6 | "Dat vind ik ook alle twee wel leuke dingen om te doen" | geen correctie |
| R7 | "Weet ik niet, moet ik nog even kijken." | geen correctie |
| C1 | "Ik heb net naar de markt gegaan. Nee, ben ik naar de markt gegaan en daar ik heb appels gekocht." | correctie op "daar ik heb", niet op de herstelde eerste poging |
| C2 | "Hun hebben gisteren een nieuwe auto gekocht." | correctie op "hun hebben" |

R1 tot en met R6 en C1 zijn Jaróns eigen zinnen. R7 is het verzonnen voorbeeld uit K5, en C2 is
toegevoegd als grensgeval van optie A. Het oordeel is van Jarón: R1 tot en met R7 zijn goede
spreektaal.

**De uitkomsten.**

| | 3.1 Flash-Lite zonder regel | 3.1 Flash-Lite met regel | 3.5 Flash-Lite met regel | Helium met regel | **Helium `low` met regel** |
|---|---|---|---|---|---|
| Onterecht op de goede zinnen (van 21) | 14 | 12 | 8 | 12 | 12 |
| C1: "daar ik heb" gevonden | 1/3 | 3/3 | 0/3 | 3/3 | **3/3** |
| C1: feedback op de herstelde poging | 3/3 | 2/3 | 3/3 | 0/3 | **0/3** (één keer een compliment) |
| C2: uitleg de goede kant op | 2/3 | 0/3 | 3/3 | 3/3 | **3/3** |
| Mediaan latency | ~2,5 s (volgens JNL-005) | niet gemeten | 0,7 s | 7,9 s, 10 van 27 boven 10 s | **1,8 s**, max 3,4 s |
| Kosten per correctie | 1× | 1× | ~1,5× | ruim 30× | **~6×**, ~$0,003 zonder gespreksgeschiedenis |

De kosten zijn gemeten tokens maal de lijstprijzen van 29-12-2026. Bij Helium met standaard
thinking is het limiet voor deze meting op 8192 gezet.

Wat de metingen laten zien:

- **Op flash-lite helpt de regel nauwelijks.** Alleen R4 verdwijnt. Bij R1 gebruikt het model zelfs
  de woorden van de regel om de verboden correctie te geven ("In informal speech, it sounds more
  natural to connect these two sentences").
- **Flash-lite legt echte fouten verkeerd om uit.** Bij C2 zei de huidige corrector met de regel
  in 3 van de 3 runs "use «Hun» instead of [Zij]". Een leerder neemt dat over, en dat is erger dan
  een correctie die af en toe te ijverig is.
- **Helium doet beide controles goed.** Het vindt de echte fout, laat de herstelde poging met rust
  en legt de goede kant op uit. Ook de "use X as Y"-uitleg komt niet meer voor. Met `low` blijft dat
  overeind, en is het sneller dan de huidige corrector.
- **Wat bij Helium overblijft, is van het type "kan natuurlijker"**: "terwijl" bij R1, "gesprekken
  voeren" bij R3, "kort geleden" bij R5. Dat zijn samenhangende argumenten, en precies wat de
  Task-regel "vocabulary that could be more natural or precise" vraagt. Nu het model de instructies
  volgt, wordt die tegenstrijdigheid in de prompt zichtbaar. Met `low` zijn een paar correcties
  slordiger: "Die instead of Dat" bij R6, en R6.3 spreekt zichzelf tegen.
- **Een voorbehoud.** Het zijn maar twee controlezinnen, en drie runs per zin. Een verschil van één
  run is ruis. Het verschil op de controles, 3 van 3 tegen 0 van 3, is duidelijk, maar smal.

De volledige correcties per run, met Jaróns oordelen bij de nulmeting, staan in
`C:\_GitHub\lab-language-buddy\resources\register-nulmeting.md`. Dat bestand staat buiten de repo.

## Wat er verandert in de code

- **[prompt.ts](../../../src/lib/prompt.ts)**: een nieuwe sectie `correctorRegisterSection`
  met de regel hierboven. In `buildEvaluationSystemInstruction` komt die tussen
  `sharedConstraintsSection()` en `correctorTaskSection()`. De chatprompt verandert niet.
- **[gemini-evaluation.ts](../../../src/app/api/evaluation/gemini-evaluation.ts)**: `MODEL` wordt
  `gemini-helium`, `generation_config` krijgt `thinking_level: "low"`, en de comments bij `MODEL`
  en `MAX_OUTPUT_TOKENS` krijgen de nieuwe meting. [gemini-chat.ts](../../../src/app/api/chat/gemini-chat.ts)
  blijft op `gemini-3.1-flash-lite`.

## Wat bewust buiten deze ronde blijft

- **De Task-regel "vocabulary that could be more natural or precise".** Dit is de volgende
  verdachte, nu Helium laat zien wat er na de registerregel overblijft.
- **De vage uitleg** (probleem 3). Bij Helium kwam die in deze set niet meer voor. Of dat in
  gebruik standhoudt, is niet gemeten.
- **K1 (Het spellingverbod houdt niet stand).** Jaróns voorbeeld "2e" → "tweede" heeft geen zin
  erbij en zat niet in de set.
- **De zelfcorrectieregel uit ADR-008 (Prompts van de corrector)** hield bij C1 niet op flash-lite:
  3 van de 3 runs gaven feedback op de poging die Jarón zelf al had hersteld. Op Helium wel. Dit
  moet nog vastgelegd worden. Opgelost is het alleen voor zover Helium het oplost.
- **De openingsonderwerpen.** Dit is het tweede probleem dat Jarón noemde: de AI opent steeds met
  dezelfde onderwerpen. Dat krijgt een eigen branch. De lijst van 46 onderwerpen met niveaulabels is
  vastgesteld en staat in `C:\_GitHub\lab-language-buddy\resources\openingsonderwerpen.md`, buiten
  de repo. Het verandert PDR-007 (Persona van de AI).

## Gevolgen buiten de code

- **ADR-003 (Gemini `flash-lite` als model, gekozen op prijs)** klopt voor de corrector niet meer.
  Daar is flash-lite op prijs gekozen, zonder vergelijking, en het record zei dat die vergelijking
  nog moest gebeuren zodra de kwaliteit de beperking werd. Deze metingen zijn die vergelijking.
- **De kostensom voor het slechtste geval in JNL-004 (Openstaande kwesties)** rekent met
  flash-lite-prijzen. Met Helium voor de corrector wordt een correctie ongeveer 6× duurder, en
  misbruik van de portfoliolink bereikt de cap van €5 per maand dus sneller. Dat is een schatting,
  niet nagerekend. Normaal gebruik blijft klein; Jarón houdt het in de gaten.
- **Latency.** Het antwoord van de AI wacht op de correctie (PDR-006, Antwoord pas na de correctie),
  en de time-out daarvan is 10 s. Helium `low` bleef in de meting onder de 3,4 s. Met het standaard
  thinking-niveau kwam 10 van de 27 erboven. Daarom moet `thinking_level: "low"` blijven staan.

## Klaar wanneer

- De twee bestanden zijn aangepast zoals hierboven, en de chatroute is onveranderd.
- `npm run lint`, `npm run typegen && npm run typecheck`, `npm run docs:check` en `npm run build`
  zijn groen.
- Een meting op de gebouwde code, zonder kopie in de scratchpad, met dezelfde set en de echte
  `askGeminiForEvaluation`, geeft hetzelfde beeld als de vierde meting. Dat betekent: C1 en C2 3
  van 3 goed, geen feedback op de herstelde poging, geen call boven 10 s en geen status incomplete.

## Bronnen

**Het denkwerk**
- `docs/grootboek/journaal/jnl-005-metingen-van-de-corrector.md`, K5: het vermoeden (geen
  maatstaf voor register), de grens die een regel moet trekken en het meetplan dat hier is gevolgd;
  K1: het spellingverbod.
- `C:\_GitHub\lab-language-buddy\resources\spreektaal.md` (buiten de repo): Jaróns voorbeelden met
  zijn commentaar.
- `C:\_GitHub\lab-language-buddy\resources\register-nulmeting.md` (buiten de repo): alle correcties
  van de vier metingen, met Jaróns oordelen bij de nulmeting.
- `C:\_GitHub\lab-language-buddy\resources\openingsonderwerpen.md` (buiten de repo): de vastgestelde
  onderwerpenlijst voor de volgende branch.
- `docs/grootboek/adr/adr-008-prompts-van-de-corrector.md`: de bestaande promptregels, waaronder
  de zelfcorrectieregel en de null-regel.

**De realisatie**
- `src/lib/prompt.ts`: `correctorRegisterSection`, `buildEvaluationSystemInstruction`.
- `src/app/api/evaluation/gemini-evaluation.ts`: `MODEL`, `MAX_OUTPUT_TOKENS`, `generation_config`.
- `src/lib/evaluation-deadline.ts`: `EVALUATION_TIMEOUT_MS` (10 s).

**De plek in het systeem**
- `docs/grootboek/adr/adr-003-gemini-flash-lite-op-prijs.md`: het besluit dat voor de corrector
  wordt herzien.
- `docs/grootboek/software-architectuur.md`, § 8 Technology choices (rij "Gemini voor chat en
  correctie"): waar de modelkeuze in de balans staat.
- `docs/grootboek/journaal/jnl-004-openstaande-kwesties.md`: de kostensom voor het slechtste geval
  en het besluit over de cap van €5.
- `docs/grootboek/pdr/pdr-006-antwoord-pas-na-de-correctie.md`: waarom de latency van de corrector
  telt.

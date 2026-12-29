# ADR-035: De corrector draait op Helium met weinig denken

- **Status:** implemented
- **Date:** 2026-12-29
- **Implementation:** 100
- **Type:** Architecture Decision Record (WHAT do we build)

## Besluit

De corrector (`/api/evaluation`) draait op **`gemini-helium` met `thinking_level: "low"`**. De
chatcall blijft op `gemini-3.1-flash-lite`. `MAX_OUTPUT_TOKENS` van de corrector blijft 1024.

Het principe eronder: **elke call krijgt het model dat zijn taak vraagt, niet één model voor de
hele app.** De chatpartner hoeft alleen een vriendelijk antwoord van twee tot vier zinnen te geven.
De corrector moet een fout vinden, de goede kant op uitleggen en een herstelde fout met rust laten,
en een fout daarin neemt de leerder over. Daar zit het geld goed. De twee routes hadden daarom al
elk een eigen modelconstante.

Voor de corrector vervangt dit ADR-003 (Gemini `flash-lite` als model, gekozen op prijs). Voor de
chatcall blijft ADR-003 gelden.

## Waarom

**Drie krachten.** Prijs: ADR-003 koos flash-lite als het goedkope uiteinde, zonder vergelijking,
en zei dat die vergelijking moest volgen zodra de kwaliteit de beperking werd. Kwaliteit: de
corrector keurde spreektaal af, en bij de metingen voor de registerregel (JNL-005, Metingen van de
corrector, K5) bleek flash-lite ook echte fouten te missen of verkeerd om uit te leggen. Latency:
het antwoord van de AI wacht op de correctie (PDR-006, Antwoord pas na de correctie), met een
time-out van 10 s (`EVALUATION_TIMEOUT_MS`). Een model dat lang denkt, houdt het gesprek op.

**De metingen** (29-12-2026, Nederlands B1, zonder gesprekscontext, drie runs per zin, via
`askGeminiForEvaluation`; de volledige set en tabel staan in JNL-005 en in de spec
`specs/registerregel-en-model-van-de-corrector.md`). Twee controlezinnen zijn doorslaggevend.
C1 heeft een echte fout ("daar ik heb") na een fout die de gebruiker in dezelfde zin zelf herstelde.
C2 heeft "hun hebben":

- **`gemini-3.1-flash-lite`** met de registerregel vond "daar ik heb" 3 van 3 keer, maar gaf 2 van
  3 keer ook feedback op de herstelde poging. Bij C2 legde hij 3 van 3 keer de verkeerde kant op uit
  ("use «Hun» instead of [Zij]"). Zonder de regel was dat 1 van 3 keer.
- **`gemini-3.5-flash-lite`** legde C2 goed uit, maar vond "daar ik heb" 0 van 3 keer en zat 3 van
  3 keer op de herstelde poging.
- **`gemini-helium`** deed beide controles 3 van 3 keer goed, zonder feedback op de herstelde poging
  en zonder de vage "use X as Y"-uitleg. Met standaard thinking (mediaan ~2000 thought tokens) was de
  mediane latency 7,9 s, en kwamen 10 van de 27 calls boven de 10 s. Met 1024 als limiet liepen 22
  van de 27 vast op status `incomplete`.
- **`gemini-helium` met `thinking_level: "low"`** hield beide controles 3 van 3 goed, met een
  mediaan van 1,8 s en een maximum van 3,4 s.

Op de zeven goede zinnen waren er bij alle Helium-varianten 12 van de 21 correcties onterecht. Bij
3.5 Flash-Lite was dat 8, maar dat model mist C1. Het verschil op de controles (3 van 3 tegen 0 van
3) is duidelijk, maar rust op twee zinnen.

**De controlemeting op de gebouwde code** (29-12-2026, de echte `askGeminiForEvaluation` op de
branch, zonder kopie): 27 calls, 0 fouten, mediaan 2,1 s, maximum 3,5 s. C1 en C2 waren 3 van 3 goed,
zonder feedback op de herstelde poging, en op de goede zinnen waren 12 van de 21 onterecht. Dat is
hetzelfde beeld als de meting op `low`. De correcties per run staan in
`C:\_GitHub\lab-language-buddy\resources\register-nulmeting.md`, buiten de repo.

**De keten tussen de twee modellen** (29-12-2026, na de reconciliatie in DFT-015). In gebruik vertakt
de correctie van een chat-interaction die op flash-lite is gemaakt. Drie gesprekken met de gebouwde
code, elk de opening van de AI en zes beurten: alle 18 correcties slaagden, correctie en antwoord
samen in 1,7 tot 2,7 s. Langere gesprekken zijn niet gemeten.

**De kosten.** Een correctie kost op Helium met `low` ongeveer 6× zoveel als op flash-lite:
~$0,003 per correctie zonder gespreksgeschiedenis, gerekend met gemeten tokens en de lijstprijzen van
29-12-2026. Jarón koos dit en houdt de kosten zelf in de gaten.

## Afgewogen

- **Flash-lite houden en verder aan de prompt werken.** Afgevallen: de registerregel hielp op
  flash-lite nauwelijks (14 naar 12 onterecht), en bij R1 gebruikte het model de woorden van de
  regel om juist de verboden correctie te geven. Een fout die verkeerd om wordt uitgelegd, los je
  niet op met een regel over register.
- **`gemini-3.5-flash-lite`.** Ongeveer 1,5× de prijs, het snelst (mediaan 0,7 s) en de minste
  onterechte correcties op de goede zinnen. Afgevallen omdat hij C1 volledig mist. Dit is de
  terugvaloptie als Helium te duur blijkt.
- **Helium met standaard thinking.** Inhoudelijk niet beter dan `low` op deze set, en te traag voor
  de time-out van 10 s.

## Gevolgen

- **Code:** `MODEL`, `MAX_OUTPUT_TOKENS` en `generation_config` in
  `src/app/api/evaluation/gemini-evaluation.ts`. `src/app/api/chat/gemini-chat.ts` blijft op
  flash-lite.
- **`thinking_level: "low"` moet blijven staan.** Zonder `low` gaat de latency door de time-out
  van PDR-006 heen, en loopt het grootste deel van de calls vast op `MAX_OUTPUT_TOKENS`.
- **`MAX_OUTPUT_TOKENS` blijft 1024.** Thinking telt mee. Met `low` was het hoogste gemeten verbruik
  467 thought- en output-tokens samen, dus de marge is 2,2×. Het limiet begrenst ook wat één
  correctie maximaal kost (ADR-033, Elke betaalde route controleert en telt de link vóór de
  leverancier). Meet opnieuw als het model of het denkniveau verandert.
- **Een typfout in de modelnaam vangt typecheck niet.** Het type voor het model in `@google/genai`
  (2.27.0) eindigt op `(string & {})`, dus elke string compileert. `thinking_level` is wel getypt
  (`"minimal" | "low" | "medium" | "high"`).
- **De kostensom voor het slechtste geval** in JNL-004 (Openstaande kwesties) rekent met
  flash-lite-prijzen. Met Helium voor de corrector wordt die ruwweg hoger: de helft van de calls
  wordt ongeveer 6× duurder. Dit is een schatting, niet nagerekend. Misbruik van de portfoliolink
  bereikt de cap van €5 per maand daardoor sneller.
- **Landing:** de rij "Gemini voor chat en correctie" in § 8 van
  `docs/grootboek/software-architectuur.md`, bij de oplevering, met akkoord van Jarón
  (communicatieplicht).
- Zie ook ADR-008 (Prompts van de corrector), versie 1.3, voor de registerregel die in dezelfde
  ronde kwam.

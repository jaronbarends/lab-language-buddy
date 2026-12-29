# DFT-015: Reconciliatie na ADR-035 en de registerregel — geen drift; de modelwissel stond al in § 8

- **Status:** resolved
- **Date:** 2026-12-29
- **Trigger:** reconciliatie per pull request (HDR-026, Een pull request die code in een werkgebied
  raakt, sluit met een reconciliatie) voor de branch `corrector-register-helium`. Commit `a2f3732`
  wijzigt `src/lib/prompt.ts` en `src/app/api/evaluation/gemini-evaluation.ts`, die allebei in het
  werkgebied van de balans vallen; `prompt.ts` valt ook onder `src/lib/CLAUDE.md`.
  `npm run docs:drift` noemde die twee.

## SOLL vs IST

**SOLL:** `docs/grootboek/software-architectuur.md` en `src/lib/CLAUDE.md` zoals ze bij de vorige
reconciliatie stonden (DFT-014, Reconciliatie na ADR-034 — geen drift; de balans krijgt de
verbindingsvolgorde, op `ca9f6ed`), plus de rij in § 8 die `a2f3732` zelf bijwerkte.
**IST:** de code op `a2f3732`. De prompt van de corrector krijgt een eigen sectie
`correctorRegisterSection`, tussen de constraints en de task: de maatstaf is informele spreektaal
(ADR-008, Prompts van de corrector, versie 1.3). De corrector draait op `gemini-helium` met
`thinking_level: "low"` in `generation_config`; `MAX_OUTPUT_TOKENS` blijft 1024, en de call houdt
`store: false`, `previous_interaction_id` en het requestsignaal (ADR-035, De corrector draait op
Helium met weinig denken). De chatroute blijft op `gemini-3.1-flash-lite`.

**Bevindingen: geen drift.** Beide documenten helemaal gelezen; elke bewering over de geraakte code
getoetst aan `a2f3732`.

- **§ 8**, rij "Gemini voor chat en correctie": klopt. De chat op `gemini-3.1-flash-lite` (`MODEL`
  in `gemini-chat.ts`), de correctie op `gemini-helium` met `low` (`MODEL` en `generation_config` in
  `gemini-evaluation.ts`), de time-out van 10 s (`EVALUATION_TIMEOUT_MS` in
  `src/lib/evaluation-deadline.ts`). De niet-gekozen opties komen overeen met "Afgewogen" in
  ADR-035.
- **§ 3**, rij chat- en evaluatieroutes: klopt nog. Beide roepen Gemini pas na de check aan en
  begrenzen het antwoord met `max_output_tokens`; de evaluatie geeft geen nieuw gesprekstoken uit en
  het foutdetail blijft in het serverlog. De rij noemt geen model, ook niet vóór deze commit. Rij
  prompt builder: klopt; de nieuwe sectie valt onder "de system instruction voor de correctiecall",
  en ADR-008 staat al in de kolom met beslissingen.
- **§ 1** punt 1, **§ 2** en **§ 4**: de evaluatie vertakt nog van dezelfde interaction
  (`previous_interaction_id`), wordt niet opgeslagen (`store: false`) en heeft een deadline van
  10 s. De chatdeadline van 30 s (`CHAT_TIMEOUT_MS` in `src/hooks/use-chat-driver.ts`) is niet
  geraakt.
- **§ 6**: dezelfde `GEMINI_API_KEY`, geen nieuwe variabele; `.env.example` is niet geraakt.
- **§ 9**: de nieuwe sectie zet alleen de taalnaam uit `LANGUAGES` in de prompt, dus "waarden die in
  een system prompt terechtkomen zijn begrensd" (`language` en `level` als zod-enums in
  `src/lib/chat-schema.ts`) blijft waar. `max_output_tokens` en het requestsignaal staan nog op
  beide Gemini-calls.
- **`src/lib/CLAUDE.md`** zegt niets over `prompt.ts`, Gemini of een model. Wat het wel zegt
  (reducer, registries, TTS, STT, toegang, teksten voor een gast, keys) raakt deze commit niet. De
  regel "een nieuwe provider is pas af als …" gaat over TTS- en STT-providers onder een registry;
  Helium is een ander model van dezelfde leverancier, geen provider.

**Landing, geen correctie.** ADR-035 landde in dezelfde commit in de rij "Gemini voor chat en
correctie" van § 8, met een regel in de notitie van de front matter, met akkoord van Jarón volgens
de communicatieplicht voor leidende documenten. Een verdere wijziging is niet nodig: de
modelkeuze hoort in § 8, waar ADR-003 (Gemini `flash-lite` als model, gekozen op prijs) ook al stond,
de registerregel hoort in ADR-008, en § 3 beschrijft de routes en de prompt builder op het niveau
van hun verantwoordelijkheid. `src/lib/CLAUDE.md` blijft ongewijzigd.

**Records in dezelfde pull request.** ADR-035 is nieuw. ADR-003 staat op versie 1.1 en geldt alleen
nog voor de chat. ADR-008 kreeg versie 1.3 met de registerregel. In JNL-005 (Metingen van de
corrector) is K5 (Correcties volgens de schrijfnorm) besloten; K6 (Na de registerregel blijven
correcties van het type "kan natuurlijker") en K7 (De uitleg is vaag: "use X as Y" zonder concrete
zin) zijn nieuw.

**Kanttekening, geen drift.** Alle metingen achter ADR-035 draaiden zonder gesprekscontext, ook de
controlemeting op de gebouwde code (JNL-005, de methode van de meting van 29-12-2026; ADR-035, De
metingen). In
gebruik vertakt de Helium-call van een interaction die op flash-lite is gemaakt. Dat Gemini die
keten tussen twee modellen accepteert, en dat `low` met de gespreksgeschiedenis erbij binnen 10 s
blijft, staat niet in de records: grep op `previous_interaction`, `gesprekscontext` en
`geschiedenis` in ADR-035, JNL-005 en de spec vindt alleen het voorbehoud dat de uitkomst in gebruik
anders kan zijn en kosten "zonder gespreksgeschiedenis". De balans beschrijft wat de code doet, en
dat klopt. Of de keten werkt, laat één beurt in een echt gesprek zien, na de opening van de AI.

**Na de reconciliatie gemeten (29-12-2026).** De lead draaide met de gebouwde code drie gesprekken:
de opening van de AI op flash-lite, daarna zes beurten, elk met een correctie op Helium die van de
laatste chat-interaction vertakt, en een antwoord op flash-lite. Alle 18 correcties slaagden, en de
correctie en het antwoord waren samen klaar in 1,7 tot 2,7 s. De keten tussen de twee modellen werkt
dus, en `low` blijft met zes beurten geschiedenis ruim binnen de 10 s. Langere gesprekken zijn niet
gemeten. Met de context erbij gaven "recent" en "alle twee" 6 van de 6 keer geen correctie.

## Patroon

Geen. Net als bij DFT-007 (Reconciliatie na de zelfcorrectieregel van de corrector — geen drift)
verandert een nieuwe promptregel de balans niet: die beschrijft de prompt builder als component,
niet zijn regels. Een modelwissel komt voor het eerst voor; de enige plek waar de balans een model
noemt, § 8, is in dezelfde commit bijgewerkt. Het DFT-register heeft geen eerdere drift door een
modelkeuze (doorzocht op "Gemini", "model", "prompt" en "max_output": alleen DFT-007, over een
promptregel).

## Besluiten

1. **Deze DFT is `resolved`**, met beide documenten onder `documenten` en
   `getoetst-tegen: a2f3732`. Het driftsignaal hoort daarna voor beide stil te zijn.
2. **§ 8 van de balans is in dezelfde commit bijgewerkt**, met akkoord van Jarón. Verder verandert
   er niets aan de balans of aan `src/lib/CLAUDE.md`.
3. **Geen kostenregel.** Het tijdelijke kostenblok liep tot en met DFT-010 (Reconciliatie na
   ADR-032 — het besluit was nog niet geland).

Verwant: DFT-014 (Reconciliatie na ADR-034 — geen drift; de balans krijgt de verbindingsvolgorde)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)
Verwant: ADR-035 (De corrector draait op Helium met weinig denken)
Verwant: ADR-008 (Prompts van de corrector)

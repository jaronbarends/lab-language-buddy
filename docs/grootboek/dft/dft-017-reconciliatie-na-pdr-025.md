# DFT-017: Reconciliatie na PDR-025 — geen drift; de balans krijgt de openingsonderwerpen

- **Status:** resolved
- **Date:** 2026-12-29
- **Trigger:** reconciliatie per pull request (HDR-026, Een pull request die code in een werkgebied
  raakt, sluit met een reconciliatie) voor de branch `vary-opening-topics`. Commit `e0d64ae` voegt
  `src/lib/opening-topics.ts` toe en wijzigt `src/lib/prompt.ts` en
  `src/app/api/chat/gemini-chat.ts`. Die vallen in het werkgebied van de balans (`src/lib`,
  `src/app`); de twee onder `src/lib` vallen ook onder `src/lib/CLAUDE.md`. `npm run docs:drift`
  toonde de werkgebieden. Het signaal zelf stond nog op "up to date", omdat het alleen commits meet
  en de wijziging bij het toetsen nog niet gecommit was.

## SOLL vs IST

**SOLL:** `docs/grootboek/software-architectuur.md` en `src/lib/CLAUDE.md` zoals ze op `main` staan
(`5161050`), het laatst gereconcilieerd in DFT-015 (Reconciliatie na ADR-035 en de registerregel —
geen drift; de modelwissel stond al in § 8), op `a2f3732`.
**IST:** de code op `e0d64ae`, getoetst als working tree vlak vóór die commit. De wijziging hoort
bij PDR-025 (De AI opent met een willekeurig onderwerp uit een vaste lijst).

- `src/lib/opening-topics.ts` (nieuw): een constante lijst onderwerpen, elk met een minimumniveau
  (A1 of B1), en `pickOpeningTopic(level)`. Die kiest met `Math.random` een onderwerp waarvan het
  minimumniveau niet boven `level` ligt, in de volgorde van `CEFR_LEVELS`. De module heeft geen
  state.
- `src/lib/prompt.ts`: `AI_STARTING_PROMPT` wordt het niet-geëxporteerde
  `AI_STARTING_PROMPT_PREFIX`. `buildAiStartingPrompt(topic)` geeft het vaste begin met
  `Topic: <onderwerp>` erachter. De Scenario-regel van de chatpartner zegt dat het eerste bericht
  een onderwerp noemt en houdt de opening kort: hooguit twee zinnen, met hooguit één korte zin over
  zichzelf vóór de vraag. De regel van de corrector over het verborgen startbericht noemt het vaste
  begin en het onderwerp.
- `src/app/api/chat/gemini-chat.ts`: bij `aiStarts` is de input
  `buildAiStartingPrompt(pickOpeningTopic(body.level))`, met een commentaar waarom het onderwerp
  niet in de system instruction staat.
- Niet geraakt (`git status` en `git diff --stat`): `src/app/api/chat/route.ts`,
  `src/lib/chat-schema.ts`, de mockroutes, `src/hooks/use-chat-driver.ts` en `.env.example`.

**Bevindingen: geen drift.** Beide documenten helemaal gelezen; elke bewering over de geraakte code
getoetst aan de working tree.

- **§ 3**, rij chat- en evaluatieroutes: klopt. De route controleert en telt eerst
  (`checkConversationAccess`) en roept dan `askGemini` aan. Het onderwerp wordt pas daarbinnen
  gekozen, dus ook na de check. `max_output_tokens` (`MAX_OUTPUT_TOKENS`) en het foutpad naar het
  serverlog zijn niet veranderd.
- **§ 3**, rij prompt builder: "Bouwt bij elke request de system instruction voor de chatcall en
  voor de correctiecall." Dat klopt nog, maar het is niet meer alles: `prompt.ts` bouwt nu ook de
  input van de openingscall. Het vaste startbericht stond er al als constante, en de rij noemde het
  toen ook niet. Nieuw is dat het een bouwfunctie is, met een waarde die de chatroute meegeeft. De
  Scenario-regel en de regel van de corrector zijn prompttekst, en die beschrijft de balans niet,
  zoals in DFT-007 (Reconciliatie na de zelfcorrectieregel van de corrector — geen drift).
- **`opening-topics.ts`** staat niet in de balans, en de opening van de AI ook niet (grep op
  `opening`, `onderwerp`, `aiStarts` en `begint` in de balans: alleen "begint met luisteren" in § 4
  en "begintijd" in § 6).
  § 7 zegt alleen dat de chatrequest een union met discriminator `kind` is.
- **§ 1** punt 1: de routes blijven stateless. `pickOpeningTopic` kiest uit een constante lijst en
  onthoudt niets tussen gesprekken (PDR-025, "Geen geheugen"). Het onderwerp komt in de
  openingsbeurt bij Gemini terecht, net als het vaste startbericht ervoor; de geschiedenis blijft bij
  de leverancier.
- **§ 2** en **§ 4**: geen nieuwe route en geen nieuwe pijl. De opening staat niet in het
  sequentiediagram en doet geen evaluatiecall (ADR-007, Evaluatie per beurt, in een eigen call);
  niets daarvan is geraakt.
- **§ 5**: de mockroute voor chat geeft nog vooraf vastgelegde regels (`mockAiLine`), dus in
  mockmodus heeft de opening geen onderwerp. Dat klopt met "Vooraf vastgelegde chat- en
  evaluatieantwoorden".
- **§ 6**: geen nieuwe variabele of geheim.
- **§ 7**: `aiStarts` blijft `{ kind, language, level }`. PDR-025 laat het contract bewust staan, en
  het commentaar bovenaan `opening-topics.ts` zegt dat ook.
- **§ 8**: geen nieuwe technologie; de chat blijft op `gemini-3.1-flash-lite` (`MODEL` in
  `gemini-chat.ts`).
- **§ 9**, "Waarden die in een system prompt terechtkomen zijn begrensd": blijft waar. De system
  instruction krijgt nog alleen de taalnaam en `level`. Het onderwerp gaat in de input van de
  openingscall, niet in de system instruction, en komt niet uit de request: de server kiest het uit
  een constante lijst. Het enige wat de client erover beslist, is `level`, een zod-enum, en daarmee
  uit welke van de twee groepen. "De omvang van invoer en uitvoer is begrensd" blijft ook waar: de
  openingsinput is een vaste zin plus een onderwerp uit die lijst, begrensd door constructie. Het
  requestsignaal gaat nog mee naar de Gemini-call.
- **`src/lib/CLAUDE.md`** zegt niets over `prompt.ts`, de opening of onderwerpen. Wat het wel zegt
  (reducer, registries, TTS, STT, toegang, teksten voor een gast, keys, nieuwe providers) raakt deze
  wijziging niet. De chatroute roept nog `checkConversationAccess` aan vóór er iets naar Gemini gaat.
- **Buiten het werkgebied, ook getoetst:** `docs/code-architectuur.md`, dat geen werkgebied heeft en
  daarom niet onder `documenten` staat. Regel 2.1 is de reden die de spec geeft voor een eigen
  bestand: de lijst verandert los van de prompt. Bij regel 2.4 is de handler van `/api/chat` niet
  geraakt; de keuze zit in `gemini-chat.ts` ernaast, dus de handler blijft dun. Regel 2.6: er is geen
  `index.ts` bij gekomen.

**Wat ontbreekt: het waarom van de plek van het onderwerp.** Het onderwerp staat in de input van
de openingscall en niet in de system instruction. Die gaat bij elke call opnieuw mee (het
commentaar boven de call in `gemini-chat.ts`; ADR-019, Chat-API en gespreksgeschiedenis: "bij elke
call op de server gebouwd"), dus een willekeurig onderwerp daarin zou elke beurt wisselen. Dat is
een technische randvoorwaarde die één verplaatsing breekt. Nu staat ze op twee plekken: het
commentaar in `gemini-chat.ts` en de sectie "Waar het onderwerp gaat" van
`docs/grootboek/specs/openingsonderwerpen.md`, een wegwerpdocument volgens zijn regel in
`docs/index.yml`. PDR-025 noemt de plek in zijn landing, maar niet waarom (helemaal gelezen). Wordt de
spec opgeruimd, dan staat de reden alleen nog in een codecommentaar.

**Landing: PDR-025 landt in § 3 van de balans.** Jarón keurde de tekst op 29-12-2026 goed,
volgens de communicatieplicht voor leidende documenten.

De rij was:

```
| Prompt builder (`src/lib/prompt.ts`) | Bouwt bij elke request de system instruction voor de chatcall en voor de correctiecall. | ADR-019 (Chat-API en gespreksgeschiedenis), ADR-008 (Prompts van de corrector) |
```

en werd deze twee rijen:

```
| Prompt builder (`src/lib/prompt.ts`) | Bouwt bij elke request de system instruction voor de chatcall en voor de correctiecall. Begint de AI, dan bouwt hij ook de input van de openingscall: een vaste zin met het onderwerp. | ADR-019 (Chat-API en gespreksgeschiedenis), ADR-008 (Prompts van de corrector), PDR-025 (De AI opent met een willekeurig onderwerp uit een vaste lijst) |
| Openingsonderwerpen (`src/lib/opening-topics.ts`) | De vaste lijst waaruit de chatroute een onderwerp kiest als de AI begint: willekeurig, gefilterd op niveau en zonder geheugen van eerdere gesprekken. Het onderwerp gaat in de input van de openingscall en niet in de system instruction, want die gaat bij elke call opnieuw mee: een willekeurig onderwerp daarin zou elke beurt wisselen. De server kiest het, dus de chatrequest heeft er geen veld voor. | PDR-025 |
```

In de `notitie` van de front matter kwam na "§ 8 bijgewerkt op 2026-12-29 voor ADR-035 (De
corrector draait op Helium met weinig denken)." deze zin:

```
§ 3 bijgewerkt op 2026-12-29 voor PDR-025 (De AI opent met een willekeurig onderwerp uit een vaste lijst).
```

Overwogen en afgewezen:

- **Niets in de balans.** Dan staat de randvoorwaarde hierboven, zodra de spec is opgeruimd, alleen
  nog in een codecommentaar, en is PDR-025 vanuit de balans niet te vinden.
- **Alleen de rij prompt builder uitbreiden, met `opening-topics.ts` in de naam.** De lijst staat
  juist in een eigen bestand omdat ze los van de prompt verandert (`docs/code-architectuur.md`,
  regel 2.1). Wie het bestand in § 3 zoekt, vindt het dan niet aan het begin van een rij.
- **De lijst of het aantal onderwerpen in de balans.** § 10 houdt feiten die snel bewegen uit de
  balans, en de lijst is inhoud, net als de promptregels van ADR-008.
- **Een regel in `src/lib/CLAUDE.md` dat de lijst van Jarón is, zoals bij `refusal-notices.ts`.**
  Om dezelfde reden als besluit 2 van DFT-007: de regel staat al waar hij wordt toegepast, bovenaan
  `opening-topics.ts` ("The list is his, word for word"), en in de gevolgen van PDR-025. Bij
  `refusal-notices.ts` begint de wijziging in een ander bestand: een nieuwe reden in `RefusalSchema`
  geeft een compileerfout, en die stuurt een agent naar een tekst die hij niet mag verzinnen. Een
  onderwerp verandert alleen in `opening-topics.ts` zelf.

**Kanttekening, geen drift.** De rij in § 9 noemt alleen de system prompt. PDR-025 houdt een
geheugen voor recente onderwerpen open voor later, met een veld in de request aan `/api/chat`
(Waarom, "Geen geheugen"). Zo'n veld komt in de input van een call terecht, niet in de system
instruction, en valt dan niet onder de rij zoals die nu luidt. De spec zegt dat het veld begrensd
moet zijn "omdat het in de prompt terechtkomt", maar de spec vervalt, en PDR-025 zegt het niet (grep
op `begrensd`: geen treffers). Wordt dat veld gebouwd, dan hoort § 9 het te dekken. Nu is er niets
te begrenzen.

**Na de merge van `main` (`1ba4342`).** Terwijl deze branch liep, mergede PR #83 het geluid als de
microfoon klaar is (PDR-024, Een geluid als de microfoon klaar is), met een eigen reconciliatie:
DFT-016 (Reconciliatie na PDR-024 — een hook die niets dispatcht, en geluid in de huisstijl),
getoetst tegen `7d31f90`. Daarom zijn de PDR van deze branch van PDR-024 naar PDR-025 en deze DFT
van DFT-016 naar DFT-017 hernummerd (HDR-007, Mechanisch hernummeren); de DFT met de hand, omdat
beide branches dezelfde bestandsnaam hadden gekozen. Daarna is `main` in de branch gemerged. Het
driftsignaal kiest één basis, de nieuwste, en zag de commits van PR #83 daarna als niet
gereconcilieerd. Inhoudelijk is het gedekt: DFT-016 reconcilieerde die wijziging, en de
samengevoegde balans bevat alle landingen (§ 8 voor ADR-035, § 3 en § 4 voor PDR-024, § 3 voor
PDR-025, en in de notitie alle regels van 29-12-2026). In de merge botste alleen die notitieregel;
de rijen van beide branches in § 3 kwamen er zonder conflict in. `main` raakte `src/lib/CLAUDE.md`
niet. Deze DFT is daarom getoetst tegen de merge-commit, die de code van beide reconciliaties
bevat.

## Patroon

Geen. Prompttekst verandert de balans niet (DFT-007, DFT-015), en dat geldt hier ook voor de
Scenario-regel en de regel van de corrector. Een landing in § 3 zonder drift kwam eerder voor bij
DFT-014 (Reconciliatie na ADR-034 — geen drift; de balans krijgt de verbindingsvolgorde). Nieuw is
dat de reden voor een technische keuze alleen in een wegwerpspec en een codecommentaar stond: de
beslissing is een PDR, maar het waarom van de plek is technisch, en geen record vroeg erom. Het
DFT-register heeft geen eerdere bevinding over de opening of over een reden die alleen in een spec
stond (doorzocht op "opening", "onderwerp", "aiStarts", "spec" en "wegwerp": geen treffers). Eén
geval is geen patroon.

## Besluiten

1. **§ 3 van de balans kreeg de twee rijen hierboven, en de notitie in de front matter de zin
   erbij**, met akkoord van Jarón op 29-12-2026, volgens de communicatieplicht voor leidende
   documenten. De landing staat in dezelfde pull request.
2. **`src/lib/CLAUDE.md` blijft ongewijzigd.**
3. **§ 9 blijft ongewijzigd.** De kanttekening geldt pas als het veld voor recente onderwerpen
   komt.
4. **Deze DFT is `resolved`**, met beide documenten onder `documenten` en
   `getoetst-tegen: 1ba4342`, de merge-commit (zie hierboven). De landing raakt alleen leidende documenten, die buiten elk
   werkgebied vallen, dus het signaal is daarna voor beide stil.
5. **Geen kostenregel.** Het tijdelijke kostenblok liep tot en met DFT-010 (Reconciliatie na
   ADR-032 — het besluit was nog niet geland).

Verwant: PDR-025 (De AI opent met een willekeurig onderwerp uit een vaste lijst)
Verwant: PDR-007 (Persona van de AI)
Verwant: DFT-015 (Reconciliatie na ADR-035 en de registerregel — geen drift; de modelwissel stond al
in § 8)
Verwant: DFT-007 (Reconciliatie na de zelfcorrectieregel van de corrector — geen drift)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)

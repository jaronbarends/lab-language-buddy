---
titel: "Openingsonderwerpen"
type: spec
soort: bouwplan
status: concept
datum: 29 december 2026
auteurs: Jarón, Mama Claude
---

# Openingsonderwerpen

**Waar het om gaat.** Als de AI het gesprek begint, opent hij steeds met ongeveer hetzelfde
onderwerp. Vandaag begonnen drie van de drie testgesprekken met "hoe snel de tijd gaat". Dat ligt
niet aan de formulering van de prompt, maar aan de invoer. Elk gesprek opent met precies dezelfde
zin, en het model weet niet waarmee het de vorige keer opende: elk gesprek is voor het model het
eerste. **De variatie moet dus van buiten het model komen.** De server kiest daarom per gesprek een
willekeurig onderwerp uit een vaste lijst van 46, gefilterd op niveau, en geeft dat mee in de
openingszin. Het onderwerp geldt alleen voor de opening; daarna is het gesprek vrij, zoals nu. Dit
document is het bouwplan en vervalt na oplevering. De productkeuze staat in PDR-025 (De AI opent
met een willekeurig onderwerp uit een vaste lijst).

## Hoe het nu werkt

- Begint de AI, dan stuurt de client `{ kind: "aiStarts", language, level }` naar `/api/chat`.
- De server stuurt Gemini als input altijd `AI_STARTING_PROMPT`: "Start the conversation according
  to the system instructions."
- De system instruction zegt in de sectie Scenario: "If you are the one who has to speak first,
  pick a topic yourself — something with a bit more depth than pure small talk."

Dezelfde invoer betekent elke keer ongeveer hetzelfde, meest waarschijnlijke onderwerp. Een regel
als "wees gevarieerd" helpt niet: het model heeft niets om van te variëren.

## De besluiten

- **Een lijst in de code, willekeurig gekozen** (optie A). Afgewezen: de lijst in de prompt zetten
  en het model "willekeurig" laten kiezen, want een model kiest niet echt willekeurig en blijft bij
  een paar favorieten. Ook afgewezen: het model eerst een paar onderwerpen laten bedenken en de code
  er een laten kiezen, want dat kost output-tokens en geeft minder grip op wat eruit komt.
- **De lijst is van Jarón.** Een eerste versie van 30 onderwerpen kreeg vier thema's erbij: sport,
  relaties, politiek en religie. Politiek en religie wilde Jarón er uitdrukkelijk bij: dat zijn
  prima onderwerpen om te bespreken met een vriendelijke kennis. Bij 39 en 41 gaat het om het land,
  niet om dorp of stad. 39 is herschreven tot "Something people in your country often disagree
  about": "right now" verleidt het model om oud nieuws als actueel te brengen of een actualiteit te
  verzinnen, en het weet niet wat er nu speelt.
- **Twee niveaugroepen: iedereen en vanaf B1.** Een onderwerp is vanaf B1 als het vraagt om een
  mening, terugblik, een verhaal in de verleden tijd of "wat zou je doen als". Daar legt het ERK de
  grens: vanaf B1 kun je redenen en uitleg geven bij meningen. Dat zijn er 14; A1 en A2 houden er 32
  over. Afgewezen: één lijst zonder filter (een A1-leerder krijgt dan "What gives you a sense of
  meaning"), en een prompt die abstracte onderwerpen op A1 concreet maakt (ongetest).
- **Het onderwerp geldt alleen voor de opening** (A). Daarna gaat het gesprek vrij verder, zoals
  PDR-007 (Persona van de AI) zegt. Afgewezen: een thema voor het hele gesprek, dat voelt als een
  les.
- **Geen geheugen, herhalingen toegestaan** (A). De kans dat het volgende gesprek hetzelfde
  onderwerp krijgt, is 2 à 3%. Over tien gesprekken komt er waarschijnlijk wel ergens één terug:
  ruwweg twee op de drie keer vanaf B1, vier op de vijf op A1 en A2. Recente onderwerpen vermijden
  kan later. Dat vraagt opslag in de browser en een extra veld in de request aan `/api/chat`, dus
  een wijziging van het contract tussen client en server, met een veld dat begrensd moet zijn omdat
  het in de prompt terechtkomt.

## Waar het onderwerp gaat

In de **input van de openingscall**, niet in de system instruction. De system instruction gaat bij
elke beurt opnieuw mee. Een willekeurig onderwerp daarin zou dus elke beurt een ander onderwerp
geven. De server kiest het onderwerp; de client en het requestcontract veranderen niet.

## De teksten

Goedgekeurd door Jarón op 29-12-2026.

**De openingszin** (de verborgen input bij `aiStarts`):

```
Start the conversation according to the system instructions. Topic: <onderwerp>
```

**De Scenario-regel van de chatpartner**, was:

```
- You are having a freeform, friendly conversation with the user. If you are the one who has to speak first, pick a topic yourself — something with a bit more depth than pure small talk.
```

wordt:

```
- You are having a freeform, friendly conversation with the user. If you are the one who has to speak first, the first message names a topic: open the conversation about it, with a bit more depth than pure small talk. Keep the opening short: at most two sentences, with at most one short sentence about yourself before your question. The topic is only a starting point; after your opening, follow wherever the user takes the conversation.
```

**De lengte van de opening** kwam er na Jaróns test bij (29-12-2026). Hij beoordeelde elf
openingen: de zeven te lange of iets te lange hadden allemaal drie zinnen, 48 tot 63 woorden, met
de vraag aan het eind na 33 tot 50 woorden over de AI zelf. De vier goede kwamen snel bij de vraag,
of waren als geheel kort (37 tot 49 woorden). Het totale aantal woorden scheidde de groepen niet;
de opbouw wel. De regel noemt daarom zinnen en geen woorden, omdat een model zinnen betrouwbaarder
telt. De regel van 2 tot 4 zinnen voor de andere beurten blijft staan; die zijn niet beoordeeld.

**De verwijzing in de corrector.** De corrector krijgt het gesprek mee, ook de verborgen
openingszin, en mag die niet als taal van de gebruiker behandelen. Zijn prompt noemde de zin
letterlijk. Dat wordt:

```
- The conversation may open with a hidden system message that starts with "${AI_STARTING_PROMPT_PREFIX}" and names a topic; it made the partner speak first. The user did not say it: never treat it as the user's language and never refer to it.
```

Jarón keurde eerst "…and names a topic" goed met de rest van de regel gelijk; letterlijk toegepast
werd dat "a topic that made the partner speak first", alsof het onderwerp de partner liet beginnen.
De lead maakte er in de opdracht "; it made" van zonder het te melden; de reviewer ving het, en
Jarón koos op 29-12-2026 voor deze versie.

## Wat er verandert in de code

- **`src/lib/opening-topics.ts`** (nieuw): de 46 onderwerpen, elk met een minimumniveau (A1 voor
  iedereen, B1 voor de 14 met het label), en één functie die bij het niveau van het gesprek een
  willekeurig onderwerp kiest. Een eigen bestand, omdat de lijst los van de prompt verandert
  (`docs/code-architectuur.md`, regel 2.1). De code draagt de lijst; de lijst die Jarón vaststelde
  staat in `C:\_GitHub\lab-language-buddy\resources\openingsonderwerpen.md`, buiten de repo.
- **`src/lib/prompt.ts`**: de openingszin met het onderwerp, de Scenario-regel en de verwijzing in
  de corrector, zoals hierboven.
- **`src/app/api/chat/gemini-chat.ts`**: bij `aiStarts` wordt de input de openingszin met een
  onderwerp dat bij `body.level` past.

## Wat bewust buiten blijft

- **Geheugen voor recente onderwerpen.** Zie hierboven; kan later.
- **Onderwerpen per taal.** De lijst werkt in alle zes talen en is in het Engels, zoals de rest van
  de prompt; de AI spreekt de doeltaal.
- **Of modellen bij politiek en religie neutraal blijven.** Een vermoeden, niet getest: dan voelt
  het gesprek mogelijk als een interview in plaats van een uitwisseling. De onderwerpen zijn daarom
  geformuleerd vanuit eigen ervaring, niet als debatstelling. Het testen laat zien of dat werkt.

## Klaar wanneer

- `npm run lint`, `npm run typegen && npm run typecheck`, `npm run docs:check` en `npm run build`
  zijn groen.
- Een meting op de gebouwde code laat zien: de openingen op A1 en op B1 variëren en volgen hun
  onderwerp; A1 krijgt nooit een onderwerp dat vanaf B1 is; de corrector noemt het verborgen
  startbericht niet in zijn feedback op de eerste beurt.
- Jarón test in de browser, via de dev server van de worktree op `http://localhost:3001`
  (`npx next dev -p 3001`). De wijziging raakt geen audio, opname of layout, dus een iPhone-test is
  niet nodig.

## Bronnen

**Het denkwerk**
- `C:\_GitHub\lab-language-buddy\resources\openingsonderwerpen.md` (buiten de repo): de vastgestelde
  lijst van 46 onderwerpen met de labels "vanaf B1".
- `docs/grootboek/pdr/pdr-025-opening-met-een-onderwerp-uit-een-vaste-lijst.md`: de productkeuze
  achter dit bouwplan.
- `docs/grootboek/pdr/pdr-007-persona-van-de-ai.md`: de vrije gesprekspartner, die na de opening
  blijft gelden.

**De realisatie**
- `src/lib/opening-topics.ts`: de lijst en de keuze per niveau.
- `src/lib/prompt.ts`: `AI_STARTING_PROMPT_PREFIX` (het vaste begin, niet geëxporteerd; Jarón koos
  de naam op 29-12-2026 omdat `AI_STARTING_PROMPT` de hele openingszin beloofde),
  `buildAiStartingPrompt`, `chatScenarioSection`, en de regel over het verborgen startbericht in
  `correctorTaskSection`.
- `src/app/api/chat/gemini-chat.ts`: de input bij `aiStarts`.
- `src/hooks/use-chat-driver.ts`: waar de client `aiStarts` stuurt.

**De plek in het systeem**
- `docs/grootboek/software-architectuur.md`, § 3: de rijen voor de chatroute en de prompt builder.
- `docs/code-architectuur.md`, regel 2.1: waarom de lijst een eigen bestand krijgt.

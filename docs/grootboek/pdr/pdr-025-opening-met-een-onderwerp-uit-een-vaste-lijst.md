# PDR-025: De AI opent met een willekeurig onderwerp uit een vaste lijst

- **Status:** implemented
- **Date:** 2026-12-29
- **Implementation:** 100
- **Type:** Product Decision Record (WHY this way)

## Besluit

Begint de AI het gesprek, dan opent hij over een **onderwerp dat de server willekeurig kiest uit
een vaste lijst van 46**, gefilterd op het niveau van het gesprek.

- **Twee niveaugroepen.** 32 onderwerpen zijn voor iedereen, 14 alleen vanaf B1: die vragen om een
  mening, terugblik, een verhaal in de verleden tijd of "wat zou je doen als". Op A1 en A2 kiest de
  server alleen uit de 32.
- **Alleen de opening.** Het onderwerp is een startpunt. Na de opening volgt de AI waar de gebruiker
  het gesprek heen neemt, zoals PDR-007 (Persona van de AI) zegt.
- **Een korte opening.** Hooguit twee zinnen, met hooguit één korte zin over de AI zelf vóór de
  vraag. Jarón vond na zijn test openingen van drie zinnen, met twee zinnen over de AI vóór de
  vraag, te lang (elf beoordeeld, 29-12-2026; de analyse staat in de spec). De regel van 2 tot 4
  zinnen per beurt uit PDR-007 blijft voor de andere beurten gelden.
- **Geen geheugen.** Elke keuze is los van de vorige; een onderwerp kan terugkomen.
- **De lijst is van Jarón.** Ze beslaat eten, reizen, hobby's en leren, boeken en films, werk en
  dagelijks leven, buiten en seizoenen, mensen en tradities, thuis, terugblik, sport, relaties,
  politiek en religie, en staat in de code.

## Waarom

- **De spanning.** De AI opende steeds met ongeveer hetzelfde onderwerp; op 29-12-2026 begonnen drie
  van de drie testgesprekken met "hoe snel de tijd gaat". Wie elke dag oefent, krijgt zo elke dag
  dezelfde opening. Dat ligt niet aan de prompt maar aan de invoer: elk gesprek opent met dezelfde
  zin, en het model weet niet waarmee het de vorige keer opende. De variatie moet dus van buiten
  het model komen.
- **Een lijst in de code.** Alleen de code kiest echt willekeurig. Afgevallen: de lijst in de prompt
  zetten en het model laten kiezen, want een model kiest niet echt willekeurig en blijft bij een
  paar favorieten. Ook afgevallen: het model eerst onderwerpen laten bedenken en de code er een
  laten kiezen; dat kost output-tokens en geeft minder grip op wat eruit komt.
- **Gefilterd op niveau.** Een A1-leerder met een paar honderd woorden kan niets met "What gives you
  a sense of meaning, religious or not". Het ERK legt bij B1 de grens waar je redenen en uitleg kunt
  geven bij meningen. Afgevallen: één lijst zonder filter, en een prompt die abstracte onderwerpen op
  A1 en A2 concreet maakt (ongetest).
- **Alleen de opening.** Het probleem zat in de opening, en een vrij gesprek is juist de bedoeling.
  Afgevallen: een thema voor het hele gesprek; dat geeft meer focus, maar voelt als een les.
- **Geen geheugen.** De grote stap is van één onderwerp naar 32 à 46. De kans dat het volgende
  gesprek hetzelfde onderwerp krijgt, is 2 à 3%; over tien gesprekken komt er waarschijnlijk wel
  ergens één terug. Afgevallen voor nu: recente onderwerpen vermijden. Dat vraagt opslag in de
  browser en een veld in de request aan `/api/chat`, dus een wijziging van het contract tussen
  client en server. Het kan later, als herhalingen in de praktijk storen.
- **Politiek en religie horen erbij.** Het eerste voorstel liet ze weg. Jarón wilde ze er
  uitdrukkelijk bij: met een vriendelijke kennis kun je daar prima over praten. De onderwerpen zijn
  geformuleerd vanuit eigen ervaring, niet als debatstelling. "Something people in your country
  often disagree about" vervangt een versie met "right now", omdat het model niet weet wat er nu
  speelt en anders oud of verzonnen nieuws brengt.

Besloten door Jarón op 29-12-2026, in het gesprek over de kwaliteit van de corrector en de
openingen. De eerste versie van de lijst en de niveau-indeling kwamen van de agent; Jarón voegde
sport, relaties, politiek en religie toe, zette 39 en 41 op het land en nam het voorstel voor 39
over.

## Gevolgen

- **Landing.** De opening van een gesprek waarin de AI begint. In de code: de lijst in
  `src/lib/opening-topics.ts`, de openingszin en de Scenario-regel in `src/lib/prompt.ts`, en de
  input bij `aiStarts` in `src/app/api/chat/gemini-chat.ts`. Het bouwplan staat in
  `docs/grootboek/specs/openingsonderwerpen.md`.
- **De lijst wordt in de code onderhouden.** Een onderwerp toevoegen of schrappen is een wijziging
  van `opening-topics.ts`, met Jarón als eigenaar van de inhoud.
- **De corrector** ziet de verborgen openingszin in het gesprek en mag die niet als taal van de
  gebruiker behandelen; zijn prompt verwijst naar die zin, nu met het onderwerp erbij.
- **PDR-007 blijft gelden** voor de rest van het gesprek: een algemene, vriendelijke kennis, 2 tot 4
  zinnen per beurt en hooguit één vraag.
- **Een vermoeden, niet getest:** bij politiek en religie blijven modellen vaak voorzichtig neutraal,
  waardoor zo'n gesprek kan voelen als een interview. De test laat zien of dat stoort.

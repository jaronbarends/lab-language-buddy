# HDR-040: Een bericht aan Jarón legt één beslissing of één stap tegelijk voor

- **Status:** implemented
- **Date:** 2026-12-18
- **Implementation:** 100
- **Type:** Harness Decision Record (HOW do we work)

## Kernprincipe

Wie een bericht leest, kan er maar één ding tegelijk mee doen. Vraagt een bericht Jarón om te
beslissen of te handelen, dan moet dat ene ding vooraan staan, samen met waar we zijn. Staan er
zes dingen naast elkaar, dan moet hij zelf uitzoeken wat er nu van hem gevraagd wordt, en een feit
dat hij moet weten verdwijnt tussen de rest. Het probleem is niet het aantal vragen op zich: losse
vragen die elk in een paar woorden te beantwoorden zijn, lezen prima samen. Het zit in
beslissingen en stappen, omdat die aandacht en een handeling vragen.

HDR-034 (Een beslispunt begint met uitleg, een directe vraag met het antwoord) regelt de volgorde
binnen één keuze. Dit record regelt hoeveel keuzes en stappen er in één bericht staan.

## Besluit

Een werkafspraak in de root-`CLAUDE.md`, onder Werkafspraken, direct na die van HDR-034:

> **Eén beslissing of stap tegelijk** (HDR-040). Vraag je Jarón iets te beslissen of uit te voeren,
> begin dan met waar we staan en wat er nu van hem gevraagd wordt, en leg één beslissing of één
> stap voor. Andere open punten wachten tot ze aan de beurt zijn; noem ze hooguit in één regel
> ("daarna nog: X en Y"). Een feit dat hij moet weten, zoals een nieuwe branch of een sessie die
> doorloopt, krijgt een eigen zin. Losse vragen die elk in een paar woorden te beantwoorden zijn,
> mogen samen.

## Waarom: drie incidenten

Het patroon `instructions-overloaded` in het incidentregister (HDR-009, Terugkerende fouten worden
per patroon gelogd en bij drie vastgelegd als regel) bereikte op 18-12-2026 de drempel van drie:

1. **10-11-2026, voorstel voor koude start ronde 3.** Zes onderdelen met tabellen en vijf open
   vragen. Jarón kon er niet uit halen wat we gingen doen en dacht dat het om een vergelijking van
   twee builds ging.
2. **10-11-2026, de instructie om die run af te maken.** Zes stappen met vertakkingen, zonder te
   zeggen dat de bestaande sessie doorliep. Jarón wist niet of hij opnieuw moest beginnen en of er
   een reconciliatie kwam.
3. **18-12-2026, sessie over de bescherming van de serverroutes.** De berichten van de lead
   stapelden open punten op, en eerdere vragen kwamen steeds terug. Jarón wist niet meer waarop hij
   had gereageerd. Een nieuwe ngrok-branch was aangekondigd in een bericht met veel andere punten,
   en die kende hij daardoor niet. Hij vroeg om één keuze tegelijk.

Alle drie gaan over beslissingen (1 en 3) of stappen die Jarón moest uitvoeren (2), niet over losse
vragen. In elk ontbrak vooraan waar we stonden en wat hij nu moest doen, en in 2 en 3 raakte een
feit zoek dat hij moest weten.

Het derde incident viel terwijl HDR-034 al gold. Dat zegt niets over HDR-034: die regel gaat over
de volgorde van uitleg en advies, niet over het aantal punten in een bericht.

## Afgewogen

- **De regel plus een Stop-hook** die het slotbericht telt, zoals HDR-038 (Een Stop-hook houdt de
  beurt tegen bij een record-id zonder omschrijving) doet voor record-ids. Afgedwongen, maar de
  hook vuurt pas als de tekst al op het scherm staat (zo begrijpt de lead Claude Code; in het
  hookscript niet nagegaan), dus de correctie komt als extra tekst onder een bericht dat al te veel
  was. Tellen per bericht mist incident 3, waar de opstapeling over berichten heen liep, en stappen
  in een geldig verslag geven ruis.
- **De regel plus een vaste slotregel** `Nu aan jou: <één ding>` onder elk bericht dat iets van
  Jarón vraagt. Het ene ding is dan altijd vindbaar en een hook kan het later goedkoop
  controleren, maar het lost de hoeveelheid tekst erboven niet op en kost elk bericht een vast
  stukje ceremonie.

Gekozen (Jarón, 18-12-2026): de regel alleen. De incidenten zijn oordeelsfouten over hoeveelheid,
geen telbaar patroon. Jarón legde de grens: meerdere vragen tegelijk zijn vaak geen probleem; het
probleem zit bij beslissingen en uit te voeren stappen. De grens "in een paar woorden te
beantwoorden" en de regel "daarna nog: …" zijn de invulling van de lead, door Jarón goedgekeurd.

## Gevolgen

- `instructions-overloaded` noemt dit record als `maatregel`, met `beoordeeld-tot: 3`. De
  waarschuwing van `docs:check` ervoor is weg.
- **Niet mechanisch te controleren**, net als HDR-034. De succesmaat is een oordeel per incident
  na de maatregel (HDR-037, Het incidentregister telt elke gevonden fout, en een incident na de
  maatregel vraagt een oordeel). Is het oordeel dat de regel niet hield, dan is de vaste slotregel
  de eerste kandidaat, omdat die controleerbaar is zonder te tellen. Dat is niet besloten.
- **De grens is een oordeel.** Of een vraag "in een paar woorden te beantwoorden" is, beslist de
  agent.
- De root-`CLAUDE.md` is een leidend document: de wijziging is aan Jarón getoond en door hem
  gecontroleerd.

Verwant: HDR-009 (Terugkerende fouten worden per patroon gelogd en bij drie vastgelegd als regel)
Verwant: HDR-034 (Een beslispunt begint met uitleg, een directe vraag met het antwoord)
Verwant: HDR-037 (Het incidentregister telt elke gevonden fout, en een incident na de maatregel
vraagt een oordeel)

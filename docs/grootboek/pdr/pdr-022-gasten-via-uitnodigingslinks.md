# PDR-022: Gasten gebruiken de app zonder account, via uitnodigingslinks

- **Status:** implemented
- **Date:** 2026-12-18
- **Implementation:** 100
- **Type:** Product Decision Record (WHY this way)

## Besluit

De app is niet langer alleen van Jarón. Gasten gebruiken hem zonder account, via een
uitnodigingslink.

- **Twee soorten links.** Eén openbare link voor Jaróns portfoliosite (`/i/portfolio`), en
  persoonlijke links die Jarón aan één persoon geeft.
- **Elke link heeft een daglimiet.** De openbare link heeft daarnaast een limiet per bezoeker,
  zodat één bezoeker niet de hele daglimiet opmaakt.
- **Elke link is uit te zetten.** Wordt de openbare link misbruikt, dan zet Jarón hem uit en
  blijven alleen de persoonlijke links over.
- **Het gebruik wordt per link geteld**, zodat Jarón ziet welke link hoe vaak wordt gebruikt.
- **Er komt niet bij:** accounts, eigen instellingen per gebruiker en het bewaren van gesprekken.

## Waarom

- **De spanning.** Jarón solliciteert en wil dat bezoekers van zijn portfolio en mogelijke
  opdrachtgevers de app zelf kunnen proberen, zonder een account aan te maken. Tegelijk kost elke
  beurt geld bij een leverancier, en de serverroutes zijn onbeschermd: iedereen die de URL kent,
  kan ze aanroepen, ook zonder de app (ADR-002, De serverroutes hebben geen authenticatie van de
  aanroeper, voorlopig geaccepteerd; JNL-004, K14).
- **Een openbare link, omdat een recruiter geen link aanvraagt.** Alleen persoonlijke links geven
  minder risico, maar wie de app via het portfolio vindt, moet dan eerst contact opnemen. Precies
  die groep valt dan af. Afgevallen.
- **Het risico heeft een bovengrens die Jarón kiest.** Een openbare link blijft niet geheim, dus
  alleen limieten beschermen hem: misbruik kost per dag hooguit wat de daglimieten toestaan.
- **Nu, en niet later.** Afgevallen: de app voorlopig alleen voor Jarón houden en de routes met één
  geheim beschermen. De wens speelt nu, tijdens het solliciteren.
- **Geen accounts, nog niet.** Gebruikers met eigen instellingen (bijvoorbeeld de laatst gebruikte
  taal) kan Jarón zich later voorstellen; dat is dan een eigen besluit.

Besloten door Jarón op 18-12-2026, in de sessie over de bescherming van de serverroutes. De
afweging tussen de drie opties (openbare en persoonlijke links, alleen persoonlijke links, nog
niet) is daar voorgelegd.

## Gevolgen

- **PDR-001 (Een app voor dagelijks gebruik, en een experiment in werkwijze) is gedeeltelijk
  vervangen.** "Eén gebruiker" en "openstellen voor anderen is niet gepland" gelden niet meer. De
  app voor dagelijks gebruik en het experiment in werkwijze blijven.
- **PDR-002 (Geen persistentie) is gedeeltelijk vervangen.** Gesprekken worden nog steeds niet
  bewaard; de links en de tellingen van het gebruik wel.
- **ADR-002 is vervangen** door ADR-033 (Elke betaalde route controleert en telt de link vóór de
  leverancier), op 21-12-2026: hoe een link wordt gecontroleerd en waar de tellingen staan. De
  afwegingen en de latency-spike staan in JNL-004, K14.
- **De prijs.** Misbruik van de openbare link kost tot aan de daglimieten. Hoe hoog die mogen zijn,
  hangt af van de bestedingslimieten per leverancier, en daar heeft Jarón nog geen overzicht van
  (JNL-004, K14).
- **De lat hoger.** De README zegt dat openstellen het moment is om te beslissen of deze codebase de
  basis blijft of wordt gerefactord, en om de lat hoger te leggen (gescheiden omgevingen, CI). Dat is
  een eigen punt en is nog niet besproken.
- **Op 21-12-2026 besloten, in ADR-033:** wat als gebruik telt, hoe Jarón zelf toegang houdt, en
  dat ontgrendelen via Safari gaat. **Op 23-12-2026 besloten:** wat een gast ziet zonder geldige
  link of boven de limiet, in PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K
  beurten), en de voorlopige hoogte van de limieten, in het bouwplan
  `docs/grootboek/specs/uitnodigingslinks-en-limieten.md`.
- **Landing.** Geland op de branch `guest-access`, samen met ADR-033 (Elke betaalde route
  controleert en telt de link vóór de leverancier) en PDR-023 (Wat een gast ziet zonder toegang,
  boven de limiet of na K beurten), en door Jarón getest op 24 en 28-12-2026. De software-balans en
  "Who it is for" in de README zijn bijgewerkt in DFT-013 (Reconciliatie na de landing van ADR-033
  en PDR-023).

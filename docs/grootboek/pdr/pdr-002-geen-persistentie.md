# PDR-002: Geen persistentie

- **Status:** implemented
- **Date:** 2026-09-23
- **Implementation:** 100
- **Type:** Product Decision Record (WHY this way)

> Gedeeltelijk vervangen door PDR-022 (Gasten gebruiken de app zonder account, via
> uitnodigingslinks) op 2026-12-18: gesprekken worden nog steeds niet bewaard, uitnodigingslinks
> en de tellingen van hun gebruik wel.

## Besluit

De app bewaart niets. De sessiestate leeft in het geheugen van de browser; de gespreksgeschiedenis
staat bij Google en wordt aan elkaar gekoppeld met `previous_interaction_id`. Sluit je de tab,
dan is de sessie weg.

## Waarom

Dit stond zo in de brief. Jarón ziet geen waarde in het bewaren van eerdere gesprekken: het
oefenen gebeurt in de sessie zelf, en een opgeslagen gesprek zou daar niets aan toevoegen.

## Gevolgen

- **De prijs:** het sluiten van de tab beëindigt de sessie.
- Het sluit aan bij PDR-001 (een app voor dagelijks gebruik en een experiment in werkwijze):
  één gebruiker, geen accounts, niets dat bewaard hoeft te worden.

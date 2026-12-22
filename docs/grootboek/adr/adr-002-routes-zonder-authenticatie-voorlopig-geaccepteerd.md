# ADR-002: De serverroutes hebben geen authenticatie van de aanroeper, voorlopig geaccepteerd

- **Status:** superseded
- **Date:** 2026-10-20
- **Type:** Architecture Decision Record (WHAT do we build)

> Vervangen door ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier) op
> 2026-12-21. De toestand die dit record beschrijft, geldt tot ADR-033 geland is.

## Besluit

Geen van de serverroutes (`/api/chat`, `/api/evaluation`, `/api/tts`, de twee tokenroutes)
controleert wie ze aanroept, en geen enkele heeft een rate limit. Dit is een geaccepteerde,
voorlopige toestand, geen definitieve: de mens wil dat het snel wordt opgelost (bijgehouden als
het openstaande vervolg, JNL-004 kwestie K14, eerder JNL-001 kwestie K7; geparkeerd op
2026-11-09, heroverwegen rond 2026-12-09). Vercel Authentication staat aan op het project
met Standard Protection, die previews en gegenereerde deployment-URL's afschermt maar het
productiedomein openbaar laat: de productieroutes blijven dus bereikbaar voor iedereen die de
URL kent.

## Waarom

De app is een persoonlijk project op een URL die niet gedeeld wordt; het risico is bewust
geaccepteerd en niet als gat ontdekt. Het was geen afgewogen keuze toen de routes werden
gebouwd: het kwam boven tijdens de onboarding van het grootboek (JNL-001) en is toen
geaccepteerd als de bestaande situatie, met de bedoeling het te dichten.

## Gevolgen

- Elke aanroep zonder authenticatie kan een betaalde key van een leverancier aanspreken
  (Gemini, Azure, Google, ElevenLabs, Deepgram). Het enige vangnet buiten de code zijn de
  bestedingslimieten per leverancier, waarvan de mens nu geen duidelijk overzicht heeft (ook
  bijgehouden onder JNL-001 K3 en JNL-004 K14).
- Dit record is voorlopig van opzet: als JNL-004 K14 een beveiligingsmechanisme oplevert, vervangt een
  nieuwe ADR deze, in plaats van dat deze ter plekke wordt aangepast.
- Vastgelegd in `docs/grootboek/software-architectuur.md` § 6 (Security principles) en § 9.
- Bron: JNL-001, kwesties K3 en K7; het vervolg staat sinds 2026-11-09 in JNL-004, kwestie K14.

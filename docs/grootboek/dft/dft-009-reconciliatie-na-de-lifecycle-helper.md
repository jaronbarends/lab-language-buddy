# DFT-009: Reconciliatie na de gedeelde STT-lifecycle-helper — geen drift

- **Status:** resolved
- **Date:** 2026-12-11
- **Trigger:** de reconciliatie per pull request (HDR-026, Een pull request die code in een
  werkgebied raakt, sluit met een reconciliatie) voor de branch `stt-lifecycle`. Vier commits
  raken `src/lib`, het werkgebied van de software-balans en van `src/lib/CLAUDE.md`: de helper met
  Deepgram (`0486fa6`), ElevenLabs (`2da6107`), native (`63abc7c`) en de comment in `types.ts` met
  ADR-012 (ElevenLabs Scribe-provider), versie 1.1 (`5a9e058`).

Kosten: niet gemeten. Jarón wilde zonder meting doorwerken.

## SOLL vs IST

**SOLL:** `docs/grootboek/software-architectuur.md` en `src/lib/CLAUDE.md` zoals ze op `5a9e058`
staan, beide helemaal gelezen.
**IST:** de code op `5a9e058`. Sinds de vorige reconciliatie van de balans (DFT-008, Reconciliatie
na Enter en Escape in het bewerkvak, op `b66a147`) en van `src/lib/CLAUDE.md` (DFT-007,
Reconciliatie na de zelfcorrectieregel van de corrector, op `f0369c9`) veranderden in beide
werkgebieden vijf bestanden, allemaal onder `src/lib/stt/`:

- `lifecycle.ts`, nieuw: `createLifecycle(callbacks, teardown)` doet de bookkeeping van
  `hasEnded`, `stop` en `fail`.
- `deepgram.ts`, `elevenlabs.ts`, `native.ts`: hun eigen `stop()` heet nu `teardown()` en hun
  eigen `fail()` en `hasEnded` zijn vervangen door de helper. Geen route, geen key, geen env var,
  geen wijziging aan wat een provider naar buiten doet.
- `types.ts`: één alinea in de doc comment van `SttCallbacks` die naar de helper verwijst. Het
  type zelf is ongewijzigd.

**Bevinding: geen verschil.**

### Wat klopt, met bewijs

- **§ 3, de rij STT-registry en -providers:** "Kiezen één engine via `NEXT_PUBLIC_STT_PROVIDER`
  (standaard native) ... Eén contract voor de startfunctie." Klopt nog: `index.ts` is niet geraakt,
  en elke engine geeft nog dezelfde `StartFunction` terug.
- **§ 7, de rij STT-startfunctie en callbacks:** gedefinieerd in `src/lib/stt/types.ts`, gebruikt
  door de drie engines en de hook. Klopt nog. `lifecycle.ts` gebruikt `SttCallbacks` ook, maar is
  gedeelde code van die drie engines en geen nieuwe afnemer van buiten.
- **§ 4, de vroege pauze:** "mitigatie in ADR-010 (Native engine op iPhone: herstart en twee
  mitigaties)". De code doet dat nog (`use-audio-playback.ts`, buiten deze wijziging). Dat de
  mitigatie op 11-12-2026 voor Deepgram en native niet meer genoeg leek, staat in JNL-004
  (Openstaande kwesties), K9. De balans noemt het een mitigatie en geen oplossing, dus de zin is
  nog juist.
- **§ 1, § 2, § 5, § 6, § 8 en § 9:** geen route, geen state, geen omgeving, geen key en geen
  schema geraakt.
- **`src/lib/CLAUDE.md`:** "Een provider is één module" klopt nog: elke engine is één module, die
  naast `messages.ts` en `languages.ts` nu ook `lifecycle.ts` importeert. De regels over de
  registry, TTS, STT, keys en nieuwe providers zijn niet geraakt.

## Patroon

Geen drift, voor de vijfde keer op rij: DFT-005 (Reconciliatie na ADR-031 — geen drift) tot en
met deze. Ook hier verandert de wijziging het binnenwerk van een component, niet een
verantwoordelijkheid of een contract dat de balans beschrijft; het besluit staat in ADR-012. Het
tijdelijke kostenblok in `docs/grootboek/CLAUDE.md` loopt tot en met DFT-010; daarna volgt de
heroverweging uit HDR-026.

## Besluiten

1. **Geen documentwijziging uit drift.** De balans en `src/lib/CLAUDE.md` kloppen met `5a9e058`.
2. **Geen regel in `src/lib/CLAUDE.md` dat een nieuwe STT-provider de helper gebruikt.**
   Overwogen, omdat wie een vierde provider toevoegt de helper moet kennen. Afgewezen: het staat
   waar zo iemand begint, in de doc comment van `SttCallbacks` in `types.ts` ("which every
   provider uses") en in `lifecycle.ts` zelf, en het besluit staat in ADR-012.
3. **Deze DFT is `resolved`**, met beide documenten onder `documenten` en `getoetst-tegen:
   5a9e058`. De commit die deze DFT boekt, raakt alleen `docs/`, buiten elk werkgebied, dus het
   signaal is daarna stil.

Verwant: ADR-012 (ElevenLabs Scribe-provider)
Verwant: DFT-008 (Reconciliatie na Enter en Escape in het bewerkvak — geen drift)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)

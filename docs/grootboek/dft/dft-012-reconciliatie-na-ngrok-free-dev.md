# DFT-012: Reconciliatie na het toestaan van ngrok-free.dev — de balans noemde de oude waarde letterlijk

- **Status:** resolved
- **Date:** 2026-12-18
- **Trigger:** reconciliatie per pull request (HDR-026, Een pull request die code in een werkgebied
  raakt, sluit met een reconciliatie) voor de branch `allow-ngrok-free-dev`. Twee commits raken
  `next.config.ts`, dat in het werkgebied van de balans staat: `f8e8a2f` zet `*.ngrok-free.dev`
  naast `*.ngrok-free.app` in `allowedDevOrigins`, en `de94f88` zet het commentaar daarbij recht.

## SOLL vs IST

**SOLL:** `docs/grootboek/software-architectuur.md` zoals het op `main` stond (`0e1c25b`).
**IST:** de code op `de94f88`. Sinds DFT-011 veranderde in het werkgebied van de balans alleen
`next.config.ts`:

- `allowedDevOrigins` is `["*.ngrok-free.app", "*.ngrok-free.dev"]`.
- Het commentaar zegt waarom: elk gratis ngrok-account krijgt één vast dev-domein, op
  `ngrok-free.app` of op `ngrok-free.dev`, afhankelijk van het account (ngrok-docs, Domains). Jaróns
  domein staat op `ngrok-free.dev`, dus via ngrok blokkeerde `next dev` tot nu toe de dev-requests
  van zijn iPhone.

**Bevinding: één drift, laag.** § 5 (Omgevingen), de rij "Draait als", zei: "de dev-server staat
`*.ngrok-free.app` toe". Dat klopte niet meer. De zin noemt nu beide domeinen. Jarón keurde die
wijziging op 18-12-2026 goed, volgens de communicatieplicht voor leidende documenten.

De rest van de balans gaat er niet over. Gezocht op `next.config`, `allowedDevOrigins`, `ngrok` en
`tunnel`: alleen het werkgebied in de front matter (regel 14) en de rij in § 5. De README zei
hetzelfde als de balans en is in dezelfde pull request bijgewerkt; die valt buiten de reconciliatie.

## Patroon

De balans noemt een configuratiewaarde letterlijk, dus elke wijziging van die waarde is drift. In
het DFT-register staat geen eerdere drift door een letterlijk overgenomen configuratiewaarde
(doorzocht op "ngrok" en "letterlijk": geen treffers). Eén geval, geen patroon. Een waarde
weglaten uit de balans zou deze drift voorkomen, maar de rij zegt juist iets wat een lezer wil
weten: dat iPhone-tests via ngrok werken. Daarom blijft hij staan.

## Besluiten

1. **Deze DFT is `resolved`**, met de balans onder `documenten` en `getoetst-tegen: de94f88`. Het
   driftsignaal hoort daarna stil te zijn.
2. **§ 5 van de balans is in dezelfde pull request bijgewerkt**, met akkoord van Jarón.
3. **Geen kostenregel.** Het tijdelijke kostenblok in `docs/grootboek/CLAUDE.md` liep tot en met
   DFT-010.

Verwant: DFT-011 (Reconciliatie na de reviewfix op PR #71 — de reconciliatie kwam te vroeg)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)
Verwant: HDR-019 (Elke stage verifiëren op de iPhone)

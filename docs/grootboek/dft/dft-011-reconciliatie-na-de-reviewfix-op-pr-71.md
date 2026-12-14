# DFT-011: Reconciliatie na de reviewfix op PR #71 — de reconciliatie kwam te vroeg

- **Status:** resolved
- **Date:** 2026-12-14
- **Trigger:** `npm run docs:check` op `main`, direct na de merge van PR #71 (`75a3609`), gaf drie
  driftwaarschuwingen. DFT-010 (Reconciliatie na ADR-032 — het besluit was nog niet geland) had de
  code op `a8bf29a` getoetst. Daarna kwam in dezelfde pull request nog een reviewfix, `4d137e3`,
  die `src/components/conversation/idle-controls.tsx` raakt. Die commit is niet gereconcilieerd,
  terwijl HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)
  dat ook bij alleen commentaar vraagt.

## SOLL vs IST

**SOLL:** `docs/grootboek/software-architectuur.md`, `docs/huisstijl.md` en
`src/components/CLAUDE.md` zoals ze op `4d137e3` staan.
**IST:** de code op `4d137e3`. Sinds DFT-010 veranderde in die werkgebieden één bestand, en
alleen in commentaar:

- `idle-controls.tsx`, het commentaar in `handleReply`: de pauze van het clipje bij afkappen staat
  er nu als iets wat uit de code is gelezen en niet op de telefoon is waargenomen, en de
  vergelijking op iOS 27.2.1 is beperkt tot rondes 5 en 6, met ronde 4 apart en zonder iOS-versie.
  Dit volgde op twee opmerkingen van CodeRabbit.

**Bevinding: geen drift.** Geen van de drie documenten zegt iets over de pauze bij afkappen of over
de testrondes. Gezocht op `cleanup`, `pauzeert`, `ronde`, `27.2`, `IdleControls` en `ontgrendel`:

- **Balans, § 3 (de rij Leaf controls) en § 4:** `IdleControls` dispatcht nog `LISTENING_STARTED`,
  en de zin over ADR-032 (Reply start het clipje alleen bij afkappen, omdat rond het openen van de
  microfoon geen audio vanzelf mag eindigen) blijft waar.
- **`docs/huisstijl.md`:** de treffers op "ronde" gaan over de ontwerprondes en de vormtaal, niet
  over de testrondes. Het document gaat niet over geluid.
- **`src/components/CLAUDE.md`:** de leaf controls en de bewuste keuze "Reply die alleen bij
  afkappen audio ontgrendelt" blijven waar.

## Patroon

De reconciliatie van PR #71 was goed, maar kwam te vroeg. De reviewfix kwam na de DFT, en de
lead thread draaide `docs:check` vóór de commit. Het driftsignaal telt commits, dus een wijziging
die nog in de werkmap staat, ziet het niet: de check gaf 0 waarschuwingen en de pull request werd
gemerged. De hook `guard-reconciliatie-pr` kijkt alleen bij `gh pr create` en ziet een latere
commit op dezelfde branch dus ook niet.

In het DFT-register staat geen eerdere reconciliatie die binnen haar eigen pull request door een
latere commit werd ingehaald (de aanleidingen doorzocht op "review", "na de reconciliatie" en
"ingehaald": geen treffers). Eén geval. Het staat als incident in het incidentregister, zodat een
herhaling wordt geteld.

## Besluiten

1. **Deze DFT is `resolved`**, met de drie documenten onder `documenten` en `getoetst-tegen:
   4d137e3`. Hij raakt alleen `docs/`. Het driftsignaal hoort daarna stil te zijn.
2. **Een nieuw patroon in het incidentregister**: na de reconciliatie komt er in dezelfde pull
   request nog een commit in een werkgebied, en de reconciliatie wordt niet herhaald.
3. **Geen kostenregel.** Het tijdelijke kostenblok in `docs/grootboek/CLAUDE.md` liep tot en met
   DFT-010. De heroverweging uit HDR-026 is nog steeds een eigen beslispunt voor Jarón.
4. **Rechtstreeks op `main` geboekt**, met akkoord van Jarón op 14-12-2026: alleen een record en
   registerregels, geen code.

Verwant: DFT-010 (Reconciliatie na ADR-032 — het besluit was nog niet geland)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)
Verwant: HDR-030 (Een hook houdt een pull request zonder reconciliatie tegen)

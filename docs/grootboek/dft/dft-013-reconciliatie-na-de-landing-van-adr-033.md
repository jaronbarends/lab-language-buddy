# DFT-013: Reconciliatie na de landing van ADR-033 en PDR-023 — de balans beschreef een app voor één persoon

- **Status:** resolved
- **Date:** 2026-12-28
- **Trigger:** de reconciliatie per pull request (HDR-026, Een pull request die code in een
  werkgebied raakt, sluit met een reconciliatie) voor de branch `guest-access`. Drie commits landen
  ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier) en PDR-023 (Wat een
  gast ziet zonder toegang, boven de limiet of na K beurten): `70ff636` (de check, Convex, `/i/`,
  het gesprekstoken, het scherm zonder cookie), `bae15cf` (het Convex-blok in `AGENTS.md`) en
  `eefb2fc` (de melding voor een link die niet werkt en de herschreven teksten, na Jaróns test).
  Ze raken `src/lib`, `src/hooks`, `src/app`, `src/components` en `.env.example`, en zetten een
  nieuwe map `convex/` neer.

Kosten: niet gemeten. Het tijdelijke kostenblok in `docs/grootboek/CLAUDE.md` liep tot en met
DFT-010.

## SOLL vs IST

**SOLL:** de vier documenten die het driftsignaal noemde, `docs/grootboek/software-architectuur.md`,
`docs/huisstijl.md`, `src/components/CLAUDE.md` en `src/lib/CLAUDE.md`, plus
`docs/code-architectuur.md`, waar de builders en reviewers een botsing meldden. Alle vijf helemaal
gelezen zoals ze op `eefb2fc` stonden.
**IST:** de code op `eefb2fc`, en voor de routes, de check en Convex de bestanden zelf
(`src/app/api/**/route.ts`, `src/app/i/[code]/route.ts`, `src/app/page.tsx`, `src/lib/access/`,
`convex/schema.ts`, `convex/access.ts`, `convex/validators.ts`, `convex/crons.ts`).

**Bevinding: de balans was op vijf plekken onwaar, en twee andere documenten spraken de code tegen.
De landing zelf was gepland; de omvang niet.**

### Bevinding 1 (midden): de balans beschreef een app voor één persoon zonder toegangscontrole

Onwaar op `eefb2fc`:

- § 1: "één persoon" en "de server bewaart niets"; Convex bewaart de links en de tellingen.
- § 6: "Browser → onze routes: geen gevonden"; elke betaalde route vraagt nu het `link_code`-cookie.
- § 6: "Waar twee platforms over een geheim moeten overeenstemmen: geen gevonden";
  `CONVEX_CHECK_SECRET` staat in Vercel en in Convex.
- § 9: "Aanroepers van onze eigen routes: geen principe gevonden".
- § 5: "het productiedomein is publiek (ADR-002 behandelt wat dat openlaat)"; ADR-002 is vervangen.

Daarnaast ontbraken de toegangscheck, Convex, `/i/[code]`, `NoAccessScreen` en het
weigeringscontract in § 2, § 3, § 4, § 7 en § 8. Een agent die de balans las, zou een nieuwe
betaalde route zonder check bouwen.

ADR-033 noemde in zijn landingslijst § 1, § 5, § 6 en § 9. De reconciliatie vond er vijf secties
bij.

### Bevinding 2 (laag): `convex/` stond in geen enkel werkgebied

De nieuwe backend staat buiten `src/`. Geen leidend document declareerde haar, dus een latere
wijziging aan de check of de tabellen had het driftsignaal nooit laten aanslaan.

### Bevinding 3 (midden): `docs/code-architectuur.md` sprak de code op twee plekken tegen

- § 2.4, "Huidige stand": "elke route handler in `src/app/api/` is korter dan 35 regels". De
  handler van `/api/chat` is 37 regels. Hij delegeert alles (body lezen, de check, Gemini, het
  token) en vertakt niet verder dan twee early returns en een `catch`.
- § 2.5, regel van drie: de enige uitzondering was uiterlijk, "niet voor gedeelde logica".
  `checkConversationAccess` is logica, gedeeld door twee aanroepers (chat en evaluatie).
- § 2.2 noemde `session-reducer.ts` 577 regels; het zijn er 588.

Het document heeft geen werkgebied, dus het driftsignaal kan dit niet zien; de builder en de
reviewer meldden het.

### Bevinding 4 (laag): de huisstijl miste `BrandHeader` en de titel van een melding

§ 6 kende `BrandHeader` niet, en de rij `Logo` zei "Kop van het setup-scherm". De optionele titel
van `ErrorFeedback` en `InfoFeedback` stond er niet. Twee gaten waren er al eerder: § 3 noemde
`--font-weight-bold` niet, dat de titel gebruikt, en § 4 noemde de 32 onder de kop niet.

### Bevinding 5 (laag): de twee `CLAUDE.md`'s onder `src/` zwegen over de check

Niets was onwaar, maar wie in `src/lib` werkt, las nergens dat elke betaalde route de check doet,
en wie in `src/components` werkt, niet dat `NoAccessScreen` buiten `LanguageBuddy` staat of dat het
foutpaneel bij een weigering bewust geen Try again heeft.

### Wat klopt, met bewijs

- **Balans, § 4, het sequentiediagram:** de volgorde van de calls is ongewijzigd; alleen de check
  ervoor en de inhoud van `interactionId` kwamen erbij, in de tekst eronder.
- **Huisstijl, § 1, § 2, § 5, § 7 en § 9:** geen nieuwe kleur, animatie of icoon. De nieuwe meldingen
  gebruiken de bestaande fout- en infovariant.
- **`docs/code-architectuur.md`, § 2.6:** `src/lib/access/` heeft geen `index.ts`; er zijn nog steeds
  geen barrel files in `src/`.
- **`src/lib/CLAUDE.md`, de reducer:** de reden van een weigering is data in de fouttoestand, geen
  nieuwe vlag; de regel "breid de union uit" blijft waar.

### Terzijde

- **Het verlopen kostenblok.** `docs/grootboek/CLAUDE.md` zegt nog "Tijdelijk, tot en met
  DFT-010", hoewel het blok na DFT-010 weg moest. De lead liet Jarón daardoor `/usage` noteren
  (incidentregister, `document-not-fully-read`).
- **Titels uit een bestandsnaam.** De lead gaf PDR-023 in de balans eerst een titel die uit de
  bestandsnaam kwam; vóór de commit hersteld (incidentregister, `id-with-title`).

## Patroon

DFT-010 (Reconciliatie na ADR-032 — het besluit was nog niet geland) vond hetzelfde in het klein: een
nieuw besluit was nog niet geland op de plekken waar verwante besluiten al stonden. Hier gebeurde
het in het groot, en zichtbaar vooraf: ADR-033 had een landingslijst. Die lijst was een goed begin
maar dekte vier van de negen geraakte secties van de balans. Een landingslijst in een record is dus
een aanwijzing voor de reconciliatie, geen vervanging ervan.

Nieuw is bevinding 3: drift in een leidend document zonder werkgebied. `docs/code-architectuur.md`
noemt gemeten feiten ("korter dan 35 regels", "577 regels"), en die verouderen zonder dat het
driftsignaal het ziet. Eén geval; of het document een werkgebied krijgt of geen gemeten feiten meer
noemt, is een eigen beslispunt.

## Besluiten

1. **Balans, § 1 tot en met § 9, en `convex` in het werkgebied:** bijgewerkt. Door Jarón
   goedgekeurd op 28-12-2026. § 5 beschrijft de productie zoals die is na de inrichting die Jarón
   vóór de merge doet (een Convex-productiedeployment, `npx convex deploy` in het Build Command van
   Vercel).
2. **`docs/huisstijl.md`:** § 3 (`--font-weight-bold`), § 4 (32 onder de kop), § 6 (`BrandHeader`, de
   titel van een melding, de rij `Logo`) en § 8. Door Jarón goedgekeurd op 28-12-2026.
3. **`docs/code-architectuur.md`:** § 2.4 noemt nu "hooguit 37 regels", met waarom de chathandler dun
   is; de handler wordt niet ingekort voor het getal. § 2.5 krijgt een tweede uitzondering, een
   beveiligingscheck, met `checkConversationAccess` als praktijkvoorbeeld. § 2.2 noemt 588 regels.
   Door Jarón goedgekeurd op 28-12-2026.
4. **`src/components/CLAUDE.md` en `src/lib/CLAUDE.md`:** `NoAccessScreen` buiten `LanguageBuddy`,
   "geen Try again bij een weigering" bij de bewuste keuzes, en in `src/lib` de toegangscheck en de
   teksten voor een gast. Door Jarón goedgekeurd op 28-12-2026.
5. **README, "Who it is for" en de rij Persistence:** bijgewerkt; de vraag over het hoger leggen van de
   lat blijft open. Door Jarón goedgekeurd op 28-12-2026.
6. **ADR-033, PDR-022 en PDR-023 staan op `implemented`**, in de records en de registers. ADR-033 legt
   ook de lengte van het Gemini-antwoord vast (`max_output_tokens` 1024). De voorwaarde: de
   productie-inrichting gebeurt vóór de merge.
7. **Deze DFT is `resolved`**, met de vier documenten van het driftsignaal onder `documenten` en
   `getoetst-tegen: eefb2fc`. `docs/code-architectuur.md` staat er niet onder, omdat het driftsignaal
   alleen documenten met een werkgebied volgt. De commit die deze DFT boekt, raakt behalve `docs/`
   en de README alleen de twee `CLAUDE.md`'s onder `src/`, en dat is documentatie, geen code.
8. **Niet in deze pull request:** het verlopen kostenblok weghalen (met Jaróns akkoord), en of
   `docs/code-architectuur.md` een werkgebied krijgt. Beide liggen bij Jarón. **Opgevolgd op
   29-12-2026 (Jarón):** het kostenblok is weg, na de heroverweging van HDR-026. En
   `docs/code-architectuur.md` krijgt geen werkgebied, maar noemt geen gemeten feiten meer (§ 2.2,
   § 2.4, § 2.6), met de reden in § 3.

Verwant: ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier)
Verwant: PDR-022 (Gasten gebruiken de app zonder account, via uitnodigingslinks)
Verwant: PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K beurten)
Verwant: DFT-010 (Reconciliatie na ADR-032 — het besluit was nog niet geland)
Verwant: HDR-026 (Een pull request die code in een werkgebied raakt, sluit met een reconciliatie)

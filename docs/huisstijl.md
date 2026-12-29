---
titel: Huisstijl
perspectief: visueel en tekstueel (karakter, kleur, typografie, vorm, beweging, geluid, componenten, schrijfstijl)
type: leidend-document
versie: "1.0"
status: v1
datum: 2026-11-17
bron: HDR-039
werkgebied:
  - src/app/tokens
  - src/app/elements.css
  - src/components
notitie: Afgeleid uit de code op branch huisstijl (2026-11-17) en uit de ontwerprondes van het oude Claude Design-project, dat naast de repo staat in `resources/oude-claude-designs/`. Waar code en ontwerp verschillen, volgt dit document de code (besluit van Jarón, 2026-11-17). Jarón las het document en accepteerde het op 2026-12-11. Op 2026-12-28 bijgewerkt voor PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K beurten): de titel van een melding, `BrandHeader` en de ruimte onder de kop. Op 2026-12-29 bijgewerkt voor PDR-024 (Een geluid als de microfoon klaar is): geluid in § 5. De korte regels voor builders staan in `.claude/rules/huisstijl.md`.
---

# Huisstijl — Language Buddy

**Wat dit is.** Hoe de app eruitziet en hoe ze praat, als regels die je bij een nieuwe feature
kunt toepassen. Het document beschrijft wat er nu is; het bedenkt geen nieuwe stijl.

**De code wint.** Waarden staan in `src/app/tokens/` en de componenten, niet hier: dit document
noemt tokens bij naam en zegt waarvoor ze zijn. Wijkt dit document af van de code, dan is de code
de waarheid, tenzij het verschil onder § 9 (Afwijkingen) staat. Vind je een verschil dat daar niet
staat, meld het dan; pas niets stilletjes aan, niet in de code en niet hier.

**Het waarom staat in de records.** Veel keuzes hieronder zijn besloten in een ADR of PDR. Dit
document noemt de regel en verwijst; het herhaalt de redenering niet, zodat het niet veroudert als
een record verandert.

**Leeswijzer.**

- Een nieuw scherm of component: § 1, § 2 en § 6.
- Alleen tekst in de UI: § 8.
- Twijfel of iets mag: § 9 en de records waar de sectie naar wijst.

## 1. Karakter

Language Buddy is een oefenmaatje: warm en speels, maar rustig genoeg dat het gesprek centraal
staat. Dat karakter is gevonden in de ontwerprondes. Na koelere en zakelijkere richtingen werd het
felroze met hemelsblauw; een minder ronde variant met Sora als displayletter is geprobeerd en
weer verlaten voor Baloo 2 en pilvormen.

Vier kenmerken dragen het:

1. **Eén felle kleur, de rest gedempt.** Roze is er voor wat je kunt doen en wat je gekozen hebt;
   de rest is grijs, wit en licht blauw. Kleur betekent iets (§ 2).
2. **Rond en zacht.** Pilvormige knoppen, afgeronde kaarten en bubbels, een ronde displayletter.
3. **Tastbaar.** Diepte komt van een dikkere onderrand die bij indrukken inklapt, niet van
   schaduw (§ 4).
4. **Het gesprek staat voorop.** De bediening is stil; wat beweegt, zegt iets over de toestand
   (§ 5).

## 2. Kleur

### Drie lagen tokens

| Laag | Voorbeelden | Gebruik |
|---|---|---|
| Primitief | `--color-pink-500`, `--color-blue-100`, `--color-gray-900` | Alleen in `colors.css` zelf, behalve met een reden in een comment |
| Semantisch | `--color-text-primary`, `--color-bg-secondary-subtle`, `--color-border-neutral` | De gewone keuze in een component |
| Component | `--color-bg-page`, `--color-text-label`, `--color-bg-input`, `--color-border-input` | Voor een rol die meer dan één component deelt |

De schalen lopen van `50` (lichtst) tot `950` (donkerst). Let op: het oude ontwerp nummert
andersom, daar is `pink-50` het donkerst.

Twee componenten gebruiken een primitieve kleur, allebei met een reden. De evaluatiesectie
gebruikt `--color-blue-50`, bewust: "info" is daar te algemeen (PDR-005, Hoe de correctie
eruitziet). De haarlijn rond een vlag is `--color-gray-900` op 16% dekking: een vlag met wit aan de
rand loopt anders weg in de witte kaart (comment in `ui/flag-icon.module.css`). De dev-tools in
`src/components/dev/` vallen buiten de huisstijl.

### Wat elke kleur betekent

| Kleur | Betekent | Tokens | Waar je hem ziet |
|---|---|---|---|
| Roze (primary) | Actie en keuze | `--color-bg-primary`, `-hover`, `-subtle`; `--color-border-primary`, `-subtle`; `--color-text-primary`, `-subtle` | Primaire knop; rand en tekst van de secundaire knop; de gekozen taalkaart; de stip van de live microfoon |
| Blauw (secondary) | De gebruiker, en de AI/Me-keuze | `--color-bg-secondary`, `-subtle`; `--color-border-secondary` | De gebruikersbubbel; de suggestie in de correctie; de geselecteerde AI/Me-optie |
| Licht blauw (info) | Informatie | `--color-bg-info`, `--color-text-info` | De infomelding; de evaluatiesectie (via de primitieve, zie boven) |
| Grijs (neutral) | Alles zonder eigen betekenis | `--color-text-neutral`, `-subtle`; `--color-bg-neutral`, `-subtle`; `--color-border-neutral`, `-active` | Tekst, bijschriften, randen, de pagina, uitgeschakelde knoppen, de denkpuntjes |
| Rood | Fout | `--color-text-error`, `--color-bg-error` | De foutbox |
| Geel | Het woord dat nu wordt uitgesproken | `--color-bg-highlight` | De markering tijdens het voorlezen. Er is bewust geen fel geel |
| Wit | Vlak en tekst op kleur | `--color-bg-default`, `--color-text-on-primary`, `--color-text-on-secondary` | Kaarten, AI-bubbel, een bubbel die wordt bewerkt, tekst op een knop |

**Een nieuwe betekenis is een nieuwe beslissing.** Past een element niet in deze tabel, verzin dan
geen kleur of token, maar leg het voor.

### Contrast en forced-colors

- Twee tekstparen en het randcontrast van invoervelden halen WCAG niet en zijn bewust geaccepteerd:
  zie PDR-017 (Contrast en forced-colors: bewust geaccepteerd). Een nieuw kleurpaar wordt eerst
  berekend; haalt het de drempel niet, dan beslist Jarón en komt het in dat record.
- Een gekozen toestand die op kleur leunt, krijgt in forced-colors-modus `Highlight` en
  `HighlightText`, met `forced-color-adjust: none` (PDR-017). De taalkaart en de AI/Me-keuze doen
  het voor.
- Een markering als `background-image` verdwijnt in forced-colors-modus (PDR-015, Markering van
  het gesproken woord).

## 3. Typografie

**Twee families.**

| Token | Letter | Voor |
|---|---|---|
| `--font-family-display` | Baloo 2 | Koppen (`--font-family-heading`), knoppen (`--font-family-button`), taalnamen op de kaarten |
| `--font-family-body` | Work Sans | Alle lopende tekst, bubbels, bijschriften, de select, de AI/Me-opties |

Beide worden via `next/font` geladen; de familie-tokens verwijzen naar wat die genereert (zie
`type.css`).

**Grootte.**

- De basis is 18px, `--font-size-body-default` (PDR-016, Typografie en iconen). Bubbels,
  knoppen, meldingen en de select gebruiken die.
- Klein is `--font-size-minor` (14px): de tagline en de bijschriften (`legend`).
- `h1` is `--font-size-22`. De taalkaarten zijn `--font-size-16`.
- Eén knop is groot (`--font-size-20`): "Start chat", via `fontSize="large"`. Elke andere knop heeft
  de basisgrootte.
- Een focusbaar element is nooit kleiner dan 16px, anders zoomt iOS in
  (`.claude/rules/safari-ios.md`).

**Gewicht.**

| Token | Waarde | Voor |
|---|---|---|
| `--font-weight-default` | regular | Lopende tekst |
| `--font-weight-medium` | medium | Tekst in bubbels (PDR-004, Tekst in spraakbubbels) |
| `--font-weight-heading`, `--font-weight-label` | semibold | Koppen, bijschriften, taalkaarten, de select (dicht), de AI/Me-opties |
| `--font-weight-button` | bold | Knoppen |
| `--font-weight-bold` | bold | De titel van een melding |

**Regelhoogte.** `--line-height-body` voor lopende tekst, `--line-height-body-tight` voor bubbels
en knoppen (PDR-004), `--line-height-heading` voor koppen.

**Bijzondere opmaak.**

- Een bijschrift (`legend`) is klein, semibold, in hoofdletters en in `--color-text-label`, zonder
  letterspatiëring. Dat staat in `elements.css`; een component zet alleen de afstand tot zijn
  bediening.
- Cursief is voor tekst in de doeltaal binnen Engelse uitleg (PDR-005) en voor de placeholder
  "Preparing mic…".

## 4. Vorm, ruimte en diepte

**Hoeken.**

| Token | Voor |
|---|---|
| `--radius-button` (pil) | Knoppen, de AI/Me-keuze en haar schuivende pil |
| `--radius-input` (12px) | Taalkaarten, de select, de foutbox en de infomelding |
| `--radius-16` | Bubbels, met één hoek `--radius-4` aan de kant van de spreker: linksboven voor de AI, rechtsonder voor de gebruiker |
| `--radius-4` | Kleine dingen: vlaggen, de suggestie in de correctie |
| `--radius-circle` | Stippen |

**Randen.** Eén dikte: `--border-width-default` (2px), of `--border-default` voor dikte en stijl
samen.

**Diepte: de bevel, geen schaduw** (ADR-022, Design system overgenomen uit de bestaande app).

- Een indrukbaar element heeft een onderrand die `--bevel-large` (knoppen) of `--bevel-small`
  (lichtere bediening zoals de taalkaart) dikker is.
- Bij indrukken klapt de onderrand in en zakt het element precies zoveel: de onderkant blijft
  staan, de bovenkant gaat omlaag. `button.module.css` legt het uit.
- Uitgeschakeld houdt de extra breedte maar maakt de rand transparant: plat, en even hoog, zodat
  er niets verspringt.
- De enige `box-shadow` is de haarlijn rond een vlag; dat is een rand, geen diepte.

**Focus.** `--focus-outline` met `--focus-outline-offset`, in de tekstkleur. De ring gaat om het
hele bedieningselement (de kaart, de bubbel), niet om de tekst of de verborgen radio erin.

**Ruimte.** De schaal is `--size-2` tot `--size-64`. Wat de schermen nu gebruiken:

- 16 als zijmarge van een scherm en als binnenruimte van knoppen en de control bar.
- 12 tussen bubbels en tussen knoppen.
- 24 tussen formuliervelden op het setup-scherm.
- 32 onder de kop van een scherm (`BrandHeader`): op het setup-scherm en op het scherm zonder toegang.
- 8 tussen een bijschrift en zijn bediening (`--label-gap`), en tussen icoon en label in een knop.

**Layout.** Een scherm is hooguit `--layout-max-width` breed en gecentreerd. Boven en onder
houdt het rekening met `--safe-top` en `--safe-bottom`; zie ADR-023 (Safari/iPhone: safe area
en geaccepteerde beperkingen) en `.claude/rules/safari-ios.md`.

## 5. Beweging en geluid

Wat beweegt, zegt iets over de toestand:

- De stip pulseert zolang de microfoon live is (PDR-009, De live-indicator).
- Drie puntjes deinen terwijl de AI nadenkt.
- Een nieuwe bubbel groeit uit zijn hoek en zijn tekst vervaagt erin (`bubble-reveal.module.css`).
- Een knop of kaart zakt in als je drukt; de AI/Me-pil schuift naar de keuze.

**Duur.** `--duration-instant` voor indrukken en hover, `--duration-near-instant` voor de
schuivende pil. De timings van de bubbels zijn eigen aan die feature en staan in
`conversation-thread.module.css`, niet in de tokens.

**Reduced motion.** Elke animatie heeft een variant voor `prefers-reduced-motion: reduce`: geen
ring om de stip, stilstaande puntjes, en een knop of kaart die bij indrukken meteen inzakt, zonder
overgang. Een nieuwe animatie krijgt die variant ook.

**Geluid.** De app maakt één eigen geluid: twee korte, stijgende noten zodra de microfoon
luistert, tegelijk met de stip (PDR-024, Een geluid als de microfoon klaar is). Net als beweging
zegt het iets over de toestand: nu kun je praten. Het is kort en zacht van inzet, en wordt in code
gemaakt (`src/lib/mic-ready-chime.ts`), niet uit een bestand geladen. Een nieuw geluid is een
beslissing voor Jarón, en wordt op een iPhone beluisterd en getest: geluid rond de microfoon is
daar kwetsbaar (ADR-032, Reply ontgrendelt audio alleen bij afkappen). De stem van de AI valt
erbuiten.

## 6. Componenten

Gebruik een bestaand component voordat je een nieuw maakt. Een nieuwe variant is een beslissing
voor Jarón, geen toevoeging van de builder: een agent verzon eens twee knopvarianten die er niet
waren (PDR-008, Knoppen).

| Component | Bestand | Varianten en toestanden | Wanneer | Record |
|---|---|---|---|---|
| `Button` | `ui/button.tsx` | `primary`, `secondary`; elk met eigen uitgeschakelde stijl; optioneel icoon links van het label; `fontSize="large"` alleen voor "Start chat" | Elke actie. Hooguit één primaire knop per groep; de knop vult de breedte van zijn plek | PDR-008 |
| `ErrorFeedback`, `InfoFeedback` | `ui/feedback.tsx` | Fout (waarschuwingsicoon, `role="alert"`), info (infoicoon); beide met een optionele titel, vet, als eerste regel | Een melding die niet bij het gesprek hoort. Ziet er bewust niet uit als een bubbel | PDR-020 (Een infomelding als de gebruiker het gesprek begint), PDR-016, PDR-023 |
| `Bubble` | `conversation/bubble.tsx` | AI (wit, links), gebruiker (licht blauw met blauwe rand, rechts), bewerken (wit); hooguit 85% breed; een bijlage onderaan | Alles wat iemand in het gesprek zegt, ook terwijl het ontstaat | ADR-017 (De bubbel en het bewerkvak), PDR-004 |
| Live transcript, denkpuntjes, markering, evaluatiesectie | `conversation/` | Toestanden binnen een bubbel | Zie hun records | PDR-009, PDR-015, PDR-005 |
| Taalkaart | `setup-screen/language-picker.tsx` | Normaal, hover/focus, gekozen (roze tint en rand); kolommen en richting passen zich aan het aantal talen aan | Eén keuze uit een handvol visuele opties | ADR-005 (De taalkiezer is overgenomen uit de bestaande app) |
| AI/Me-keuze | `setup-screen/starter-toggle.tsx` | Twee opties in een pil; de gekozen optie blauw | Een keuze uit twee | PDR-017 (forced-colors) |
| Niveaukeuze | `setup-screen/level-select.tsx` | Native `select`, pijl via een mask in de tekstkleur | Een keuze uit een lange lijst | PDR-016 |
| `FlagIcon` | `ui/flag-icon.tsx` | 4:3, `--radius-4`, haarlijn | Naast een taalnaam | ADR-016 (Vlaggen: flag-icons) |
| `BrandHeader` | `brand-header.tsx` | Het logo, de naam als `h1` en de tagline; geen buitenmarge, het scherm zet de ruimte eronder | De kop van het setup-scherm en van het scherm zonder toegang | PDR-023 |
| `Logo` | `logo.tsx` | Eén vorm, 48px | In `BrandHeader` | — |

## 7. Iconen en logo

- **Iconen** zijn Font Awesome 6 Free via `react-icons/fa6` (PDR-016). Een component importeert
  ze uit `ui/icons.tsx`, met een naam naar hun betekenis (`MicIcon`, `SendIcon`), nooit
  rechtstreeks uit het pakket. Een nieuw icoon komt eerst in dat bestand.
- **Een icoon staat altijd naast tekst.** Het is decoratief (`aria-hidden`); het label draagt de
  betekenis. Een knop met alleen een icoon bestaat nog niet en is een beslissing.
- Iconen nemen de tekstkleur over (`currentColor`). De standaard is 18px, in een melding 24px.
- **Vlaggen** komen uit `flag-icons`, alleen de geïmporteerde SVG's (ADR-016).
- **Het logo** is een roze spraakbubbel met een afstudeerhoedje, inline als SVG. Zie § 9 voor de
  kleur.

## 8. Schrijfstijl

Dit gaat over de tekst van de app zelf: labels, knoppen, meldingen, statussen. Die tekst is Engels
(HDR-014, Documentatie is Nederlands; code, UI en commits blijven Engels). Wat de AI in het gesprek zegt
valt erbuiten (PDR-007, Persona van de AI), net als de uitleg in de correctie (PDR-005).

**Regels**, met voorbeelden uit de app:

| Regel | Voorbeelden |
|---|---|
| Sentence case: alleen het eerste woord met een hoofdletter | "Start conversation", "Cancel edit", "End session", "Something went wrong" |
| Een knop zegt wat hij doet, met een werkwoord | "Send", "Reply", "Edit", "Try again" |
| Een label maakt verschil zichtbaar vóór het tikken | "Cancel" tegenover "Cancel edit" |
| Iets wat bezig is: werkwoord op -ing met een beletselteken (`…`, één teken) | "Listening…", "Preparing mic…", "Evaluating…" |
| Een status past op één regel | "No corrections. Great!", "Evaluation failed" |
| Kopjes, labels en knoppen zonder punt; volzinnen met punt | "Choose your practice language" tegenover "The microphone stopped." |
| Een foutmelding zegt wat er gebeurde, en waar het kan wat je kunt doen | "Microphone access was denied. Allow it in your browser settings and try again." |
| Gewone woorden, geen foutcodes in de melding | "This browser can't recognize speech in this language." |
| Samentrekkingen | "isn't", "couldn't", "can't" |
| De gebruiker is "you", de AI is "the AI", de gebruiker kiest zichzelf als "Me" | "The AI couldn't come up with a reply." |
| Leg niet uit dat je met een AI praat (PDR-020) | — |
| De app heet "Language buddy" | De titel, het manifest en de kop (`BrandHeader`) |

**Toon.** Vriendelijk en nuchter. Kort waar het kan; een melding helpt verder in plaats van uit te
leggen wat er technisch misging.

## 9. Afwijkingen

Plekken waar de code haar eigen regels breekt. Ze staan hier zodat niemand ze als voorbeeld volgt.
Herstellen gebeurt apart, met een eigen branch en Jaróns akkoord; tot dan blijven ze staan.

| # | Wat | Waar | Welke regel | Status |
|---|---|---|---|---|
| A1 | Het logo heeft een losse kleur (`#d84497`, en `#fff`) in plaats van een token | `src/components/logo.tsx` | § 2: geen losse waarden | open |
| A2 | `--overshoot-out` en `--duration-fast` worden nergens gebruikt (grep buiten `src/app/tokens/`: geen treffers); de bubbel-reveal heeft een eigen overshoot-curve als `cubic-bezier` | `src/app/tokens/animation.css`, `bubble-reveal.module.css` | § 5: beweging via tokens | open: weghalen of gebruiken |

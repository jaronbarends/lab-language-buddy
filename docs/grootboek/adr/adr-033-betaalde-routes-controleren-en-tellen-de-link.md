# ADR-033: Elke betaalde route controleert en telt de link vóór de leverancier

- **Status:** implemented
- **Date:** 2026-12-21
- **Implementation:** 100
- **Type:** Architecture Decision Record (WHAT do we build)

> Vervangt ADR-002 (De serverroutes hebben geen authenticatie van de aanroeper, voorlopig
> geaccepteerd). Tot dit record geland is, geldt nog de toestand die ADR-002 beschrijft.

## Besluit

Gasten komen binnen via een uitnodigingslink (PDR-022, Gasten gebruiken de app zonder account, via
uitnodigingslinks). Elke route die een leverancier aanroept, controleert bij elke call de link en
de limieten en telt de call, voordat er iets naar de leverancier gaat. Daarnaast heeft elke call
een bekende maximale grootte.

**Het principe: drie lagen, en elke laag wordt vóór de leverancier afgedwongen.**

1. **Wie** een route mag aanroepen: wie een geldige link heeft.
2. **Hoe vaak**: hooguit N calls per route, per link, per dag.
3. **Hoe groot** één call mag worden: een maximale gesprekslengte voor Gemini, een maximale
   sessieduur voor STT, en de grenzen aan de invoer die er al zijn.

Een telling begrenst het aantal calls, niet wat één call kost. Zonder de derde laag is de tweede
geen plafond.

**Het mechanisme.**

- **De link zet een cookie.** `/i/<code>` zet een `HttpOnly`-cookie met de code; daarna werkt de
  app zonder de link. Het cookie is lang geldig (richting: een jaar).
- **De check wacht, bij elke call.** De routes voor het STT-token, `/api/chat`, `/api/evaluation` en
  `/api/tts` roepen eerst één Convex-mutation aan. Die controleert in één stap of de link bestaat
  en aanstaat en of de daglimiet van deze route voor deze link niet is bereikt (op de openbare link
  ook die per bezoeker), en telt de call. Weigert hij, dan gaat er niets naar de leverancier.
- **De eenheid: N per route per dag.** Elke link heeft één getal N "beurten per dag". Een normale
  beurt roept elke route één keer aan. De limiet per bezoeker op de openbare link telt op dezelfde
  manier, met een eigen getal.
- **Een bezoeker is een gehasht IP-adres.** Op de openbare link telt de limiet per bezoeker per
  HMAC van het IP-adres (bij IPv6 van het /64-prefix), gemaakt in Vercel met een geheime sleutel.
  Het IP-adres zelf gaat nooit naar Convex. Een cron job in Convex verwijdert elke nacht de
  tellingen per bezoeker van eerdere dagen; de tellingen per link blijven staan. Bij een link
  zonder limiet per bezoeker bewaart Convex de hash
  niet. Hij gaat wel bij elke call mee, omdat de server pas na de check weet wat voor link het
  is; een tweede call naar Convex of een extra kenmerk in het cookie was dat niet waard.
- **Gemini: een maximale gesprekslengte.** De server accepteert een `previousInteractionId` alleen
  als hij dat id zelf heeft uitgegeven, voor dezelfde link. Hij weigert als het gesprek K beurten
  lang is of ouder dan een maximale leeftijd. Het id dat de client krijgt, is daarom een
  ondertekend token: het Gemini-id met de beurt, de begintijd en de link, en een HMAC daarover. De
  client bewaart het en stuurt het ongezien terug. K staat per link in Convex, en de check
  controleert hem vóór het tellen, zodat een geweigerde beurt niet meetelt.
- **STT: ElevenLabs, met een maximale sessieduur.** Productie gebruikt ElevenLabs, en elk token
  krijgt `max_session_duration_seconds`. Deepgram blijft in de code als alternatief; de tokenroute
  van de provider die de app niet gebruikt, staat dicht.
- **Jarón: een eigen persoonlijke link.** Hetzelfde mechanisme als een gast, met ruime N en K, en
  ook geteld. Er is geen tweede weg naar binnen.
- **Ontgrendelen via Safari.** Wie de app op het beginscherm wil, opent de link eerst in Safari en
  voegt de app daarna toe; iOS (17.2 en later) kopieert het cookie dan één keer mee. In de app komt
  geen ontgrendelpagina.
- **Convex: één openbare functie, met een geheim.** De links en de tellingen staan in Convex. Alleen
  de check is openbaar, en die weigert zonder een geheim argument dat alleen onze server kent: een
  env var in Vercel en in Convex, nooit in een `NEXT_PUBLIC_`-variabele. Links aanmaken, uitzetten
  en het gebruik bekijken zijn internal functions en gaan via het Convex-dashboard. Een
  beheerscherm in de app komt er niet.

## Waarom

**De krachten.**

- Een gast moet binnenkomen zonder account en zonder iets aan te vragen: een recruiter vraagt geen
  link aan (PDR-022). Dus geen login, en een openbare link die niet geheim blijft.
- Elke call kost geld bij een leverancier, en de routes zijn met curl aan te roepen, zonder de app.
  CORS helpt niet: de browser handhaaft het, niet de server. Een cookie is een bearer token, en een
  STT-token ook: wie het heeft, kan het buiten de app gebruiken.
- Een check kost tijd, in een beurt die al op leveranciers wacht.
- De web-app op het beginscherm van een iPhone heeft eigen opslag, los van Safari.

Zonder frictie én zonder misbruik kan niet. De vraag is dus niet hoe misbruik onmogelijk wordt,
maar hoeveel het per dag hooguit kost, en dat plafond moet hard zijn. Daaruit volgen de keuzes.

**Waarom de check wacht.** Alleen dan is de limiet hard: na N calls wordt elke volgende geweigerd,
en een link die Jarón uitzet, werkt meteen niet meer. Afgevallen: één keer controleren en daarna
een ondertekend cookie vertrouwen (wie het cookie in curl meestuurt, komt met snelheid ver boven de
limiet, en een uitgezette link werkt door tot het cookie verloopt); de check parallel aan de
leverancier (een call boven de limiet heeft de leverancier dan al bereikt). De prijs is 0,1 tot
0,25 s per beurt. In de spike van 18-12-2026 kostte de check een mediaan van 55 ms op een warme
verbinding en 116 ms op een nieuwe. Convex stuurt geen `Keep-Alive: timeout`, dus tussen twee
beurten is een nieuwe verbinding het normale geval, en per beurt wachten twee calls op het kritieke
pad (chat, daarna TTS). Het was één run: de orde van grootte staat vast, het exacte getal niet.

**Waarom per route.** Afgevallen: één teller voor alle calls (een abstract getal, en een misbruiker
kan de hele limiet op één route opmaken); alleen `/api/chat` tellen (de andere routes zijn dan
onbegrensd, terwijl de openbare link per definitie bekend is); geschatte kosten in euro's (vraagt
de prijzen per leverancier, en dat overzicht ontbreekt). De prijs: een Retry kost een extra
chat-call, dus wie vaak een fout krijgt, haalt iets minder dan N beurten.

**Waarom een grens aan de grootte.** De invoer is begrensd: 5.000 tekens voor chat en evaluatie
(`chat-schema.ts`), 1.500 voor TTS (`tts/types.ts`). De geschiedenis niet: elke chat-call stuurt
`previousInteractionId` mee, en Google zet het gesprek tot dan toe als context vóór de invoer. Wie
calls aan elkaar rijgt met telkens 5.000 tekens, stuurt bij de 51e zo'n 250.000 tekens mee, en een
keten kan over dagen doorgroeien. Met K en een maximale leeftijd is het slechtste geval per dag uit
te rekenen in tokens (N calls maal de grootste call), zonder prijzen. Afgevallen: tokens tellen
(een tweede abstract getal, en de kosten zijn pas na de call bekend, zodat één call de limiet ruim
kan overschrijden); alleen de invoer verkleinen (remt de groei, begrenst niets). Voor het
ondertekende token, en niet een rij per gesprek in Convex die de check zou tellen: er komen geen
gegevens of opruimwerk bij, en alles wat het gesprek betreft blijft in de chatroute.

Voor STT speelt hetzelfde. Een Deepgram-token (`/v1/auth/grant`) is een JWT met `usage::write`
voor `/listen`, `/speak`, `/read` en `/agent`, en een socket die opengaat terwijl het token geldig
is, blijft open; de docs noemen geen manier om het tot live STT te beperken. Een ElevenLabs-token
(`realtime_scribe`) is eenmalig en opent één sessie, en `max_session_duration_seconds` begrenst
die. Alleen bij ElevenLabs begrenst onze eigen code dus wat één token kost, en Jarón vindt de
herkenning ervan vooralsnog beter. Afgevallen: Deepgram voor Jarón en ElevenLabs voor gasten (de
provider wordt dan per gebruiker gekozen terwijl de app draait, wat botst met ADR-009, STT:
providerkeuze en configuratie); Deepgram houden en de rest van het risico accepteren.

**Waarom een gehasht IP-adres.** De kosten begrenst de daglimiet van de link al. De limiet per
bezoeker gaat over beschikbaarheid: of de recruiter die vanmiddag komt, nog iets kan. Alleen een
IP-adres remt iemand die de routes bewust leegtrekt. Afgevallen: een willekeurig bezoekers-id in
het cookie (wie het cookie weggooit of `/i/portfolio` opnieuw opent, is een nieuwe bezoeker, dus
het houdt alleen eerlijke bezoekers tegen); allebei (meer werk, en niet sterker). De prijs: wie
achter hetzelfde adres zit, zoals collega's op één kantoornetwerk, deelt één limiet. En een
IP-adres is een persoonsgegeven. Daarom wordt alleen een HMAC bewaard, en alleen voor de dag van de
telling; ook gehasht blijft het juridisch een persoonsgegeven. Vercel overschrijft
`x-forwarded-for` en laat een adres van de client niet door, dus het adres is niet te vervalsen
(Vercel-docs, Request headers, gelezen op 22-12-2026).

**Waarom één weg naar binnen.** Afgevallen: een geheim voor Jarón in een env var dat de check
overslaat. Dat scheelt hem de vertraging en de afhankelijkheid van Convex, maar het is een tweede
pad door de beveiliging: lekt het, dan is de toegang onbegrensd en ongeteld, en intrekken vraagt
een nieuwe deploy. Met een eigen link kost een gelekt cookie hooguit zijn limiet, en is de link uit
te zetten. En Jarón merkt het in dagelijks gebruik zelf als de check een fout heeft of Convex
eruit ligt.

**Waarom via Safari.** Jarón is nu de enige die de app op het beginscherm gebruikt; een gast als
een recruiter gebruikt hem in de browser. Eén keer per geldigheidsduur opnieuw toevoegen weegt niet
op tegen een extra scherm, invoerveld en route. Een lange geldigheid kan, want door de server
gezette first-party cookies vallen niet onder de 7-dagenlimiet van ITP. Afgevallen: een
ontgrendelpagina in de app, waarin je de link plakt (werkt ook voor een al geïnstalleerde app en na
een verlopen cookie); die kan er later bij als gasten met een app op het beginscherm echt
voorkomen.

**Waarom Convex, met een geheim argument.** Convex, omdat gebruikers met eigen instellingen later
denkbaar zijn (PDR-022); Upstash Redis was het kleinere alternatief voor alleen codes en tellers.
Convex maakt functies standaard openbaar aanroepbaar. De docs van Convex noemen een onraadbaar
argument dat nooit bij een client komt zelf als toegangscontrole (`best-practices.mdx`), en
internal functions zijn alleen aan te roepen door andere Convex-functies, het dashboard en de CLI
(`internal-functions.mdx`). Het is de kleinste oplossing, en dezelfde route als in de spike, dus de
gemeten vertraging geldt. Afgevallen: een openbare HTTP-action met het geheim in een header die een
internal check aanroept (nettere scheiding, maar een extra stap die de spike niet heeft gemeten);
Convex-auth met een JWT van onze server (veel opzet voor één server die met zijn eigen database
praat); een beheerscherm in de app (overkill, en PDR-022 vraagt er niet om).

Besloten door Jarón op 21-12-2026, onderdeel voor onderdeel, in de lead-sessie over de bescherming
van de serverroutes. Convex als opslag stond in K14 alleen als richting; Jarón bevestigde het op
22-12-2026, bij het nalezen van dit record. De herkenning van een bezoeker en het ontwerp van de
grens aan de gesprekslengte besloot hij op 22-12-2026, in het spec-gesprek (versie 1.1). De afwegingen en de bronnen staan in JNL-004
(Openstaande kwesties), K14.

## Gevolgen

- **Vervangt ADR-002.** Tot de landing blijft de toestand die ADR-002 beschrijft: geen check en
  geen limiet.
- **De prijs.**
  - 0,1 tot 0,25 s extra per beurt, ook voor Jarón.
  - Ligt Convex eruit, dan werkt de app voor niemand, ook niet voor Jarón.
  - Na K beurten moet een gast een nieuw gesprek beginnen; K wordt ruim gekozen.
  - Jarón verwijdert zijn app bij de livegang één keer van het beginscherm en voegt hem via Safari
    opnieuw toe, en daarna telkens als het cookie verloopt.
  - Misbruik van de openbare link kost per dag tot aan de daglimieten.
  - Wie op de openbare link achter hetzelfde IP-adres zit, deelt één limiet per bezoeker.
- **Het vangnet bij de STT-leveranciers.** ElevenLabs staat op het gratis plan, met automatisch
  bijladen uit: misbruik kost geen geld, maar kan het tegoed opmaken, en dan stopt STT voor iedereen
  tot de reset. Deepgram (Pay As You Go, $200 tegoed, bijladen uit, geen creditcard) raakt dit pas
  als Jarón terugschakelt. De terms van Deepgram beloven geen harde stop (*"we may decline"*), dus
  dat tegoed is een zacht plafond. Op 29-12-2026 besloot Jarón voorlopig op het gratis plan van
  ElevenLabs te blijven, ook al kan misbruik van de openbare link het tegoed in één dag opmaken
  (JNL-004, K14).
- **Het vangnet bij Gemini en TTS (29-12-2026).** Gemini heeft een spend cap van €5 per maand op
  het project; de facturering loopt tot ongeveer 10 minuten achter, dus het is geen harde stop. TTS
  gaat in productie via een losse Azure Speech-resource op F0, de gratis prijsklasse: 0,5M tekens
  per maand, daarna weigert Azure tot de reset, zonder kosten. Raakt een van beide op, dan stopt die
  dienst voor iedereen, ook voor Jarón. Lokaal werk gebruikt een andere Azure-resource, op S0. De
  afweging staat in JNL-004, K14.
- **Versie 1.1 (2026-12-22).** De herkenning van een bezoeker en het ontwerp van de grens aan de
  gesprekslengte zijn besloten. Wat een gast ziet bij een weigering staat in PDR-023 (Wat een gast
  ziet zonder toegang, boven de limiet of na K beurten). De voorlopige getallen en de technische
  keuzes staan in het bouwplan, `docs/grootboek/specs/uitnodigingslinks-en-limieten.md`.
- **De lengte van het Gemini-antwoord, besloten in de bouw.** `max_output_tokens` is 1024 voor chat
  en evaluatie. De builder mat eerst normale antwoorden: chat 50 tot 66 tokens, evaluatie 5 tot 157.
  Denktokens tellen mee onder de grens, en een te krappe grens kapt de JSON af.
- **Landing.** Geland op de branch `guest-access` (commits `70ff636`, `bae15cf` en `eefb2fc`): de
  route `/i/<code>`, de check in de vier betaalde routes, Convex met de tabellen en de check, en het
  ondertekende gesprekstoken. Jarón testte het op 24 en 28-12-2026, ook op de iPhone. De software-balans
  (§ 1 tot en met § 9) en "Who it is for" in de README zijn bijgewerkt in DFT-013 (Reconciliatie na
  de landing van ADR-033 en PDR-023). De Convex-productiedeployment, de env vars in Vercel en
  ElevenLabs als STT in productie richt Jarón in vóór de merge: een merge in `main` gaat meteen naar
  productie, en zonder Convex geeft daar elke betaalde route 500.

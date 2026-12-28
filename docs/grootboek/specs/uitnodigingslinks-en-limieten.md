---
titel: "Uitnodigingslinks en limieten: de landing van ADR-033"
type: spec
soort: bouwplan
status: concept
datum: 23 december 2026
auteurs: Jarón, Mama Claude
---

# Uitnodigingslinks en limieten: de landing van ADR-033

**Waar het om gaat.** Jarón wil de openbare link zo snel mogelijk op zijn portfolio zetten, en pas
als heel ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier) af is: een
deel bouwen heeft geen zin. Dit bouwplan legt alles vast wat daarvoor besloten is, in het
spec-gesprek van 22 en 23-12-2026 en eerder in JNL-004 (Openstaande kwesties), K14.

De kern blijft het principe uit ADR-033: **drie lagen, en elke laag wordt vóór de leverancier
afgedwongen.**

| Laag | Wat | Hoe |
|---|---|---|
| wie | wie een geldige link heeft | het cookie van `/i/<code>`, gecontroleerd bij elke call |
| hoe vaak | N calls per route, per link, per dag; op de openbare link ook per bezoeker | de check in Convex telt |
| hoe groot | K beurten per gesprek en een maximale leeftijd; een maximale sessieduur voor STT | een ondertekend token; `max_session_duration_seconds` |

Daglimiet en gesprekslimiet werken los van elkaar. Een nieuw gesprek zet de gesprekslimiet terug
op 0, maar de beurten tellen door in de daglimiet.

## Wat een gast ziet

**Eén keer de link, daarna de gewone URL.** Wie `/i/<code>` opent, krijgt een cookie dat een jaar
geldt en komt in de app. Daarna werkt de gewone URL. Het IP-adres heeft niets met toegang te maken:
het is alleen een turfstreepje voor de limiet per bezoeker.

**Zonder cookie (3a).** Wie de app opent zonder cookie, ziet meteen een eigen scherm in plaats van
het setup-scherm: het logo bovenaan, zoals op het setup-scherm, met daaronder een bestaande
`InfoFeedback` en geen knop.

| Titel | Tekst |
|---|---|
| Use your invitation link | Language buddy currently works on an invitation-only basis. Please use the invitation link you received. |

Eén tekst voor iedereen, ook vanaf het beginscherm. Jarón is de enige met de app op zijn
beginscherm, en wie de app nog niet gezien heeft, installeert hem niet.

**Met een link die niet werkt (3a, variant; toegevoegd op 24-12-2026 na de test).** Een onbekende
of uitgezette code op `/i/<code>` zet geen cookie en stuurt door naar `/?invite=invalid`. Zonder
cookie toont dat scherm dan een `ErrorFeedback` met titel; met een geldig cookie van eerder opent
gewoon de app.

| Titel | Tekst |
|---|---|
| Invitation link invalid | The invitation link you used is invalid or expired. Please check the link you received and try again. |

**Boven de limiet of met een uitgezette link (3b).** Het bestaande foutpaneel onderaan, met een
eigen titel en tekst, en **zonder Try again**; alleen End session blijft. De weigering komt in de
praktijk altijd eerst bij chat of STT, en die tonen allebei het foutpaneel: TTS draait alleen na een
gelukt chatantwoord en de evaluatie alleen bij een gebruikersbeurt, dus die twee tellen nooit hoger
dan chat.

| Reden | Titel | Tekst |
|---|---|---|
| eigen limiet bereikt (persoonlijke link, of per bezoeker op de openbare link) | Daily limit reached | Sorry, Language buddy has reached its limit of [n] turns per day. Please come back tomorrow to practice again. ¶ (The app is free, so unfortunately we have to limit our costs.) |
| daglimiet van de openbare link, door alle bezoekers samen | Daily limit reached | Sorry, Language buddy has reached its usage limit for today. Please come back tomorrow to practice again. ¶ (The app is free, so unfortunately we have to limit our costs.) |
| link uitgezet, of een cookie met een code die niet (meer) bestaat | Invitation link inactive | Sorry, the invitation link you originally used is no longer valid. |

¶ is een tweede regel direct onder de tekst (teksten herschreven door Jarón op 24-12-2026, na de
test).

TTS en evaluatie houden hun huidige gedrag (alleen tekst, of "Evaluation failed"); dat zie je
hooguit als een link midden in een beurt wordt uitgezet.

**Aan het eind van een gesprek (3c).** Hetzelfde paneel, met alleen End session. Dat brengt de
gast terug naar het setup-scherm met taal en niveau al ingevuld.

| Reden | Titel | Tekst |
|---|---|---|
| K beurten | Conversation limit reached | Sorry, this conversation has reached its limit of [n] turns. ¶ (The app is free, so unfortunately we have to limit our costs.) |
| maximale leeftijd | Conversation limit reached | Sorry, this conversation has reached its time limit. End the session to start a new one. |

## De getallen

Voorlopig. Wat in Convex staat, is per link via het dashboard aan te passen zonder deploy; wat in de
code staat, vraagt een deploy.

| Getal | Waar | Waarde |
|---|---|---|
| N, Jaróns eigen link | Convex, per link | 200 per dag |
| N, persoonlijke link van een gast | Convex, per link | 30 per dag |
| N, openbare link, alle bezoekers samen | Convex, per link | 100 per dag |
| limiet per bezoeker, openbare link | Convex, per link | 15 per dag |
| K, Jaróns eigen link | Convex, per link | 100 beurten per gesprek |
| K, alle andere links | Convex, per link | 30 beurten per gesprek |
| maximale leeftijd van een gesprek | code | 3 uur |
| maximale sessieduur ElevenLabs | code | 120 s per opname |
| geldigheid van het cookie | code | 1 jaar |

Een dag begint om middernacht Nederlandse tijd (`Europe/Amsterdam`), zodat "tomorrow" klopt voor
Jarón en de meeste gasten.

## Hoe het in de code landt

```
/i/<code>  ──► check (alleen controleren, niet tellen) ──ok──► cookie zetten, door naar /
                                                       └─nee─► door naar /, zonder cookie

/          ──► cookie aanwezig? ──ja──► LanguageBuddy
                                └─nee─► NoAccessScreen (3a)

betaalde route ──► gesprekstoken controleren (chat, evaluatie; lokaal, geen netwerk)
               ──► check in Convex: link, limieten, beurt < K ──ok──► tellen, dan de leverancier
                                                              └─nee─► weigering, niet geteld
```

**Convex** (`convex/`, nieuw; `convex` komt in `package.json`).

- **Tabellen:** `links` (code, label, actief, N, limiet per bezoeker of geen, K), `usage` (link,
  dag, route, aantal) en `visitorUsage` (link, dag, bezoekerssleutel, route, aantal). Namen met
  "link", zoals het grootboek. De spiketabellen `invites` en `usage` in de dev-deployment worden
  eerst geleegd: de spike-`usage` heeft een andere vorm en zou de eerste schemapush laten falen
  (`schemas.mdx`).
- **De check** is de enige openbare functie: een mutation die weigert zonder het geheime argument
  `CONVEX_CHECK_SECRET`. Met een route controleert hij in één stap of de link bestaat en aanstaat,
  of de daglimiet van die route niet is bereikt (en die per bezoeker, als de link er een heeft), en
  of de beurt van het gesprek onder K blijft; pas dan telt hij. Zonder route controleert hij alleen
  de link, voor `/i/<code>`. Hij geeft het Convex-id van de link en zijn K terug.
- **Internal functions** voor beheer via het dashboard: een link aanmaken (een persoonlijke code is
  willekeurig, ongeveer 22 tekens base64url; `portfolio` is de enige leesbare), een link aan- of
  uitzetten, het gebruik bekijken.
- **Een cron job** (`convex/crons.ts`, `crons.daily`) verwijdert elke nacht de rijen van
  `visitorUsage` van eerdere dagen. Tijden in Convex-crons zijn UTC.

**De gedeelde check aan de Next-kant** (`src/lib/`, één module met vier aanroepers, dus een eigen
plek volgens `docs/code-architectuur.md` § 2.5). Hij leest het cookie uit de request, maakt de
bezoekerssleutel en roept de check aan. Hij geeft een toegelaten resultaat terug of een
kant-en-klare weigering. De route handlers blijven dun (§ 2.4): één aanroep vooraan, met een early
return.

- **Bezoekerssleutel:** een HMAC-SHA256 met `VISITOR_HASH_SECRET` over het IP-adres uit
  `x-forwarded-for`. Vercel overschrijft die header en laat een adres van de client niet door
  (Vercel-docs, Request headers). Bij IPv6 is het de HMAC over het /64-prefix, anders wisselt een
  misbruiker van adres binnen zijn eigen blok. De hash wordt in Vercel gemaakt: het IP-adres zelf
  gaat nooit naar Convex. Alleen voor links met een limiet per bezoeker.
- **Weigeringen** hebben één vorm voor alle routes, met een reden en het getal dat erbij hoort, en
  een eigen status: geen toegang (401), link uitgezet (403), daglimiet van de link of per bezoeker
  (429), gesprekslimiet in beurten of tijd (409). De vorm staat in het gedeelde schema, naast
  `ChatErrorSchema` in `src/lib/chat-schema.ts`, zodat server en client niet uit elkaar lopen.
- Een call telt zodra de check hem toelaat, ook als de leverancier daarna faalt. Een call die om
  de gesprekslengte wordt geweigerd, telt niet.

**`/i/<code>`** (`src/app/i/[code]/route.ts`): roept de check aan zonder route. Is de link geldig
en actief, dan zet hij het cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, een jaar; de
waarde is de code) en stuurt hij door naar `/`. Anders stuurt hij door naar `/` zonder cookie.

**`/`** (`src/app/page.tsx`): kijkt alleen of het cookie er is, zonder Convex-call. Zonder cookie
rendert hij een nieuw scherm (bijvoorbeeld `src/components/no-access-screen/`), opgebouwd uit
`Logo` en `InfoFeedback`. Een uitgezette link valt hier buiten: die komt bij de eerste call (3b).

**Het gesprekstoken** (chat en evaluatie). De chatroute geeft als `interactionId` een token terug:
`<gemini-id>.<beurt>.<begonnen-om>.<link-id>.<hmac>`, met een HMAC-SHA256 over de rest, met
`CONVERSATION_TOKEN_SECRET`. `<link-id>` is het Convex-id, niet de code. De client verandert niet:
hij bewaart het id per AI-beurt en stuurt het ongezien terug.

- Bij een chat-call met `previousInteractionId` controleert de route eerst lokaal de handtekening
  (constant-time) en de leeftijd, en geeft hij de beurt mee aan de check; die controleert de link
  en K. Daarna gaat het kale Gemini-id naar Google, en krijgt de client een nieuw token met de beurt
  +1 en dezelfde begintijd. Zonder `previousInteractionId` begint een nieuw gesprek bij beurt 1.
- De evaluatie controleert hetzelfde token (handtekening, link, leeftijd), maar maakt geen nieuw:
  haar eigen id komt nooit terug.
- Een vervalst of onleesbaar token geeft 400, zonder call naar de leverancier.
- `MAX_INTERACTION_ID_LENGTH` in `chat-schema.ts` gaat van 200 naar 400.

**STT.** De tokenroute van de provider die niet in `NEXT_PUBLIC_STT_PROVIDER` staat, geeft 404. Het
ElevenLabs-token krijgt `max_session_duration_seconds` (120). Hoe ElevenLabs een sessie afsluit die
die grens raakt, zoekt de builder na in de docs. Waarschijnlijk wordt het een STT-fout midden in de
opname.

**Gemini.** `max_output_tokens` voor chat en evaluatie. De builder meet eerst de lengte van normale
antwoorden en kiest een grens met ruime marge: een te krappe grens kapt de JSON af.

**Reducer en UI.** De `FAILED`-actie en de fouttoestand krijgen een optioneel veld met de reden van
de weigering; een uitbreiding van de bestaande union, geen losse vlag (`src/lib/CLAUDE.md`).
`ErrorControls` toont dan de titel en tekst uit de tabellen hierboven en laat Try again weg. De
chatdriver en de STT-modules (`fetchAccessToken`) lezen de weigering uit de response en geven haar
door.

**Omgeving.**

- Env vars, alle vier alleen voor de server: `CONVEX_URL` (niet `NEXT_PUBLIC_` zoals in de spike:
  alleen de server gebruikt hem), `CONVEX_CHECK_SECRET` (in Vercel én in Convex),
  `VISITOR_HASH_SECRET` en `CONVERSATION_TOKEN_SECRET`. `.env.example` en de README-tabel gaan mee.
- De Convex-functies gaan naar productie via `npx convex deploy` in de Vercel-build, met een deploy
  key alleen voor Production. Hoe previews zonder key bouwen, zoekt de builder uit.
- Lokaal draait dezelfde check tegen de dev-deployment, zonder omweg: Jarón opent één keer een eigen
  dev-link. De mockroutes krijgen geen check: ze geven in productie 404 en kosten niets.

## Grootboek en leidende documenten, in dezelfde pull request

- ADR-033 en PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K beurten) naar
  `implemented` zodra Jaróns test geslaagd is; PDR-022 (Gasten gebruiken de app zonder account, via
  uitnodigingslinks) ook, want dit is zijn landing.
- `docs/grootboek/software-architectuur.md` (leidend, met akkoord): § 1 ("één persoon"), § 5 (het
  productiedomein is publiek), § 6 (Browser → onze routes, Server → Convex, en het geheim dat Vercel
  en Convex delen) en § 9 (aanroepers van onze eigen routes).
- `docs/huisstijl.md` (leidend, met akkoord), als het nieuwe scherm of de teksten daar een plek
  vragen.
- README: "Who it is for" en de tabel met env vars.
- Een DFT met de reconciliatie, want de wijziging raakt werkgebieden (HDR-026).

## Bouwen

Het regime bepaalt de skill `triage` vóór de start. De verwachting is `risky`: dit is de
beveiliging van betaalde routes. De opdracht verwijst naar dit document. Mogelijke verdeling over
builders met een eigen bestandsgrens: de serverkant (Convex, de gedeelde check, `/i/<code>`, de
routes, het token) en de clientkant (`page.tsx`, het nieuwe scherm, reducer, `ErrorControls`,
drivers, STT-modules). Het gedeelde schema van de weigering staat vóór de clientkant vast. Bij CSS
voor het nieuwe scherm: Modern Web Guidance in de opdracht (HDR-013).

## Klaar wanneer

- Zonder cookie toont `/` het scherm van 3a; met een cookie de app.
- `/i/portfolio` zet het cookie en stuurt door naar `/`; een onbekende of uitgezette code zet geen
  cookie en toont, zonder cookie, de melding "Invitation link invalid".
- Elke betaalde route zonder cookie geeft 401, zonder call naar de leverancier (met curl, en in de
  logs van de leverancier of de server na te gaan).
- Met een lage N op een testlink (via het dashboard): na N calls weigert de route met 429 en toont de
  app de tekst van 3b met het juiste getal, zonder Try again. Op de openbare link verschijnt de
  tekst per bezoeker of die van de hele link, naargelang welke limiet op is.
- Een link die tijdens gebruik wordt uitgezet, geeft bij de volgende call 403 en de tekst
  "Invitation link inactive".
- Met een lage K: de chat-call na K beurten geeft 409 en de tekst van 3c met het getal; een gesprek
  ouder dan de maximale leeftijd geeft de tekst voor de tijdslimiet. Geen van beide telt mee.
- Een gewijzigd token (één teken anders) geeft 400, zonder call naar Gemini.
- De tokenroute van de STT-provider die niet actief is, geeft 404; het ElevenLabs-token heeft een
  maximale sessieduur.
- De check is zonder geheim niet aan te roepen; de beheerfuncties zijn internal.
- De cron job verwijdert de bezoekerstellingen van eerdere dagen.
- Op een echte iPhone: link openen in Safari, de app op het beginscherm zetten, en de app werkt
  daar met het gekopieerde cookie, inclusief opname en spraak.
- `npm run lint`, `typegen` en `typecheck`, `docs:check`, `test:scripts`, `register:check` en
  `build` zijn groen.

## Buiten scope

Een beheerscherm in de app, accounts, een ontgrendelpagina in de app, een waarschuwing vóór het
einde van een gesprek, een andere tekst vanaf het beginscherm. Ook niet in deze bouw, maar wel vóór
de link op het portfolio gaat: Jaróns overzicht van de bestedingslimieten voor Gemini en TTS, het
README-punt over de lat hoger leggen (gescheiden omgevingen, CI), en of het gratis STT-tegoed van
ElevenLabs genoeg is.

## Bronnen

**Het denkwerk**

- `docs/grootboek/journaal/jnl-004-openstaande-kwesties.md`, K14: de discovery, de spike en de
  besluiten van 18 tot 23-12-2026.
- `docs/grootboek/adr/adr-033-betaalde-routes-controleren-en-tellen-de-link.md`: het mechanisme en
  het principe van de drie lagen.
- `docs/grootboek/pdr/pdr-022-gasten-via-uitnodigingslinks.md`: waarom gasten, en waarom een
  openbare link.
- `docs/grootboek/pdr/pdr-023-wat-een-gast-ziet-bij-een-weigering.md`: de schermen en teksten van
  3a, 3b en 3c.

**De realisatie**

- `src/app/api/{chat,evaluation,tts,stt/deepgram-token,stt/elevenlabs-token}/route.ts`: de vijf
  routes die de check krijgen of dichtgaan.
- `src/lib/chat-request.ts` (`errorResponse`, het patroon van een early return vooraan),
  `src/lib/chat-schema.ts` (de contracten en `MAX_INTERACTION_ID_LENGTH`).
- `src/app/api/chat/gemini-chat.ts`, `src/app/api/evaluation/gemini-evaluation.ts`: waar het token
  en `max_output_tokens` landen.
- `src/hooks/use-chat-driver.ts`, `src/lib/stt/elevenlabs.ts` en `deepgram.ts`
  (`fetchAccessToken`), `src/lib/session-reducer.ts` (`FAILED`, de fouttoestand),
  `src/components/conversation/error-controls.tsx`.
- `node_modules/convex/docs/`: `functions/internal-functions.mdx`, `scheduling/cron-jobs.mdx`,
  `database/schemas.mdx`, `database/import-export/import.mdx`.

**De plek in het systeem**

- `docs/grootboek/software-architectuur.md` § 1, 5, 6 en 9.
- `docs/code-architectuur.md` § 2.4 (dunne route handlers) en § 2.5 (regel van drie).
- `docs/huisstijl.md` § 6 (componenten) en § 8 (schrijfstijl).

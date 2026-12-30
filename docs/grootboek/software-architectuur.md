---
titel: Software-architectuur
perspectief: technisch (componenten, omgevingen, protocollen)
type: leidend-document
versie: "1.0"
status: v1
datum: 2026-10-20
bron: JNL-001
werkgebied:
  - src/lib
  - src/hooks
  - src/app
  - src/components
  - convex
  - next.config.ts
  - .env.example
  - .github/workflows
notitie: Afgeleid uit de code en de git-geschiedenis (scope `src/lib`, `src/hooks`, `src/app/api`, de delivery chain), beoordeeld door een kritiekronde met verse context, en op 2026-10-20 door de mens geaccepteerd. Als geheel geaccepteerd, niet per sectie. Op 2026-10-21 uitgebreid met de frontend-componentlaag (`src/components`, de app shell), waarmee het scopegat van REQ-GG-01 is gedicht; het meeste wat de verkenner vond was al besloten, met vermelding waar. § 6 bijgewerkt op 2026-10-21 voor ADR-004 (Google TTS-key verhuisd naar een header). § 3 bijgewerkt op 2026-11-08 voor ADR-031 (de AI-bubbel als één element). § 4 bijgewerkt op 2026-12-14 voor ADR-032 (Reply ontgrendelt audio alleen bij afkappen). § 1 tot en met § 9 bijgewerkt op 2026-12-28 voor ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier) en PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K beurten), met `convex` in het werkgebied. § 3 bijgewerkt op 2026-12-29 voor ADR-034 (STT verbindt terwijl de microfoon opengaat). § 8 bijgewerkt op 2026-12-29 voor ADR-035 (De corrector draait op Helium met weinig denken). § 3 en § 4 bijgewerkt op 2026-12-29 voor PDR-024 (Een geluid als de microfoon klaar is). § 3 bijgewerkt op 2026-12-29 voor PDR-025 (De AI opent met een willekeurig onderwerp uit een vaste lijst). Open vragen staan in JNL-004 (Openstaande kwesties), niet hier. Permanent aangehouden volgens HDR-027 (die HDR-002 vervangt). Op 2026-11-07 gereconcilieerd in DFT-004.
---

# Software-architectuur — language-buddy

**Perspectief.** De technische blik: wat de componenten zijn, hoe ze samenhangen, hoe credentials
zich verplaatsen en wat er per omgeving verschilt. De frontend komt aan bod als structuur — welke
componenten er zijn en hoe state en acties erdoorheen stromen — niet als product of visueel
ontwerp: tekst, layout en het design system zijn een ander perspectief en worden hier niet
behandeld (zie daarvoor `src/components/CLAUDE.md` en ADR-022 (Design system overgenomen uit de bestaande app)).

**Leeswijzer.**

- Wil je de hele keten: sectie 1 en 4.
- Werk je aan een provider of een route: sectie 3 en 6.
- Werk je aan een scherm of een component: sectie 2 en 3.
- Raak je deployment of env vars aan: sectie 5 en 6.

**Bron van beslissingen.** Elke hier genoemde beslissing verwijst naar een record onder
`docs/grootboek/` (ADR, PDR of HDR), met id en titel. De beslissingen die vroeger in
`docs/plan.md` stonden, zijn naar zulke records verhuisd toen het plan verviel (HDR-015,
plan.md vervalt als bron; beslissingen leven in het grootboek). Een keuze die als *kandidaat*
is gemarkeerd, zie je in de code maar heeft nergens een beslissingsrecord.

## 1. Het systeem en de keuzes die het mogelijk maken

Een browserapp waarmee Jarón en gasten met een uitnodigingslink gesproken gesprekken in een
vreemde taal oefenen tegen een AI-persona: spraak erin, een antwoord van een taalmodel, spraak
eruit, met een correctie per beurt. Er zijn geen accounts (PDR-022, Gasten gebruiken de app zonder
account, via uitnodigingslinks).

1. **De routes zijn stateless; de enige opslag is die van de links en de tellingen.** Elke route
   is een gewone request/response-handler; geen langlevend proces en geen eigen WebSocket-server.
   De gespreksgeschiedenis leeft bij de modelleverancier en wordt geketend met
   `previous_interaction_id`; de server bewaart geen gesprekken. Welke uitnodigingslinks er zijn en
   hoe vaak ze vandaag zijn gebruikt, staat in Convex. *Beslissing:* ADR-014 (Hosting: Vercel),
   PDR-002 (Geen persistentie), ADR-019 (Chat-API en gespreksgeschiedenis), ADR-033 (Elke betaalde
   route controleert en telt de link vóór de leverancier).
2. **Geen key van een leverancier bereikt de browser.** Keys zijn env vars aan de
   serverkant. Services waarmee de browser rechtstreeks moet praten (live spraakherkenning
   via WebSocket) krijgen een kortlevend token dat een van onze routes aanmaakt. *Beslissing:*
   ADR-014 (Hosting: Vercel), ADR-011 (Deepgram-provider), ADR-012 (ElevenLabs
   Scribe-provider); de reden staat ook in commentaar in de tokenroutes.
3. **Eén reducer is de enige schrijver van sessiestate; effecten leven in hooks.** State
   verandert alleen via acties naar een pure reducer; de hooks sturen het netwerk en de audio aan
   en dispatchen de resultaten. *Beslissing:* ADR-018 (Sessiestate: één reducer, beurtstatus als
   discriminated union).
4. **Providers vallen onder registries en een onbekende instelling faalt luid.** TTS- en
   STT-engines worden gekozen met een env var; een typfout gooit een fout met de geldige namen
   in plaats van stilletjes een andere provider te kiezen. *Beslissing:* ADR-020
   (TTS-providers en stemmen), ADR-009 (STT: providerkeuze en configuratie); de reden voor "geen
   fallback" staat in het commentaar van de registries.
5. **Elke betaalde route controleert en telt de link vóór de leverancier.** Een call bereikt
   Gemini, een TTS-leverancier of een tokenservice alleen met een geldig link-cookie en binnen de
   limieten. Een weigering telt niet mee, en een check die niet lukt, laat nooit door.
   *Beslissing:* ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier).

## 2. Componentenkaart

```mermaid
flowchart LR
  subgraph Browser
    NOACC["NoAccessScreen"]
    SCREENS["Schermen (SetupScreen, ConversationScreen)"]
    CTRL["Leaf controls (Composing/Idle/Error, dev StateStepper)"]
    RED["LanguageBuddy: reducer + effect hooks"]
    NATIVE["Native spraakherkenning"]
  end
  subgraph Server["Next.js-routes (stateless)"]
    PAGE["/ (page.tsx): cookie aanwezig?"]
    INV["/i/[code]"]
    CHAT["/api/chat"]
    EVAL["/api/evaluation"]
    TTS["/api/tts"]
    TOK["/api/stt/*-token"]
    MOCK["/api/mock/* (alleen development)"]
  end
  CVX["Convex: links, tellingen, check"]
  PAGE -- "nee" --> NOACC
  PAGE -- "ja" --> RED
  RED -- "state als props" --> SCREENS --> CTRL
  CTRL -- "dispatch (context)" --> RED
  RED --> NATIVE
  RED --> CHAT --> GEM["Gemini"]
  RED --> EVAL --> GEM
  RED --> TTS --> TV["Azure / Google / ElevenLabs TTS"]
  RED --> TOK --> SV["Deepgram / ElevenLabs tokenservices"]
  RED -. "WebSocket met token" .-> STT["Deepgram / ElevenLabs Scribe"]
  RED --> MOCK
  INV -- "controleren" --> CVX
  CHAT -- "controleren en tellen" --> CVX
  EVAL -- "controleren en tellen" --> CVX
  TTS -- "controleren en tellen" --> CVX
  TOK -- "controleren en tellen" --> CVX
```

Slechts vier componenten roepen `useSessionDispatch()` rechtstreeks aan: `ComposingControls`,
`IdleControls`, `ErrorControls` en de dev-only `StateStepper`. Al het andere in
`SCREENS` en de presentationele onderdelen tussen `SCREENS` en `CTRL` (de thread, de bubbels,
de weergave van de evaluatie, de velden van het setupformulier) ontvangt alleen state en callbacks
als props — ze raken de reducer nooit rechtstreeks aan. `NoAccessScreen` valt buiten
`LanguageBuddy`: `page.tsx` kiest op de server tussen die twee, alleen op de aanwezigheid van het
cookie, en dat scherm heeft geen state (PDR-023, Wat een gast ziet zonder toegang, boven de limiet of na K beurten).

## 3. Componenten: verantwoordelijkheden en beslissingen

| Component | Verantwoordelijkheid | Beslissing erachter |
|---|---|---|
| Session reducer (`src/lib/session-reducer.ts`) | De state machine: setup versus gesprek, en de union van beurtstatussen. De enige schrijver van sessiestate. Een mislukte call kan de reden van een weigering meedragen naar de fouttoestand. | ADR-018 (Sessiestate: één reducer, beurtstatus als discriminated union), PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K beurten) |
| Effect hooks (`src/hooks/`) | Eén driver per aspect: chatcall, evaluatiecall, audio afspelen, live transcriptie, mock-TTS, en het geluid als de microfoon klaar is. Elk reageert op een beurtstatus; op dat geluid na dispatcht elk zijn resultaten. | ADR-018 (Sessiestate: één reducer, beurtstatus als discriminated union), PDR-024 (Een geluid als de microfoon klaar is) |
| TTS-registry en -providers (`src/lib/tts/`) | Kiezen één provider via `TTS_PROVIDER` (standaard Azure), zetten tekst om in MP3. Stemtabellen leven in elke provider zelf. | ADR-020 (TTS-providers en stemmen) |
| STT-registry en -providers (`src/lib/stt/`) | Kiezen één engine via `NEXT_PUBLIC_STT_PROVIDER` (standaard native): native Web Speech, Deepgram, ElevenLabs Scribe. Eén contract voor de startfunctie. ElevenLabs haalt het token op en opent de socket terwijl de microfoon opengaat; de audio loopt pas als beide klaar zijn. Deepgram verbindt nog na de microfoon. | ADR-009 (STT: providerkeuze en configuratie), ADR-034 (STT verbindt terwijl de microfoon opengaat) |
| Chat- en evaluatieroutes (`src/app/api/chat`, `evaluation`) | Controleren en tellen eerst de link, en roepen dan Gemini aan: de gespreksbeurt, en een aparte correctie van de beurt van de gebruiker. De chatroute geeft een ondertekend gesprekstoken uit als `interactionId`; de evaluatie controleert dat token maar geeft geen nieuw uit. Beide begrenzen het antwoord met `max_output_tokens`. Foutdetails blijven in het serverlog. | ADR-007 (Evaluatie per beurt, in een eigen call), ADR-019 (Chat-API en gespreksgeschiedenis), ADR-033 (Elke betaalde route controleert en telt de link vóór de leverancier) |
| TTS-route (`src/app/api/tts`) | Controleert en telt eerst de link, valideert de body, synthetiseert met de geconfigureerde provider, geeft audio terug. Het geslacht van de stem staat op de server vast. | ADR-020 (TTS-providers en stemmen), ADR-033 |
| Tokenroutes (`src/app/api/stt/*-token`) | Controleren en tellen eerst de link, en wisselen dan de key aan de serverkant om voor een kortlevend token voor de browser. De route van de provider die niet in `NEXT_PUBLIC_STT_PROVIDER` staat, geeft 404; het ElevenLabs-token heeft een maximale sessieduur. | ADR-011 (Deepgram-provider), ADR-012 (ElevenLabs Scribe-provider), ADR-033 |
| Mockroutes (`src/app/api/mock/*`) | Vooraf vastgelegde chat- en evaluatieantwoorden; 404 buiten development. | ADR-025 (Mockmodus voor ontwikkeling) |
| Uitnodigingslink (`src/app/i/[code]/route.ts`) | Controleert de code zonder te tellen. Is de link actief, dan zet hij het `link_code`-cookie en stuurt hij door naar `/`; anders stuurt hij door naar `/?invite=invalid`. | ADR-033, PDR-023 |
| Toegangscheck (`src/lib/access/`) | `checkAccess` leest het cookie, maakt de bezoekerssleutel en vraagt Convex te controleren en te tellen; `checkConversationAccess` controleert daarbij het gesprekstoken (handtekening, link, beurt, leeftijd). Een check die niet lukt, wordt 500. | ADR-033 |
| Convex (`convex/`) | De tabellen `links`, `usage` en `visitorUsage`. Eén openbare mutation, `check`, die een geheim argument eist; de beheerfuncties zijn internal. Een cron job verwijdert elke nacht de bezoekerstellingen van eerdere dagen. | ADR-033 |
| Prompt builder (`src/lib/prompt.ts`) | Bouwt bij elke request de system instruction voor de chatcall en voor de correctiecall. Begint de AI, dan bouwt hij ook de input van de openingscall: een vaste zin met het onderwerp. | ADR-019 (Chat-API en gespreksgeschiedenis), ADR-008 (Prompts van de corrector), PDR-025 (De AI opent met een willekeurig onderwerp uit een vaste lijst) |
| Openingsonderwerpen (`src/lib/opening-topics.ts`) | De vaste lijst waaruit de chatroute een onderwerp kiest als de AI begint: willekeurig, gefilterd op niveau en zonder geheugen van eerdere gesprekken. Het onderwerp gaat in de input van de openingscall en niet in de system instruction, want die gaat bij elke call opnieuw mee: een willekeurig onderwerp daarin zou elke beurt wisselen. De server kiest het, dus de chatrequest heeft er geen veld voor. | PDR-025 |
| Contracten (`src/lib/chat-schema.ts`, `tts/types.ts`, `stt/types.ts`) | De vorm van request en response en de providerinterfaces, gedeeld door routes, hooks en providers. | ADR-020 (TTS-providers en stemmen), ADR-019 (Chat-API en gespreksgeschiedenis) |
| App shell (`src/app/layout.tsx`, `page.tsx`, `manifest.ts`) | Lettertypen, PWA-manifest, globale CSS. `page.tsx` kiest op de server: met het `link_code`-cookie `LanguageBuddy`, zonder `NoAccessScreen`. | PDR-023 (Wat een gast ziet zonder toegang, boven de limiet of na K beurten) |
| `LanguageBuddy` (`src/components/language-buddy.tsx`) | Bezit de reducer, koppelt elke effect hook, rendert precies één scherm voor de huidige `phase`, levert `dispatch` via context. | ADR-018 (Sessiestate: één reducer, beurtstatus als discriminated union) |
| Schermen (`SetupScreen`, `ConversationScreen`) en de presentationele onderdelen eronder (thread, bubbels, weergave van de evaluatie, formuliervelden) | Ontvangen state en callbacks als props; renderen; roepen `dispatch` nooit rechtstreeks aan. | ADR-018 (Sessiestate: één reducer, beurtstatus als discriminated union) |
| `NoAccessScreen` (`src/components/no-access-screen/`) | Het scherm zonder cookie, buiten `LanguageBuddy`, zonder state en zonder knop; met `?invite=invalid` de variant voor een link die niet werkte. | PDR-023 |
| Thread en AI-bubbel (`src/components/conversation/conversation-thread.tsx`, `ai-bubble.tsx`) | Rendert de beurten en de wachtbubbel in één array. De AI-bubbel is één element van wachten tot antwoord (key op positie, `ai-<n>`); de layout staat meteen op de eindmaat en alleen `scale` animeert, zodat het scroll-effect ongewijzigd blijft. | ADR-031 (De AI-bubbel blijft één element, van wachten tot antwoord), PDR-013 (Animatie van bubbels) |
| Leaf controls (`ComposingControls`, `IdleControls`, `ErrorControls`, dev-only `StateStepper`) | De enige componenten die `useSessionDispatch()` aanroepen. `ConversationControls` schakelt op `turnState.name` om precies één ervan te renderen. Bij een weigering toont `ErrorControls` de tekst uit `src/lib/refusal-notices.ts` en alleen End session. | De code (`src/components/conversation/conversation-controls.tsx`); voor de weigering PDR-023 |
| Dev-previews (`src/components/dev/`: `UserBubblePreview`, `AiBubblePreview`) | Alleen in development: `ConversationThread` mount ze achter `NODE_ENV === "development"`. Elk leest een eigen kleine store (`useSyncExternalStore`) die `StateStepper` vult. Bewust buiten de reducer, want een echte beurt zou de chat- en evaluatiedrivers starten. Geen sessiestate. | JNL-003 (Animatie van chatbubbels), K11; nog geen record |

## 4. Kern van de datastroom: één gespreksbeurt

```mermaid
sequenceDiagram
  participant U as Gebruiker
  participant H as Hooks + reducer
  participant S as STT-engine
  participant C as /api/chat
  participant E as /api/evaluation
  participant T as /api/tts
  U->>H: begint met luisteren
  H->>S: start (native, of token + WebSocket)
  S-->>H: transcriptupdates
  U->>H: verstuurt de beurt
  H->>C: gebruikersbeurt + previousInteractionId
  H->>E: dezelfde beurt, parallel (vertakt van dezelfde interaction)
  E-->>H: correctie (niet opgeslagen bij de leverancier)
  C-->>H: antwoord + interactionId
  Note over H: het antwoord wordt vastgehouden tot de evaluatie is afgehandeld
  H->>T: tekst van het antwoord
  T-->>H: MP3
  H-->>U: speelt audio af, markeert woorden op geschatte timing
```

**Grenzen aan het wachten:** de chatcall heeft een client-side deadline van 30 s en de evaluatie
10 s; de deadline van de evaluatie is dus het langst dat een antwoord kan worden vastgehouden. Het
afspelen wordt iets vóór het einde van de audio afgekapt, vanwege een probleem dat op de iPhone
is waargenomen (oorzaak onbekend; JNL-004 (Openstaande kwesties), K9; mitigatie in ADR-010 (Native
engine op iPhone: herstart en twee mitigaties)). Om dezelfde reden start Reply het stille
ontgrendelclipje alleen als hij de AI afkapt: rond het openen van de microfoon mag geen audio
vanzelf eindigen (ADR-032, Reply ontgrendelt audio alleen bij afkappen). Het geluid als de
microfoon klaar is, eindigt pas nadat de microfoon opneemt, en is op een iPhone met ElevenLabs en
Deepgram getest (PDR-024, Een geluid als de microfoon klaar is).

**De check vóór elke call:** elke call naar `/api/chat`, `/api/evaluation`, `/api/tts` en de
tokenroute gaat eerst langs de check in Convex; dat kost 0,1 tot 0,25 s per beurt (ADR-033).
`previousInteractionId` en `interactionId` in het diagram zijn het ondertekende gesprekstoken, niet
het id van Gemini. Een weigering komt terug als `{ error, refusal }` en eindigt in het foutpaneel,
zonder Try again (PDR-023).

**Huidig model, expliciet gemarkeerd:** de evaluatie is een aparte call die van het gesprek
vertakt en niet in de keten terugkeert; het AI-antwoord wordt vastgehouden tot de evaluatie van
de voorgaande beurt is afgehandeld, zodat een correctie nooit na het antwoord verschijnt. Het
markeren van woorden gebruikt een schatting uit de tekstlengte, niet de timing van de provider.

**Waar de twee gebruikersacties in het diagram vandaan komen:** "begint met luisteren" is
`IdleControls` die `LISTENING_STARTED` dispatcht; "verstuurt de beurt" is `ComposingControls`
die `USER_TURN_SENT` dispatcht. Beide zijn leaf controls (zie sectie 3); niets tussen hen en
`LanguageBuddy` raakt de reducer aan.

## 5. Omgevingen

| | Lokale development | Gedeployd |
|---|---|---|
| Draait als | `next dev`, eventueel achter een HTTPS-tunnel voor iPhone-tests (de dev-server staat `*.ngrok-free.app` en `*.ngrok-free.dev` toe) | Vercel (genoemd in de README en ADR-014, Hosting: Vercel; geen configuratiebestand in de repo) |
| Links en tellingen | De Convex-dev-deployment (`CONVEX_URL` in `.env.local`); de betaalde routes vragen ook lokaal het cookie, dus open één keer `/i/<code>` met een link daaruit | De Convex-productiedeployment; de functies gaan mee met de productiebuild (`npx convex deploy` in het Build Command van Vercel) |
| Mock chat / evaluatie | `NEXT_PUBLIC_USE_MOCK_CHAT` schakelt beide samen; de mockroutes antwoorden alleen in development | Mockroutes geven 404 |
| Mock-TTS | `NEXT_PUBLIC_USE_MOCK_TTS` | Niet beperkt tot development: hij draait in de browser, dus er is geen servercontrole (ADR-025, Mockmodus voor ontwikkeling) |
| Providerkeuze | `TTS_PROVIDER` (server), `NEXT_PUBLIC_STT_PROVIDER` (bij de build ingebakken) | dezelfde variabelen; in productie is de STT `elevenlabs` (ADR-033) |

`main` is de productiebranch; elke andere branch deployt als Vercel-preview met de
standaardinstellingen van Vercel, dus niets behalve een merge in `main` bereikt productie
(ADR-001; dit is geconfigureerd in het Vercel-dashboard, niet in de repo). De `NEXT_PUBLIC_*`-variabelen
staan ook voor Preview aan; de API-keys en de variabelen van Convex staan alleen voor Production
aan, dus een preview bouwt wel, maar elke betaalde route geeft daar 500 en er gaat geen call naar
een leverancier. Vercel Authentication is actief met Standard Protection: previews vragen om een
Vercel-login; het productiedomein is publiek, en de check in de betaalde routes sluit wat dat
openliet (ADR-033, dat ADR-002 vervangt).
De checks uit `CLAUDE.md` draaien ook in CI: `.github/workflows/checks.yml` draait lint,
typecheck, `docs:check`, `test:scripts`, `register:check` en build op elke pull request naar
`main` (HDR-003, De checks van de repo draaien op pull requests naar `main`; JNL-001, K8).

## 6. Authenticatie tussen diensten

| Relatie | Mechanisme | Geheim / variabele | Waar het leeft |
|---|---|---|---|
| Server → Gemini | API-key | `GEMINI_API_KEY` | alleen server |
| Server → Azure TTS | header met subscription key | `AZURE_SPEECH_API_KEY`, `AZURE_SPEECH_REGION` | alleen server |
| Server → Google TTS | API-key als header (`x-goog-api-key`) | `GOOGLE_CLOUD_API_KEY` | alleen server |
| Server → ElevenLabs TTS | key-header | `ELEVENLABS_API_KEY` | alleen server |
| Server → ElevenLabs tokenservice | key-header; geeft een eenmalig token terug | `ELEVENLABS_API_KEY` | alleen server |
| Browser → ElevenLabs Scribe | eenmalig token als queryparameter op de WebSocket-URL | token uit onze route | browser, kortlevend |
| Server → Deepgram grant | `Authorization`-header (Token-schema); geeft een toegangstoken terug | `DEEPGRAM_API_KEY` | alleen server |
| Browser → Deepgram | toegangstoken als WebSocket-subprotocol `Bearer` | token uit onze route | browser, kortlevend |
| Browser → onze betaalde routes | `HttpOnly`-cookie `link_code`, gezet door `/i/<code>` en bij elke call in Convex gecontroleerd | de code van een uitnodigingslink | het cookie in de browser, een jaar geldig; de links in Convex |
| Server → Convex | `ConvexHttpClient` naar de openbare mutation `check`, met het geheim als argument | `CONVEX_URL`, `CONVEX_CHECK_SECRET` | server, en het geheim ook in de Convex-deployment |
| Gesprekstoken | HMAC-SHA256 over het Gemini-id, de beurt, de begintijd en de link | `CONVERSATION_TOKEN_SECRET` | alleen server; de client krijgt alleen het token |
| Bezoekerssleutel | HMAC-SHA256 over het IP-adres (bij IPv6 het /64-prefix) | `VISITOR_HASH_SECRET` | alleen server; alleen de HMAC gaat naar Convex |

Bewust publiek: `NEXT_PUBLIC_STT_PROVIDER`, `NEXT_PUBLIC_USE_MOCK_CHAT`,
`NEXT_PUBLIC_USE_MOCK_TTS` (ze komen in de clientbundle terecht). Waar twee platforms over een
geheim moeten overeenstemmen: `CONVEX_CHECK_SECRET` staat in Vercel en in de Convex-deployment, en
moet op beide gelijk zijn.

## 7. Gedeelde contracten

| Contract | Gedefinieerd in | Gebruikt door |
|---|---|---|
| Sessiestate, beurtstatus, acties | `src/lib/session-reducer.ts` | elke effect hook en de schermen |
| Request/response van chat en evaluatie (zod; de chatrequest is een union met discriminator `kind`) | `src/lib/chat-schema.ts` | hooks en routes |
| Een weigering, `{ error, refusal }` (`RefusalSchema`) | `src/lib/chat-schema.ts`; aan de kant van Convex dezelfde vorm in `convex/validators.ts`, op de leeftijd van een gesprek na, die Next zelf controleert | de betaalde routes, `createRouteError` in `src/lib/post-json.ts` en de STT-providers |
| TTS-provider en request-body | `src/lib/tts/types.ts` | TTS-providers, registry, route, afspeelhook |
| STT-startfunctie en callbacks | `src/lib/stt/types.ts` | de drie STT-engines en de hook voor live transcriptie |
| Talen (taalcodes per leverancier) | `src/lib/languages.ts` | STT- en TTS-providers, prompt builder |

## 8. Technologiekeuzes, en wat niet is gekozen

| Keuze | Reden | Niet gekozen |
|---|---|---|
| Next.js App Router + TypeScript strict | ADR-013 (Next.js 16 met TypeScript strict) | — |
| Vercel-hosting | ADR-014 (Hosting: Vercel) | een langlevend serverproces |
| CSS Modules | ADR-015 (Styling: CSS Modules over het overgenomen design system) | Tailwind |
| `useReducer` + dispatch-context | ADR-018 (Sessiestate: één reducer, beurtstatus als discriminated union) | een state-managementbibliotheek |
| Gemini voor chat en correctie | De provider stond vooraf vast. De chat draait op `gemini-3.1-flash-lite`, op prijs gekozen zonder vergelijking (ADR-003, Gemini `flash-lite` als model, gekozen op prijs). De correctie draait op `gemini-helium` met `thinking_level: "low"`, gekozen op kwaliteit na een vergelijking; `low` houdt hem binnen de time-out van 10 s (ADR-035, De corrector draait op Helium met weinig denken) | voor de chat: andere modellen niet vergeleken; voor de correctie: flash-lite (miste echte fouten of legde ze verkeerd om uit), `gemini-3.5-flash-lite` (miste een echte fout; terugvaloptie als Helium te duur blijkt), Helium met standaard thinking (te traag) |
| Azure TTS als standaard | ADR-020 (TTS-providers en stemmen) | — |
| Native Web Speech als standaard-STT | ADR-009 (STT: providerkeuze en configuratie) | Google Cloud STT en Azure STT, uitgesloten in de spike (ADR-009, Voorgeschiedenis) |
| Geen persistentie van gesprekken | PDR-002 (Geen persistentie) | gesprekken opslaan |
| Convex voor de links en de tellingen | ADR-033: gebruikers met eigen instellingen zijn later denkbaar (PDR-022) | Upstash Redis, kleiner, voor alleen codes en tellers |

## 9. Beveiligingsprincipes en waar ze leven

| Principe | Implementatie |
|---|---|
| Een key van een leverancier bereikt de client nooit | keys worden alleen in servercode gelezen; de browser krijgt aangemaakte tokens |
| Foutdetails van providers blijven uit responses | de routes loggen het detail en geven een algemene melding terug |
| De mock-chat- en -evaluatieroutes kunnen in productie niet antwoorden | ze geven 404 tenzij `NODE_ENV` `development` is. De TTS-mock is een vlag in de browser zonder zo'n poort (zie sectie 5) |
| Waarden die in een system prompt terechtkomen zijn begrensd | `language` en `level` zijn zod-enums in het requestschema |
| De omvang van invoer en uitvoer is begrensd | de chatinvoer en de tekst die naar TTS gaat hebben lengtelimieten in hun zod-schema's; het antwoord van Gemini heeft `max_output_tokens`, en een ElevenLabs-sessie duurt hooguit 120 s |
| Een verlaten request stopt de call naar de leverancier | het requestsignaal van de route wordt doorgegeven aan de Gemini- en TTS-calls |
| Een betaalde call bereikt de leverancier alleen met een geldige link en binnen de limieten | de check in Convex vóór elke call: N calls per route per dag per link, op de openbare link ook per bezoeker, en per gesprek K beurten en een maximale leeftijd; een weigering telt niet mee (ADR-033) |
| Een check die niet lukt, laat niet door | een ontbrekende env var of een onbereikbare Convex geeft 500, nooit een doorgelaten call (`src/lib/access/check-access.ts`) |
| De check is niet zonder geheim aan te roepen | `check` eist `CONVEX_CHECK_SECRET` als argument en vergelijkt het in constante tijd; de beheerfuncties van Convex zijn internal (ADR-033) |
| Een IP-adres verlaat onze server niet | alleen een HMAC ervan gaat naar Convex; die bewaart Convex alleen voor een link met een limiet per bezoeker, tot de cron job hem 's nachts verwijdert (ADR-033) |

## 10. Hoe dit document verandert

Eerst de beslissing (een record: een ADR, PDR of HDR), dan de aanpassing van dit document, en
de mens krijgt te horen wat er veranderd is en wordt om een check gevraagd. Feiten die snel
bewegen (versies van dependencies, aantallen regels, de lijst met providers) worden uit de code
gemeten en hier niet bewaard. Secties zonder beslissing erachter zeggen dat. Een eerlijk gat is
beter dan plausibele opvulling.

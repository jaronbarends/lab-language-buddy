# State machine en providers

- **Eén session reducer** (`session-reducer.ts`). Beurtstatussen zijn een discriminated union
  die per state data meedraagt. Voeg een state toe door de union uit te breiden, niet door een
  vlag toe te voegen.
- **Providers vallen onder een registry in `index.ts`** (`tts/`, `stt/`). Een provider is één
  module; wisselen is een env var en verder niets. Een onbekende waarde gooit en noemt de
  geldige namen; er is nooit een fallback, zodat een typfout niet stilletjes een andere
  provider kiest.
- **TTS** (`TTS_PROVIDER`, server-side): elke provider geeft MP3-bytes terug. Stemtabellen
  staan in elke providermodule zelf, niet in de gedeelde taalregistry.
- **STT** (`NEXT_PUBLIC_STT_PROVIDER`, in de browser gelezen, dus het moet een `NEXT_PUBLIC_`-literal
  zijn, gelezen als `process.env.NEXT_PUBLIC_...`). Alleen live streaming. Deepgram en
  ElevenLabs worden door de browser rechtstreeks aangeroepen met een kortlevend token uit onze
  eigen route; aan onze kant is er geen WebSocket-server. Een kortlevend Deepgram-token gebruikt
  het WebSocket-subprotocol `Bearer`, niet `token`. De tokenroute van de provider die niet gekozen
  is, geeft 404.
- **Toegang** (`access/`, ADR-033, Elke betaalde route controleert en telt de link vóór de
  leverancier). Elke betaalde route roept `checkAccess` aan, of
  `checkConversationAccess` als hij een gesprekstoken krijgt, vóór er iets naar een leverancier
  gaat. Een nieuwe betaalde route doet dat ook en krijgt een eigen naam in `paidRouteValidator`
  (`convex/validators.ts`). Een check die niet lukt, wordt 500 en laat nooit door.
- **Teksten voor een gast** (`refusal-notices.ts`, PDR-023, Wat een gast ziet zonder toegang,
  boven de limiet of na K beurten): letterlijk die van Jarón, met hoofdletters en leestekens. Een
  nieuwe reden in `RefusalSchema` geeft een compileerfout tot `getRefusalNotice` er een tekst voor
  heeft; verzin die tekst niet, maar leg hem voor.
- **API-keys zijn alleen voor de server.** Zet er nooit een in een `NEXT_PUBLIC_`-variabele.
- Een nieuwe provider is pas af als hij in `.env.example`, de README-tabel en
  een record in het grootboek staat.

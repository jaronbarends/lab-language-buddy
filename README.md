# Language buddy

A web app for practising spoken conversation in a foreign language against an AI
persona. You pick a language and a CEFR level, hold a multi-turn spoken conversation,
and get feedback on how you did.

## Why this repo exists

This repo has two aims, and the first carries the second.

1. **An app I use myself.** A live spoken conversation with an AI persona, in the language
   and level I pick, with a short correction after every turn. It has to be reliable enough
   for daily use, on an iPhone first.
2. **An experiment in how to work with an AI that writes most of the code.** The written
   brief, the review conversation, the decision ledger in `docs/grootboek/` and the checks
   are the real input. What's being tried is the *workflow*: how well a fairly involved app
   can be scoped, staged and reviewed when someone else writes the code.

It started as a from-scratch rebuild of an earlier Language Buddy app. No code was carried
over, and that app is no longer a source for this one (see PDR-001).

## Who it is for and what it aims at

- **Type:** personal tool and learning project: one main user plus invited guests, no
  accounts, no stored conversations.
- **What:** a spoken-conversation practice app: a live conversation with an AI persona
  in the language and CEFR level you pick, and a short correction of every turn you speak.
- **For whom:** for its builder, as a tool for practising a language, and for guests
  with an invitation link, such as visitors of the builder's portfolio. Each link has its own
  daily limits (ADR-033).
- **Ambition:** a working app reliable enough for daily use, on an iPhone first, and an
  experiment in having an AI agent write the code. Guests now get in without an account,
  through invitation links (PDR-022). This codebase stays the base: guest access fitted in as an
  addition, without restructuring, and that is worth revisiting when a change no longer does. The
  bar stays where it is for now: checks run on every pull request (HDR-003), development and
  production have separate Convex deployments, and there is no staging. A test suite for `src/`
  is the next step up (JNL-004, K1).

## Stack and fixed constraints

These were specified up front and are not open questions:

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript |
| Conversation AI | Google Gemini (`@google/genai`) |
| Speech-to-text | **Live streaming**, not record-then-transcribe: the browser's native `SpeechRecognition` by default, Deepgram `nova-2` and ElevenLabs Scribe v2 Realtime as the alternatives, chosen by env var |
| Text-to-speech | Behind a provider abstraction, selected by env var. Azure AI Speech is the default; Google and ElevenLabs are implemented too, so the abstraction is actually exercised |
| Live STT architecture (Deepgram, ElevenLabs) | Browser connects to the vendor's WebSocket **directly**, with a short-lived token minted by one of our own REST routes — no WebSocket server on our side |
| Persistence | No conversations are stored; session state is in memory. Convex holds the invitation links and their daily usage counts |

**Safari on iPhone is a hard requirement, not a nice-to-have.** An earlier spike turned up
several Safari-only failures that never show up in desktop Chrome. Anything touching audio,
recording or layout needs testing on a real device, not just reasoning from the spec.

Everything else — styling approach, state management, component structure — was the
agent's call. Hosting is Vercel. The reasons behind these choices are in the decision
records under [`docs/grootboek/`](docs/grootboek/).

## Repository layout

```
.
├── src/                    the app
│   ├── app/                routes, layout, global CSS
│   ├── components/         screens and UI, CSS Modules alongside
│   ├── hooks/              session context, effect drivers
│   └── lib/                state machine, registries, pure helpers
├── spikes/ai-voice-demo/   reference spike — separate app, excluded from lint/typecheck
├── docs/                   plan, decision records, code-architecture doctrine and register;
│                           start at docs/index.yml
├── scripts/                the docs:* and register:* tooling, with node:test tests
├── resources/              reference screenshots
├── public/                 static assets
├── .claude/                agent rules, hooks, skills and agents for working in this repo
├── .github/workflows/      CI: the checks below, on every pull request
└── .husky/                 pre-commit hook (syncs the code-architecture register)
```

`spikes/ai-voice-demo/findings.md` (written in Dutch) is the most valuable document in the
repo. It records the provider comparison and the non-obvious bugs already paid for: Google
and Azure speech-to-text failing silently on Safari recordings, Safari's recording format,
Safari's audio-playback unlock, Deepgram's short-lived tokens needing a different
WebSocket auth scheme than the permanent API key, and a stale-closure bug in turn
tracking. Read it before touching the voice code.

## Getting started

Needs Node 20.9 or newer (Next 16's minimum; CI runs Node 22).

```bash
npm install
npm run dev
```

Then open http://localhost:3000. If that port is already taken — the spike in
`spikes/ai-voice-demo` is a separate app with its own dev server — Next picks the next
free one and prints it; use that port below too.

### Environment variables

Copy `.env.example` to `.env.local` in the repo root and fill it in; `.env.example` has the
full explanation of every variable. The gist (without the mocks below, the chat needs
`GEMINI_API_KEY`):

```
GEMINI_API_KEY=
NEXT_PUBLIC_STT_PROVIDER=native  # native | deepgram | elevenlabs
DEEPGRAM_API_KEY=          # only for deepgram; needs a Member-role key, a viewer key gets 403 on /auth/grant
TTS_PROVIDER=azure         # azure | google | elevenlabs
AZURE_SPEECH_API_KEY=
AZURE_SPEECH_REGION=
GOOGLE_CLOUD_API_KEY=
ELEVENLABS_API_KEY=         # for TTS_PROVIDER=elevenlabs and for NEXT_PUBLIC_STT_PROVIDER=elevenlabs
NEXT_PUBLIC_USE_MOCK_CHAT=false  # true: canned replies and corrections, no Gemini call (next dev only)
NEXT_PUBLIC_USE_MOCK_TTS=false   # true: the AI turn is "spoken" by a timer, no TTS call
CONVEX_URL=                 # the Convex deployment with the invitation links and counts (server-only)
CONVEX_CHECK_SECRET=        # the same value is set in that Convex deployment
VISITOR_HASH_SECRET=        # HMAC key of the visitor key for the limit per visitor
CONVERSATION_TOKEN_SECRET=  # HMAC key of the signed conversation token
```

Every paid route needs the `link_code` cookie, also locally: open `/i/<code>` once with a link
from the Convex dev deployment.

### Managing invitation links

Links live in Convex and are managed with the internal functions in `convex/links.ts` and
`convex/usage.ts`. Run them from the Convex dashboard (Functions → pick the function → Run
function), or with `npx convex run <function> '<json>'`, adding `--prod` for production. There is
no admin screen in the app (ADR-033).

- **Create a link:** `links:createLink`, for example
  `{ "label": "User X", "dailyLimit": 30, "conversationTurnLimit": 30 }`. Leave out `code`
  to get a random 22-character code, as a personal link should have. Leave out
  `visitorDailyLimit` unless the link is public. The function returns the code; the link is
  `https://<domain>/i/<code>`.
- **Switch a link off or on:** `links:setLinkActive` with
  `{ "code": "...", "linkIsActive": false }`. It takes effect at the next call.
- **See the usage:** `usage:listUsage` with `{ "day": "YYYY-MM-DD" }` gives the calls per link
  and route on that day. The counts per link are kept; the counts per visitor are deleted every
  night.

Every active link can use its daily limit on every paid route, and the vendors' free credit (the
ElevenLabs STT credit in particular) is shared by all links.

### Testing on an iPhone

`getUserMedia` refuses to run without HTTPS, so a tunnel is required:

```bash
npx ngrok http 3000
```

Open the HTTPS URL on the phone. `next.config.ts` already allows `*.ngrok-free.app` and
`*.ngrok-free.dev` (ngrok's fixed free domains) as dev origins; without that, Next blocks the
request.

### Checks

The same list runs in CI on every pull request (`.github/workflows/checks.yml`):

```bash
npm install                             # first: without node_modules, npx would fetch other versions
npm run lint
npm run typegen && npm run typecheck    # typegen first — v16 generates route types
npm run docs:check                      # drift between docs and repo
npm run test:scripts                    # tests of the scripts that rewrite documents
npm run register:check                  # code-architecture register has not drifted
npm run build
```

## Build stages

Built in reviewable stages, one branch each, with a check-in between.

- [x] **1 — Static screens, mocked data.** Every screen and turn state reachable with no
      network, API keys or microphone.
- [x] **2 — Gemini conversation.** `/api/chat`, multi-turn via `previous_interaction_id`.
- [x] **3 — Deepgram live STT and TTS.** Live interim/final transcript, spoken replies,
      word highlighting synced to playback.
- [x] **4 — Evaluation.** A short correction of every user turn, from its own Gemini
      call, attached to the user's bubble.

## Planning and decisions

Decisions and their reasoning are kept as numbered records in [`docs/grootboek/`](docs/grootboek/),
found through the registers in `docs/grootboek/registers/`. A record is updated in the same
commit as the code change that invalidates it, so the two never disagree for longer than
one commit.

Read the relevant record before changing anything structural — several things that look
arbitrary (no Stop button, `editing` as its own state, the live transcript living outside
the thread) are deliberate and the reasoning is recorded there.

Working agreements for contributors and AI agents (branches, commits, hooks, the subagent
working model) are in [`CLAUDE.md`](CLAUDE.md); `docs/index.yml` is the table of contents
for everything under `docs/`.

As of 20-10-2026, we're using Arc with a Grootboek for keeping track of planning and decisions. [Principles described here](https://claude.ai/artifact/HvsnLkFpHyWXknynSejorb) (private link, for my own reference only)
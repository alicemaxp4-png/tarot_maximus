# AI Tarot Reader

A mobile-first, no-login tarot reading web app that draws real cards from a full 78-card deck and generates a personal, AI-written interpretation for each reading.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/tarot-reader run dev` — run the frontend (normally managed by the `artifacts/tarot-reader: web` workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/scripts run generate-tarot-deck` — regenerate `artifacts/tarot-reader/src/data/cards.json` from the deck-generation script
- No database is used — this app has no persistence or accounts.
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY` — provisioned via the Replit OpenAI AI integration (no user-supplied API key)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend artifact `tarot-reader`: React + Vite, wouter routing, TanStack Query, Tailwind v4, shadcn/ui, framer-motion for card shuffle/flip animations
- API: Express 5 (`artifacts/api-server`)
- AI: OpenAI via Replit AI Integrations (`@workspace/integrations-openai-ai-server`), no direct API key handling
- Validation: Zod (`zod/v4`)
- API codegen: Orval (from OpenAPI spec)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract; only endpoint is `POST /api/readings/interpret`
- `artifacts/api-server/src/routes/readings.ts` — builds the AI prompt (constrained to only use supplied card meanings) and calls OpenAI
- `artifacts/tarot-reader/src/data/cards.ts` / `cards.json` — full static 78-card deck (22 Major + 56 Minor Arcana) with original upright/reversed keywords and summaries, plus `drawCards()`/`meaningFor()` helpers
- `scripts/src/generate-tarot-deck.mjs` — one-off generator that produced `cards.json` (Major Arcana hand-curated, Minor Arcana templated by suit/rank)
- `artifacts/tarot-reader/src/components/TarotCard.tsx` — the card visual (CSS/icon-based face, 3D flip animation, upright/reversed badge)
- `artifacts/tarot-reader/src/pages/` — Home, ReadingDay, ReadingQuestion, and the past-present-future reading pages

## Architecture decisions

- No unique card illustrations were generated for all 78 cards; card faces use a systematic CSS/typography/icon treatment (suit icon, ornamental border, gold linework) instead, kept consistent across the deck.
- Card drawing (shuffle, uniqueness, orientation) happens entirely client-side in `cards.ts`; the server only receives the already-drawn cards and their canonical meanings, and is instructed to interpret using only that supplied text (no invented symbolism).
- No database — reading state lives only in frontend component state for the duration of a session.

## Product

Three reading types, each drawing real cards with a shuffle/flip animation and an AI-generated reflective interpretation:
- Card of the Day — single card draw
- Ask a Question — free-text question, 3-card past/present/future spread
- Life Energy Spread — general 3-card past/present/future spread, no question

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After editing frontend deps/animation libs, if you see "Invalid hook call" from framer-motion in the browser console, clear `artifacts/tarot-reader/node_modules/.vite` and restart the `artifacts/tarot-reader: web` workflow — it's a stale Vite dep pre-bundle, not a real duplicate-React issue.
- Workflows for this project are the artifact-managed ones (`artifacts/api-server: API Server`, `artifacts/tarot-reader: web`) — don't hand-create separate "API Server" / frontend workflows with `configureWorkflow`, they'll be missing the artifact's injected `PORT`/`BASE_PATH` env vars and fail to start.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

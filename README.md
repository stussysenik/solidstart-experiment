# SolidGen — Zero-State AI App Spawner

A SolidStart app that streams structured UI from an LLM and assembles it into a live canvas at runtime. Describe an internal tool in plain language; get a working dashboard, form, chart, or log view — no code, no deploy.

## What it does

Three brutalist-terminal panels:

1. **Intent Engine** — a prompt bar. Type a description of the tool you need, or click an example.
2. **Generative Canvas** — the AI streams back typed UI nodes (metric, stat grid, form, chart, data table, log). Each renders live into a card. Click **#refine** on any card to morph it.
3. **Real-Time Telemetry** — DOM paints, node count, stream time, token estimate.

Powered by **Cerebras** (OpenAI-compatible `/v1/chat/completions` with `json_schema` structured output, SSE streaming). No simulation.

## Stack

- SolidStart 1.3 + SolidJS fine-grained reactivity
- Tailwind v4 (`@theme` tokens) + Biome (lint/format)
- Drizzle ORM + libsql (local SQLite by default; Turso-ready)
- Session auth (scrypt password hash, httpOnly cookie)
- Multi-tenant: orgs → users → spawns
- Stripe billing (checkout, webhooks, usage metering, plan sync)

## Setup

```bash
pnpm install
cp .env.example .env      # fill in at least CEREBRAS_API_KEY
pnpm db:init              # create the local SQLite schema
pnpm dev                  # http://localhost:3000
```

### Required env

| Var | Notes |
| --- | --- |
| `CEREBRAS_API_KEY` | **Required** — without it the spawn endpoint returns 503. |
| `CEREBRAS_BASE_URL` | Defaults to `https://api.cerebras.ai/v1`. |
| `CEREBRAS_MODEL` | Defaults to `Qwen/Qwen3-235B-A22B-Instruct-2507`. |
| `DATABASE_URL` | Defaults to `file:./local.db`. |
| `AUTH_SECRET` | 32-char random string. |
| `STRIPE_*` | Optional — billing routes gracefully no-op without them. |

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build (vinxi) |
| `pnpm start` | Run production build |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | Biome check |
| `pnpm db:init` | Apply schema to local DB |

## Architecture

```
src/
  app.tsx              root layout (MetaProvider + FileRoutes)
  middleware.ts        injects session user into event.locals
  routes/
    index.tsx          three-panel canvas + streaming orchestrator
    api/spawn.ts       NDJSON stream endpoint (auth + quota gated)
    api/stripe/*       checkout session + webhook
  lib/
    ai/cerebras.ts     streamLayout() async generator (SSE → nodes)
    ai/types.ts        Zod schemas: UIEntity, SpawnResponse
    store/canvas.ts    flat entity store, immutable produce() updates
    store/telemetry.ts timing + count signals
    components/        registry maps EntityType → brutalist component
    db/schema.ts       orgs, users, sessions, spawns, usage_events
    billing/           Stripe plans, checkout, webhooks, quota
    auth/              scrypt password, session cookies
```

UI is data-oriented: the AI returns a typed node stream; a pure render registry maps each `type` to a component. No hidden state in components — `UI = f(state)`.

## Design

Pure black, monospace, green accent, CRT scanlines, sharp edges. Built to match a brutalist terminal aesthetic — no SaaS polish.

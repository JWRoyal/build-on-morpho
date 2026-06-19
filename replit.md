# BuildOnMorpho

A showcase web app for Morpho protocol integration templates — live markets dashboard with real on-chain data and browsable code for 5 developer starter templates.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/build-on-morpho run dev` — run the frontend (port 24754)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (artifact: `api-server`, path: `/api`)
- Frontend: React + Vite + shadcn/ui + Tailwind (artifact: `build-on-morpho`, path: `/`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `artifacts/api-server/src/routes/morpho.ts` — Morpho GraphQL proxy routes
- `artifacts/api-server/src/routes/templates.ts` — static template definitions (5 templates)
- `artifacts/build-on-morpho/src/pages/` — frontend pages (home, dashboard, templates, template detail)

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → Zod schemas + React Query hooks
- No database: all data is live from `https://api.morpho.org/graphql` (proxied by API server) or hardcoded template definitions
- Morpho GraphQL API uses `marketId` + `chain { id }` (not `uniqueKey` / `morphoBlue.chain.id` — the old deprecated schema)
- `chainId` must be omitted (not sent as `null`) in query params — `zod.coerce.number()` rejects the string `"null"`
- All API proxy routes live under `/api` — requests go through the shared Replit proxy, never direct to port 8080

## Product

- **Landing page**: hero + live protocol stats (TVL, markets, chains)
- **Dashboard** (`/dashboard`): live Morpho markets table (448+ markets, sorted by TVL/APY/utilization, filterable by chain), wallet position lookup
- **Templates** (`/templates`): grid of 5 developer starter templates with difficulty badges
- **Template detail** (`/templates/:slug`): README rendered with react-markdown + tabbed code file browser

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Morpho GraphQL API deprecated `uniqueKey` (use `marketId`) and `morphoBlue.chain.id` (use `chain.id`) — removal date 2026-06-24
- The avg APY stat can look inflated (5000%+) because outlier markets (e.g. HERMES/USDC) skew the average — this is real data
- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change before editing frontend

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

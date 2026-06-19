# BuildOnMorpho

> **The developer's shortcut to building on Morpho Protocol.**

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-24-339933.svg)](https://nodejs.org)
[![pnpm](https://img.shields.io/badge/pnpm-workspace-f69220.svg)](https://pnpm.io)

BuildOnMorpho is an **open-source developer toolkit** that puts the Morpho Protocol ecosystem at your fingertips. Explore live on-chain market data, understand how the protocol works end-to-end, and bootstrap your own Morpho-powered application from a set of battle-tested starter templates — all in one place.

> **⚠️ Disclaimer:** BuildOnMorpho is an independent community project and is **not affiliated with, endorsed by, or associated with Morpho Labs or the Morpho Protocol**. All market data is sourced from the public Morpho GraphQL API. Use at your own discretion.

---

## What's Inside

### 📊 Live Markets Dashboard
Real-time data across 400+ Morpho markets on Ethereum, Base, Arbitrum, Polygon, and Optimism — updated every 30 seconds without a page reload. Filter by chain, sort by TVL, APY or utilization, and search by token symbol.

### 🔍 Wallet Position Lookup
Enter any Ethereum address and instantly surface all active supply, borrow, and collateral positions with health factors.

### 🧩 5 Production-Ready Templates
Each template comes with a full README and browsable source code — from a simple frontend dashboard to a fully automated liquidation bot.

### 🔌 Contract-First API
An Express 5 proxy server with a typed OpenAPI spec that generates React Query hooks and Zod-validated schemas via Orval codegen. The entire data contract lives in one place.

---

## Templates

| Template | Category | Difficulty | Est. Time |
|---|---|---|---|
| **Simple Dashboard** | Frontend | 🟢 Beginner | 1 hour |
| **SDK Cookbook** | Backend | 🟡 Intermediate | 30 min |
| **TypeScript API Wrapper** | Backend | 🟡 Intermediate | 1 hour |
| **Liquidation Bot** | Infrastructure | 🔴 Advanced | 3 hours |
| **Market Risk Scanner** | Analytics | 🔴 Advanced | 2 hours |

---

## Quick Start

**Prerequisites:** [Node.js](https://nodejs.org) 20+ and [pnpm](https://pnpm.io) 9+

```bash
git clone https://github.com/JWRoyal/build-on-morpho.git
cd build-on-morpho
pnpm install
```

Start the API server and frontend in two separate terminals:

```bash
# Terminal 1 — API server
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend
pnpm --filter @workspace/build-on-morpho run dev
```

Then open [http://localhost:24754](http://localhost:24754).

**Environment variables**

| Variable | Description | Required |
|---|---|---|
| `SESSION_SECRET` | Secret used for session signing | ✅ Yes |

---

## Architecture

The project is a **pnpm monorepo** with a clean separation between the frontend, API server, and shared libraries.

```
build-on-morpho/
├── artifacts/
│   ├── api-server/          # Express 5 API + Morpho GraphQL proxy
│   └── build-on-morpho/     # React + Vite frontend
├── lib/
│   ├── api-spec/            # OpenAPI 3.0 spec — the contract source of truth
│   ├── api-zod/             # Generated Zod schemas
│   └── api-client-react/    # Generated React Query hooks
└── scripts/                 # Utility scripts
```

### Data Flow

```
Browser
  └─▶ React Query hook (generated from OpenAPI spec)
        └─▶ GET /api/morpho/markets
              └─▶ Express route
                    └─▶ POST https://api.morpho.org/graphql
                          └─▶ Validated + typed JSON response
```

The API server acts as a typed proxy — it forwards queries to the Morpho GraphQL API, validates responses with Zod, and returns clean JSON to the frontend. The client never touches the GraphQL API directly.

### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, shadcn/ui |
| API | Express 5, TypeScript 5.9, Node.js 24 |
| Validation | Zod v4 |
| Codegen | Orval (OpenAPI → React Query + Zod) |
| Workspace | pnpm workspaces |
| Build | esbuild (server), Vite (client) |

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/morpho/markets` | List all markets — filter by `chainId`, sort by `orderBy` |
| `GET` | `/api/morpho/markets/stats` | Aggregate protocol stats: TVL, borrow volume, chain breakdown |
| `GET` | `/api/morpho/positions/:address` | Active positions for an Ethereum address |
| `GET` | `/api/templates` | List all developer templates |
| `GET` | `/api/templates/:slug` | Template detail — README + source files |
| `GET` | `/api/healthz` | Health check |

---

## Development

### Regenerate API client (after editing the OpenAPI spec)

```bash
pnpm --filter @workspace/api-spec run codegen
```

### Typecheck

```bash
pnpm run typecheck
```

### Build

```bash
pnpm run build
```

---

## Contributing

Contributions are welcome — new templates especially appreciated.

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Ensure `pnpm run typecheck` passes
4. Open a pull request

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

## Links

- [Morpho Protocol](https://morpho.org)
- [Morpho Docs](https://docs.morpho.org)
- [Morpho GraphQL API](https://api.morpho.org/graphql)
- [Morpho SDK on GitHub](https://github.com/morpho-org/morpho-ts)

---

*BuildOnMorpho is an independent community project, not affiliated with Morpho Labs.*

# BuildOnMorpho

> The fastest way for developers to build on Morpho protocol.

**BuildOnMorpho** is an open-source developer toolkit and showcase app for the [Morpho Protocol](https://morpho.org). It provides a live markets dashboard powered by real-time data from the Morpho GraphQL API, plus five production-ready integration templates to jump-start your own Morpho-powered application.

---

## ✨ Features

- **Live Markets Dashboard** — Real-time data for 400+ Morpho markets across Ethereum, Base, Arbitrum, Polygon, and Optimism. Filter by chain, sort by TVL / APY / utilization, and search by token symbol.
- **Wallet Position Lookup** — Enter any Ethereum address to inspect its active supply, borrow, and collateral positions with health factors.
- **5 Developer Templates** — Browsable source code and README for each template, ranging from beginner to advanced.
- **Auto-refresh** — Dashboard data refreshes every 30 seconds without a page reload.
- **Contract-first API** — OpenAPI spec → Orval codegen → typed React Query hooks and Zod-validated schemas.

---

## 🗂 Templates

| Template | Category | Difficulty | Time |
|---|---|---|---|
| **Simple Dashboard** | Frontend | Beginner | 1 hour |
| **SDK Cookbook** | Backend | Intermediate | 30 min |
| **TypeScript API Wrapper** | Backend | Intermediate | 1 hour |
| **Liquidation Bot** | Infrastructure | Advanced | 3 hours |
| **Market Risk Scanner** | Analytics | Advanced | 2 hours |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org) 20+
- [pnpm](https://pnpm.io) 9+

### Installation

```bash
git clone https://github.com/your-org/build-on-morpho.git
cd build-on-morpho
pnpm install
```

### Development

Run the API server and frontend in two separate terminals:

```bash
# Terminal 1 — API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend (port 24754)
pnpm --filter @workspace/build-on-morpho run dev
```

Then open [http://localhost:24754](http://localhost:24754).

### Environment Variables

| Variable | Description | Required |
|---|---|---|
| `SESSION_SECRET` | Secret for session signing | Yes |

---

## 🏗 Architecture

```
build-on-morpho/
├── artifacts/
│   ├── api-server/          # Express 5 API + Morpho GraphQL proxy
│   └── build-on-morpho/     # React + Vite frontend
├── lib/
│   ├── api-spec/            # OpenAPI 3.0 specification (source of truth)
│   ├── api-zod/             # Generated Zod schemas
│   └── api-client-react/    # Generated React Query hooks
└── scripts/                 # Utility scripts
```

### Data Flow

```
Browser
  └─▶ React Query hook (generated)
        └─▶ GET /api/morpho/markets
              └─▶ Express route
                    └─▶ POST https://api.morpho.org/graphql
```

The API server acts as a proxy — it forwards queries to the Morpho GraphQL API, validates/transforms the response against Zod schemas, and returns clean typed JSON to the frontend.

### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, shadcn/ui |
| API | Express 5, TypeScript 5.9, Node.js 24 |
| Validation | Zod v4, drizzle-zod |
| Codegen | Orval (OpenAPI → React Query + Zod) |
| Workspace | pnpm workspaces |
| Build | esbuild (server), Vite (client) |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/morpho/markets` | List all markets (filter by `chainId`, sort by `orderBy`) |
| `GET` | `/api/morpho/markets/stats` | Aggregate protocol stats (TVL, borrow, chain breakdown) |
| `GET` | `/api/morpho/positions/:address` | Active positions for an Ethereum address |
| `GET` | `/api/templates` | List all developer templates |
| `GET` | `/api/templates/:slug` | Get template detail (README + source files) |
| `GET` | `/api/healthz` | Health check |

---

## 🧑‍💻 Development

### Code Generation

After changing the OpenAPI spec in `lib/api-spec/openapi.yaml`, regenerate client code:

```bash
pnpm --filter @workspace/api-spec run codegen
```

### Type Checking

```bash
pnpm run typecheck
```

### Build

```bash
pnpm run build
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Make your changes and ensure `pnpm run typecheck` passes
4. Open a pull request

All contributions welcome — new templates especially appreciated!

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

## 🔗 Links

- [Morpho Protocol](https://morpho.org)
- [Morpho Docs](https://docs.morpho.org)
- [Morpho GraphQL API](https://api.morpho.org/graphql)
- [Morpho SDK](https://github.com/morpho-org/morpho-ts)

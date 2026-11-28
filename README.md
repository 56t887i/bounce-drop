# BOUNCE DROP

An original CS2-inspired case-opening game prototype with a custom visual identity.

## Current foundation

- Next.js App Router + TypeScript
- Responsive client experience
- Curated CS2 item catalogue with external image enrichment and local fallback
- Server-side case, upgrade, and contract result selection using Node's cryptographic random generator
- Virtual-only game economy: no deposits, cashouts, trading, or real-money value

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Item imagery

The catalogue attempts to enrich the curated item list using the public [ByMykel CS2 item dataset](https://github.com/ByMykel/CSGO-API). If that source is unavailable, the interface falls back to local item metadata. Counter-Strike 2 and its artwork are owned by Valve and their respective rights holders. BOUNCE DROP is an independent fan project and is not affiliated with or endorsed by Valve.

## Important prototype note

The server chooses case, upgrade, and contract outcomes, but account balances and inventory are currently demo state in the browser. Before any public launch, user accounts, balances, inventory, transaction history, rate limits, and anti-abuse checks must be moved to persistent server-side storage. All items and coins remain fictional game data.

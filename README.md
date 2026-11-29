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


## Yandex ID sign-in

The app supports Yandex ID OAuth sign-in. Configure these server-only environment variables before enabling it:

- `YANDEX_CLIENT_ID` — OAuth application ID from Yandex OAuth
- `YANDEX_CLIENT_SECRET` — OAuth application secret (never expose it in client code)
- `YANDEX_REDIRECT_URI` — exact callback URL registered in Yandex OAuth, ending in `/api/auth/yandex/callback`
- `AUTH_SECRET` — long random secret used to sign the application session cookie

Request only the Yandex ID profile and avatar scopes. The app identifies accounts by Yandex stable user ID. Until a database is configured, game progress remains browser-local and is separated by Yandex account on that browser; it is not yet synced across devices.


## Cloud saves and balance leaderboard

Cloud progress and the public top-50 balance leaderboard use Supabase.

1. Create a Supabase project.
2. Run the SQL in `supabase/schema.sql` in the Supabase SQL Editor.
3. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the deployment environment. Keep the service-role key server-only.
4. Redeploy the app. Signed-in Yandex ID players will load and sync their balance, inventory, history, and farm progress. Guest saves remain in the current browser.
5. The **Топ игроков** page lists the 50 highest saved virtual balances.

The current game actions still update the browser state and then sync a validated snapshot to the server. This is cloud persistence, not yet a tamper-proof economy: before a competitive public launch, case opening, selling, upgrades, contracts, and balance changes should become atomic server-side transactions. The leaderboard reflects saved balances from signed-in accounts only.

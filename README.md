# FolkCompute

FolkCompute is under development. It is an app for donating idle computer power to real science, in the style of BOINC, on regular people's computers.

An optional reward for verified science credit may exist later. That reward is never sold and has no premine. This site does not state an amount or a price, and it is not an investment. Previous GreenWaveCoin tokens are being retired.

---

## Stack

- **Frontend:** React 19 + Tailwind CSS 4 + shadcn/ui (`client/src`; Vite root is `client/`)
- **Backend:** Express 4 + tRPC 11
- **Database:** MySQL (Drizzle ORM)
- **Auth:** OAuth 2.0

---

## Getting Started

```bash
pnpm install
pnpm db:push
pnpm dev
```

The dev server runs on `http://localhost:3000`.

`COORDINATOR_URL` (server) and `VITE_COORDINATOR_URL` (browser) are the only coordinator hosts the app will call. If either is unset, that side does not call a coordinator. The old GreenWaveCoin host is not used unless you put it in one of those variables. `LEGACY_TOKEN_ADDRESS` / `VITE_LEGACY_TOKEN_ADDRESS` can override the retiring token address shown in the client. The server has no price lookup.

Signup stores an email. A wallet is optional and, when present, must be `0x` plus 40 hex characters. Apply `drizzle/0005_optional_signup_wallet.sql` before relying on email-only signups against an existing database (`pnpm db:push` or your usual migration step).

---

## Hosting on Vercel

The Vite build is a static site (`dist/public`). It does not run Express by itself.

`vercel.json` rewrites every path except `/api` to `index.html`. `/api/*` is handled by the Node function in `api/[...path].ts`, which exports the same Express app as `pnpm start` (tRPC at `/api/trpc`, plus the OAuth and storage routes). The function does not run the coordinator refresh interval; that interval only runs under `pnpm start`.

The signup, dashboard, and auth routes need a database. Set `DATABASE_URL` (and `JWT_SECRET`, `OAUTH_SERVER_URL`, and `RESEND_API_KEY` when you use those features) on the Vercel project. Without `DATABASE_URL`, the page still loads and `/api/trpc` responds, but signup cannot be stored.

`pnpm dev` and `pnpm start` run the Express server locally and do not need the Vercel function.

---

## Project Structure

```
client/src/       ← The app Vite builds
server/           ← Express, tRPC, email
shared/           ← Brand name and legacy GreenWaveCoin addresses
```

The root `src/` tree is not part of the build and has been removed.

---

## License

MIT

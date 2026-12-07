# FolkCompute

FolkCompute (FLKC) is under development. It is a fair-launch token with zero premine. It is never sold. It is only earned for verified useful compute done on regular people's computers. Rewards are planned from verified BOINC science credit.

Previous GreenWaveCoin tokens are being retired. This site does not quote a price and does not offer a client download.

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

`COORDINATOR_URL` (server) and `VITE_COORDINATOR_URL` (browser) point the stats job and the browser at a coordinator. When either is unset, reads fall back to the legacy GreenWaveCoin API. Do not hardcode a host address in code.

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

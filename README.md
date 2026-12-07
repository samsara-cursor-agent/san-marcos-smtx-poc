# San Marcos SMTX PoC

Citizen-facing service-request form inspired by SMTX Connect. On submit it creates a
[Samsara Ground Intelligence watchpoint](https://developers.samsara.com/docs/ground-intelligence)
on **your** demo dashboard.

## Demo flow

1. Citizen submits Category → Type → Details → Location.
2. App maps the type to a Samsara `observationType` (unknown / custom → `other`).
3. Creates a watchpoint with `mode: justOnce`.
4. Citizen sees a thank-you + ticket number; you show the watchpoint in Ground Intelligence.

## Run locally

```bash
npm install
cp .env.example .env.local
# set SAMSARA_API_TOKEN=samsara_api_...
npm run dev
```

Open http://localhost:3000

Token scope needed: **Write Watchpoints** under Ground Intelligence.

## Watchpoint formatting

- **Title:** `SMTX | {Type}` (e.g. `SMTX | Litter Pickup`)
- **Note:** `{details} | {address} | {ticket}` (ticket is an 8xxx-style number)

## Package for demos

1. Put `SAMSARA_API_TOKEN` in `.env.local` (never commit it).
2. `npm run dev` before the meeting.
3. Open the form in one tab, Ground Intelligence on your dash in another.
4. Submit a report → refresh Monitors and open the new `SMTX | …` watchpoint.

Optional: `npm run build && npm start` for a production-mode local run.

## Out of scope

- Full ArcGIS map UI (lat/lon fields with San Marcos defaults instead)
- Photo upload to Samsara (filename logged only if attached)
- Multi-org / city dashboards

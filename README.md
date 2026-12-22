# SAN Dental

The site runs as a Node.js app on Render and stores click analytics and enquiries in PostgreSQL. It also syncs each enquiry to Google Sheets when the webhook is configured.

## Local development

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

For a production-like local run, configure the variables from `.env.example`, then run:

```sh
npm run migrate
npm run build
npm start
```

## Render setup

Create a Node web service from this repository and use:

- Build command: `npm ci && npm run build`
- Start command: `npm run migrate && npm start`
- Node version: 22.13 or newer

Set the following service environment variables in Render:

- `DATABASE_URL`: the internal connection URL of a PostgreSQL database in the same Render region
- `ADMIN_EMAIL`: the one email allowed into `/admin`
- `ADMIN_PASSWORD`: a unique admin password with at least 16 characters
- `ADMIN_SESSION_SECRET`: at least 32 random characters used to sign 12-hour admin sessions
- `GOOGLE_SHEETS_WEBHOOK_URL`: the deployed Apps Script web app URL
- `GOOGLE_SHEETS_SECRET`: the same secret configured in the Apps Script

Do not commit a real `.env` file or any production secrets. `.env.example` contains placeholders only.

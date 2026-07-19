# SafeLyf Project

Use this repository to run and edit the app locally, then publish changes back through db.

Any change pushed to the repo will also be reflected in the DB Builder.

## Prerequisites

1. Clone the repository using the project's Git URL.
2. Navigate to the project directory.
3. Install dependencies: `npm install`.
4. Install the DB CLI: `npm install -g db@latest`.

See the [DB CLI docs](https://docs.db.com/developers/references/cli/get-started/overview) if you want to run DB commands directly.

## Run Locally

Run the full local development environment from the project root:

```bash
db dev
```

`db dev` starts the local DB development backend and, when this app is configured for it, also starts the frontend dev server for you. Use the frontend URL printed by the command.

For example, when the DB project config includes a `serveCommand`, `db dev` can launch the frontend too:

```json5
{
  "site": {
    "serveCommand": "npm run dev"
  }
}
```

In a DB project this lives in `db/config.jsonc`.

## Run Only The Frontend

If you only want to work on the frontend against the hosted DB backend, run:

```bash
npm run dev
```

Open the local URL printed by Vite.

## Use The Hosted Backend

For frontend-only development, create or update `.env.local` in the project root:

```bash
VITE_DB_APP_ID=your_app_id
VITE_DB_APP_BASE_URL=https://your-app.db.app
```

`VITE_DB_APP_ID` identifies the DB app.

`VITE_DB_APP_BASE_URL` tells the DB Vite plugin where to send local `/api` requests. Point it at your deployed DB app URL when you want the local frontend to use the hosted backend.

When you use `db dev`, the command injects the local DB values for you, so `.env.local` is mainly needed for frontend-only workflows.

## Publish Your Changes

After pushing your changes to git, open the DB dashboard and publish the app:

```bash
db dashboard open
```

## Docs & Support

Documentation: [https://docs.db.com/Integrations/Using-GitHub](https://docs.db.com/Integrations/Using-GitHub)

DB CLI command reference: [https://docs.db.com/developers/references/cli/commands/introduction](https://docs.db.com/developers/references/cli/commands/introduction)

Support: [https://app.db.com/support](https://app.db.com/support)

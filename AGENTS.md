# AGENTS.md

## Project Context

This is a DB app repository. Treat it as user-owned application code, keep changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup, environment variables, and publish workflow.

## DB References

- CLI overview: https://docs.db.com/developers/references/cli/get-started/overview.md
- Agent skills: https://docs.db.com/developers/backend/overview/skills.md

If your agent supports Agent Skills, install or update DB skills before DB-specific work:

```bash
npx skills add db/skills
```

## Key Files

- `src/`: frontend application source.
- `src/api/appClient.js`: frontend DB SDK client.
- `vite.config.js`: Vite config and DB Vite plugin setup.
- `.env.local`: local-only environment values; never commit secrets.

## Working Notes

- Use `db dev` as the default local development command when you need the local DB backend. It can run the backend and frontend together.
- When docs or code mention the frontend being started automatically, that usually means the DB project config includes `site.serveCommand`, for example `"serveCommand": "npm run dev"` in `db/config.jsonc`.
- Use `npm run dev` only for frontend-only work against the hosted DB backend.
- Prefer the existing DB CLI workflow over adding new npm scripts for DB-specific tasks.
- Reuse the existing SDK client and Vite plugin patterns before adding new DB integration paths.
- Run the relevant checks from `package.json` before finishing code changes.

# Single-owner Sites edition

This directory contains the source of the hosted single-owner TME License Tracker. It uses ChatGPT sign-in, verifies the owner's identity on every API request, and stores the register in a private D1 database.

Use Node.js 24 or later for the included SQLite fixture tests.

```sh
cd hosting/sites
cp .openai/hosting.json.example .openai/hosting.json
node scripts/build.mjs
node test/worker.mjs
```

The build writes a Worker to `dist/server/index.js`. The tests use synthetic licenses in an in-memory SQLite database and need no credentials.

For a new private Sites deployment, set the actual project ID in the ignored `.openai/hosting.json`, bind D1 as `DB`, apply the migration in `drizzle/`, and set `TME_OWNER_EMAIL` in the hosting environment. Keep the deployment owner-only. The optional `TME_IMPORT_KEY` enables a one-time import from a prepared register. Supply it through hosting secrets only for the import and remove it afterward. The live register and its deployment settings are stored privately.

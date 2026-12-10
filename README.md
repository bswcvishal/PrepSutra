# PrepSutra

PrepSutra is an original, candidate-first exam-prep web application prototype for Indian competitive exams. It includes a discoverable exam catalogue, a personalised dashboard, a study planner, and a functional timed SSC CHSL practice experience built from the supplied practice material.

## Run locally

No installation is required. From this directory, run:

```powershell
npm.cmd run dev
```

Then open `http://localhost:4173`.

## Railway deployment

Railway detects the Node application automatically. The repository includes `railway.json`, which starts the server with `npm start` and health-checks `/`. Set a strong `AUTH_SECRET` in Railway before using the demo outside local development.

## Netlify deployment

`netlify.toml` publishes the site as a static web demo. On Netlify, sign-in and new demo accounts work entirely in the visitor's browser, while test progress stays in that browser. The demo credentials remain `demo@prepsutra.app` / `Password@123`. Use the Node server or a database-backed API before treating online accounts as production accounts.

## Notes

- Demo credentials: `demo@prepsutra.app` / `Password@123`.
- Accounts and completed test results are persisted by the local Node server in an ignored `data/` folder; passwords are stored as derived hashes, not plaintext. Saved exams and temporary UI state stay in browser storage.
- This is a local-development authentication system. Before deployment, replace the JSON data store and development secret with PostgreSQL and a secure production `AUTH_SECRET`.
- The product design and code are original. Testbook is used only as a high-level feature reference.
- `content/` contains an import reference for the supplied SSC CHSL material; the first interactive set is represented in `app.js`.

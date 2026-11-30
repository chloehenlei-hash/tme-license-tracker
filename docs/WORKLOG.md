# Worklog

## Current goal

Convert the TME register into an authenticated team application. The administrator can see all companies. Members can see and update only companies and sites assigned to them.

## Completed

- Reused the existing dashboard and renewal workflow in \`app/\`.
- Implemented SQLite storage, account sessions, scoped server-side permissions, and auditable changes in \`lib/\`.
- Added account and scope administration with \`bin/tracker\`.
- Imported all 45 sanitized records into the ignored local database. Reimporting added zero duplicates.
- Verified the HTTP authorization and renewal flow with \`ruby test/access_test.rb\` (4 tests, 86 assertions).
- Verified the browser sign-in and update flow with administrator and site-scoped fixtures.

## Current issue and next steps

The active GitHub CLI account owns the existing TME repositories. Publish this commit to a separate private repository and verify the remote commit contains only application code, docs and test fixtures. The local source HTML and SQLite database remain outside Git. Provision the real administrator and colleague accounts on the chosen runtime host when it is ready.

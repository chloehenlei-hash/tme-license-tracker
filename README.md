# TME License Tracker

An internal register for tracking license validity, renewal deadlines and follow-ups.

The [single-owner Sites edition](hosting/sites) is the source of the live owner-only tracker. That edition uses ChatGPT sign-in and private D1 storage.

The Ruby team edition below supports accounts scoped to companies and sites. It requires Ruby with WEBrick and OpenSSL, and a SQLite CLI with JSON output, JSON functions and SQL RETURNING support.

## Run locally

Use a terminal on the machine serving the register. Supply the actual administrator email in place of the example address.

\`\`\`sh
bin/tracker user-add admin@example.test admin "Register administrator"
bin/tracker serve
\`\`\`

Open http://127.0.0.1:4188. The terminal prompts for the password. With no imported records, the register is empty. With no access assignment, a member account sees an empty register.

The owner can load the sanitized register from the local HTML or a prepared private JSON file. The original Word file and the populated HTML stay outside Git.

\`\`\`sh
bin/tracker import-word /private/path/to/license-tracker.html
\`\`\`

The import uses source row identifiers and reports how many records were added or already present. It preserves archived records and original notes. Run the command against the private host database where the data belongs.

## Assign colleague access

\`\`\`sh
bin/tracker user-add colleague@example.test member "Colleague name"
bin/tracker scopes
bin/tracker grant colleague@example.test "Example Company"
bin/tracker grant colleague@example.test "Another Company" "Example Site"
\`\`\`

Without a site argument the grant covers the whole company. With a site argument it covers only that company and site. Grants are additive. Use \`bin/tracker revoke EMAIL COMPANY [SITE]\` to remove a grant, \`bin/tracker user-disable EMAIL\` to disable an account and terminate its sessions, or \`bin/tracker password-reset EMAIL\` to rotate its password.

The server checks permissions for each read and write. Members can update the records they can see, verify renewal targets, and record submissions and follow-ups. Administrators can see the entire register, import records, approve renewals, archive or restore records, and edit protected license fields. Access assignment is separate from the owner label displayed on a license. Versions prevent silent overwrites and changes record the authenticated actor and timestamp.

## Run for a team

Run one instance behind an HTTPS reverse proxy. Configure \`TME_ORIGIN\` as the exact public HTTPS origin with no trailing slash. Keep the process bound to loopback when the proxy is on the same machine. Put the database on a durable private disk and run the service as its own system account.

\`\`\`sh
TME_ORIGIN=https://licenses.example.test \
TME_DATABASE=/srv/tme-private/tracker.sqlite3 \
bin/tracker serve
\`\`\`

Use the same \`TME_DATABASE\` value for account management and imports. The database directory must have owner-only permissions. Back up the database with SQLite's online backup command to a private destination, and verify restores before relying on the service. GitHub stores the source code. The running server and private database provide the website.

## Checks

\`\`\`sh
ruby test/access_test.rb
\`\`\`

The tests cover sign-in, administrator access, company and site grants, access revocation, scoped writes, version conflicts, renewal approvals, import deduplication and sign-out. Certificate and receipt references can be recorded in the current version. Hosting, document uploads and scheduled notifications are separate from the repository setup.

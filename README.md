# Expense Claim app

A practice app where staff enter expense claims and send them to a manager, who approves or rejects them. Totals are exact to the cent, in RM.

Runs only on your own PC, with fake data. Everyone logs in with an email and password (see [Test logins](#test-logins)).

## What it does

- **Staff** make claims, add expenses and send them to a manager. A rejected claim can be fixed and sent again.
- **Managers** approve or reject other people's sent claims, and see the **monthly report**: approved claims added up by expense type and by staff member, in Malaysia time, with an **Excel export**.
- Every claim keeps a **history** of who did what and when. It can't be changed or deleted.
- The claim list shows **20 claims per page**, with a search by title and a status filter.
- What each person can do is checked by the server, not just hidden on the screen.

## What you need

- Node.js 26.14.0 (via nvm)
- pnpm 10.34.5
- PostgreSQL 18

## Set up the database

1. Create an empty database called `expense_claim`.
2. Run the SQL files in order:
   - `sql/001_create_tables.sql`
   - `sql/002_add_claim_updated_at.sql`
   - `sql/003_add_login_fields.sql`
   - `sql/004_seed_data.sql`
   - `sql/005_create_claim_history.sql`
   - `sql/006_sample_claims.sql`

From the terminal, this does both steps and stops at the first error:

```bash
createdb -h 127.0.0.1 -U postgres expense_claim
for f in sql/001_create_tables.sql sql/002_add_claim_updated_at.sql sql/003_add_login_fields.sql sql/004_seed_data.sql sql/005_create_claim_history.sql sql/006_sample_claims.sql; do psql -h 127.0.0.1 -U postgres -d expense_claim -v ON_ERROR_STOP=1 -f "$f" || break; done
```

You can also run each file in pgAdmin's Query Tool, in the same order. If one shows an error, fix it and run that file again before going on.

`004` adds the test users and expense types. `006` adds 68 sample claims from October to December 2026, with their expenses and history, so the list has several pages and the monthly report has data. It also includes two claims made to check the report:

- **Late night taxi home**: approved at 00:30 on 1 December, Malaysia time, so it counts in December's report, not November's.
- **Rounding check: RM0.10 + RM0.20**: its total is exactly RM0.30.

### Going back

Each Phase 2 file has an undo file in `sql/undo/`. Back up the database first (`pg_dump -Fc expense_claim > backup.dump`), then run the undo files newest first: `006`, `005`, `004`, then `003`. Undo deletes data, such as the sample claims, the claim history, the sample users and their login fields.

## Set up the server

```bash
cd server
cp .env.example .env
pnpm install
```

Then fill in `server/.env`:

- `DB_PASSWORD`: your PostgreSQL password.
- `JWT_SECRET`: a long random value that signs the login tokens. Make one with:

  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
  ```

  Never commit `.env` or share this value. Anyone who knows it can make a login for any user.

If pnpm says it ignored a build script for argon2, run `pnpm approve-builds` and choose argon2.

## Set up the web app

```bash
cd web
pnpm install
pnpm codegen
```

## Run

Use two terminals.

Terminal 1, the server (http://127.0.0.1:3000/graphql):

```bash
cd server
pnpm start:dev
```

Terminal 2, the web app (http://127.0.0.1:5173):

```bash
cd web
pnpm dev
```

Ctrl+C stops each one. After you change the server's GraphQL types, run `pnpm codegen` in `web/` again.

Open the app at **http://127.0.0.1:5173**, not `localhost:5173`. The login cookie only works when the app and the server use the same address (127.0.0.1).

## Test logins

Fake accounts that only work on your own PC. The database stores only argon2 hashes of these passwords, never the passwords themselves.

| Email | Password | Role |
|---|---|---|
| aisyah@example.com | Aisyah-Test-2026 | Staff |
| ethan@example.com | Ethan-Test-2026 | Staff |
| meiling@example.com | MeiLing-Test-2026 | Manager |
| ravi@example.com | Ravi-Test-2026 | Manager |
| farid@example.com | Farid-Test-2026 | Staff (inactive, can't log in) |

Only managers (Mei Ling and Ravi) see **Monthly report** in the sidebar.

Emails are case-sensitive, so type them in lowercase. After 5 wrong passwords in a row, an account is locked for 15 minutes. To unlock one early while testing:

```sql
UPDATE app_user SET locked_until = NULL, failed_login_count = 0 WHERE email = 'aisyah@example.com';
```

## Run the tests

```bash
cd server
pnpm test
```

The tests check that money adds up exactly, for example RM0.10 + RM0.20 = RM0.30. The checks to do by hand, logged in as staff and as a manager, are in `docs/test-checks.md`.

## Repo layout

- `docs/`: functional spec, ERD and test checks
- `sql/`: numbered database files, run in order
- `sql/undo/`: undo files for the Phase 2 database files (`003` to `006`)
- `server/`: NestJS API and business rules (Backend)
- `web/`: React screens (Frontend)
# Expense Claim app

A practice app where staff enter expense claims and send them to a manager, who approves or rejects them. Totals are exact to the cent, in RM.

Runs only on your own PC, with fake data. Everyone logs in with an email and password (see [Test logins](#test-logins)). The "Use as" box is still on the screen until Phase 2 Task 2 removes it, and it is **not secure**.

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

From the terminal, this does both steps and stops at the first error:

```bash
createdb -h 127.0.0.1 -U postgres expense_claim
for f in sql/001_create_tables.sql sql/002_add_claim_updated_at.sql sql/003_add_login_fields.sql sql/004_seed_data.sql; do psql -h 127.0.0.1 -U postgres -d expense_claim -v ON_ERROR_STOP=1 -f "$f" || break; done
```

You can also run each file in pgAdmin's Query Tool, in the same order. If one shows an error, fix it and run that file again before going on.

### Going back

Each Phase 2 file has an undo file in `sql/undo/`. Back up the database first (`pg_dump -Fc expense_claim > backup.dump`), then run the undo files newest first: `004`, then `003`. Undo deletes data, such as the sample users and their login fields.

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

Emails are case-sensitive, so type them in lowercase. After 5 wrong passwords in a row, an account is locked for 15 minutes. To unlock one early while testing:

```sql
UPDATE app_user SET locked_until = NULL, failed_login_count = 0 WHERE email = 'aisyah@example.com';
```

## Run the tests

```bash
cd server
pnpm test
```

## Repo layout

- `docs/`: functional spec, ERD and test checks
- `sql/`: numbered database files, run in order
- `sql/undo/`: undo files for the Phase 2 database files
- `server/`: NestJS API and business rules (Backend)
- `web/`: React screens (Frontend)
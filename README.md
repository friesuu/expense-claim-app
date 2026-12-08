# Expense Claim app

A practice app where staff enter expense claims and send them to a manager, who approves or rejects them. Totals are exact to the cent, in RM.

Runs only on your own PC, with fake data. The "Use as" box switches between sample users and is **not secure**.

## What you need

- Node.js 26.14.0 (via nvm)
- pnpm 10.34.5
- PostgreSQL 18

## Set up the database

1. Create an empty database called `expense_claim`.
2. Run the SQL files in order:
   - `sql/001_create_tables.sql`
   - `sql/002_seed_data.sql`

## Set up the server

```bash
cd server
cp .env.example .env    # then put your database password in .env
pnpm install
```

## Set up the web app

```bash
cd web
pnpm install
pnpm codegen
```

## Run

From the repo root:

```bash
./dev.sh
```

This starts the server (http://127.0.0.1:3000/graphql), the web app (http://127.0.0.1:5173) and the code generator. Ctrl+C stops all three.

## Repo layout

- `docs/`: functional spec and ERD
- `sql/`: numbered database files, run in order
- `server/`: NestJS API and business rules (Backend)
- `web/`: React screens (Frontend)
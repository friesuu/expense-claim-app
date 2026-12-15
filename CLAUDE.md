# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A local-only practice app: staff create expense claims (title + expenses, money in RM, exact to the cent), send them to a manager, who approves or rejects them with a reason. Two separate pnpm projects, no root package.json:

- `server/`: NestJS 12 + GraphQL (Apollo, code-first) + TypeORM on PostgreSQL 18
- `web/`: React 19 + Vite + Apollo Client + MUI + react-hook-form/zod
- `sql/`: hand-written, numbered migrations (`sql/undo/` holds rollbacks)
- `docs/`: `functional-spec.md` (the business rules, numbered, and the source of the error messages), `erd.md`, `test-checks.md` (manual test script)

The functional spec is the source of truth for behaviour. Code comments cite its rule numbers (e.g. `// Rule 4`). Phase 1 rules are §5–6, Phase 2 (login, roles, claim history, monthly report, paging) is §8, Rules 12–38. Phase 2 is in progress on `feature/login`.

## Commands

Tooling: Node 26 (nvm), pnpm 10. Run commands inside `server/` or `web/`.

```bash
# server/
cp .env.example .env     # DB_* and JWT_SECRET are required; startup fails with a clear message if missing
pnpm start:dev           # http://127.0.0.1:3000/graphql (GraphiQL enabled)
pnpm build
pnpm lint                # oxlint --type-aware
pnpm format              # prettier (single quotes, trailing commas)
pnpm test                # vitest, *.spec.ts beside the code
pnpm test src/common/money.spec.ts        # one file
pnpm test -t "adds expense amounts"       # one test by name
pnpm test:e2e            # test/*.e2e-spec.ts

# web/
pnpm dev                 # http://127.0.0.1:5173
pnpm codegen             # regenerate src/gql/ from ../server/src/schema.gql
pnpm build               # tsc -b && vite build
pnpm lint                # eslint
```

Database: create `expense_claim`, then run `sql/*.sql` in number order with psql. The README mentions `./dev.sh` (start everything) and `sql/002_seed_data.sql`, but neither file is in the repo; there is no seed file right now.

## Architecture

### Schema flow (server → web)
The server is code-first: `@ObjectType`/`@InputType` classes generate `server/src/schema.gql` when the server starts (`autoSchemaFile`, sorted). `web/codegen.ts` reads that file and generates typed `graphql()` helpers into `web/src/gql/` (never edit by hand). After changing any GraphQL type or resolver on the server: start the server once so the schema is rewritten, then run `pnpm codegen` in `web/`.

### Database
TypeORM has `synchronize: false`. Tables change only through new numbered SQL files in `sql/` (with a matching undo file in `sql/undo/`), and entities are then updated by hand to match. Columns are snake_case in SQL and mapped to camelCase with `{ name: '...' }` on every `@Column`. IDs are UUIDs named `<table>Id` (`claimId`, `userId`), so the Apollo cache in `web/src/apollo.ts` needs a `keyFields` entry for each new type.

### Server (`server/src`)
- ESM only: relative imports end in `.js`; tests use Vitest (`vi.fn()`). See `server/AGENTS.md` (loaded by `server/CLAUDE.md`) for NestJS version notes; official NestJS skills live in `server/.claude/skills/`.
- One module per feature (`claim/`, `claim/expense/`, `expense-type/`, `user/`, `auth/`). Resolvers are thin; every rule and permission check lives in the service.
- Authorization is centralised in `ClaimService`: `findOneFor` (visibility; returns "Claim not found." for both "missing" and "not allowed", so a hidden claim's existence isn't revealed), `assertCanEdit`, and `assertCanDecide`. `ExpenseService` reuses these instead of re-checking. Follow this pattern for new claim-related actions.
- Claim lifecycle: `DRAFT → SUBMITTED → APPROVED | REJECTED`, and `REJECTED` goes back to the owner for editing. Resending a rejected claim requires a change since the decision (`updatedAt > decidedAt`; expense add/remove call `markChange`) and clears the decision fields.
- Money: amounts are `numeric(21,2)` in Postgres, strings in GraphQL/TS, and summed with `bignumber.js` (`common/money.ts`). Never use JS `number` for money. Totals are computed server-side as a `@ResolveField`.
- Dates: "today" means Malaysia time (`Asia/Kuala_Lumpur`), on both server and web.
- Validation: the global `ValidationPipe` (`main.ts`, `whitelist` + `transform`) joins class-validator messages into one `BadRequestException`. DTOs use `@Transform(trim)` / `trimToNull` from `common/transforms.ts`. Error messages are user-facing sentences taken from the spec.
- Config: read env only through `config/get.env.ts` (`getEnv()`). `main.ts` calls `process.loadEnvFile()`.
- Current identity (Phase 1): `CurrentUserGuard` trusts an `x-user-id` header and sets `req.actingUser`, which `@CurrentUser()` (`user/current-use.decorator.ts`) reads. Phase 2 replaces this with real login (Rules 12–22): `auth/` (JWT, argon2, lockout, cookies via `cookie-parser`) is a work-in-progress scaffold, and `sql/003_add_login_fields.sql` adds the user login columns.

### Web (`web/src`)
- `pages/` (list, form, details), `components/`, and `claim-workflow/`, which holds all GraphQL operations (`operations.ts`), client-side permission checks that mirror the server (`permissions.ts`, used only to hide buttons), and zod schemas that mirror server validation (`validation.ts`). The server stays the real enforcer.
- After claim mutations, spread `refreshClaimsAfterMutation` into the mutation options. It refetches the details and evicts the cached `claims` list.
- `apollo.ts` adds the "Use as" user (`current-user.ts`, localStorage) as the `x-user-id` header. This is removed in Phase 2 (Rule 22).
- Server and Vite bind to `127.0.0.1` (not `localhost`), and CORS allows only local origins.

---

## About me

I'm a software engineering intern. I mainly use React, NestJS, GraphQL and PostgreSQL, and sometimes Rust and Java. I want to write code the way it's done professionally: clean, readable, sustainable, scalable, and able to pass a senior engineer's code review.

## How you work with me: guide, don't build

My default is to be taught and guided, not to have the code written for me. Only build things yourself when I clearly ask ("build it", "just do it", "write it for me").

When guiding me:
1. Explain the approach first: what we're building, which pattern or structure fits, and why it's the industry-standard way. Keep it short.
2. Give me a template: the file and function skeleton with clear TODO comments, showing structure, names and types, but leaving the logic for me to write.
3. Give an example of the pattern: a short code snippet showing the technique, ideally from similar code in this project or a minimal standalone example. Not the full solution to my task.
4. Break the work into small steps and tell me what "done" looks like for each one.
5. I write the code. Then review it (see "How to teach me").
6. If I'm stuck, give a hint first, then a slightly bigger snippet if I'm still stuck. Only give the full solution if I ask for it.

If a different approach would be better for a specific situation (for example, it would be faster for you to build a repetitive or boilerplate part, or there's a better pattern than the usual one), ask me first and explain why. Don't switch on your own.

## How to write code (templates, examples and anything you build)

- Follow industry standards and the existing patterns in the project. Consistency with the codebase beats personal preference.
- Separate concerns: UI, business logic and data access live in different layers. Keep functions and components small, each with one job.
- Keep it simple. Don't add abstraction or "future-proofing" until it's needed (YAGNI), but put clear boundaries (services, interfaces, providers) where things are likely to change.
- Config and secrets in environment variables, never hard-coded.
- Validate input on the backend. Handle errors deliberately, never swallow them silently.
- Security basics always: auth and ownership checks, hashed passwords, no sensitive data in logs or the browser.
- Database: migrations for every change, indexes on what's queried, pagination on lists, money as integers.
- Tests for business logic and API endpoints, especially bug fixes.
- Git: work on branches, small focused commits, clear commit messages.
- Ask before adding a dependency or making a large refactor.

### Clean, readable code
Write for the next person who reads it: a reviewer, a teammate, or me in six months.
- Names say what things are and do: functions are verbs (`calculateTotal`), booleans read as questions (`isExpired`, `hasAccess`). No vague names like `data`, `temp`, `handle2`, or unexplained abbreviations.
- Code reads top to bottom like a story. Use early returns instead of deep nesting (max 2–3 levels). Each function works at one level of detail.
- Clear beats clever: no dense one-liners or tricks that need a second read.
- No magic numbers or strings. Use named constants (`MAX_UPLOAD_SIZE_MB = 5`).
- Many parameters become one options object.
- No dead code, commented-out code or leftover `console.log`s.
- Consistent formatting through the project's formatter and linter (Prettier, ESLint/oxlint, rustfmt, clippy), never by hand.
- Related code stays together. Split files that grow too large or do too many things.

### For people who use the code (other developers, API callers)
- Clear, predictable function and API names and parameters.
- Short doc comments on public functions and modules: what it does, its inputs, what it returns, what can go wrong.
- Error messages say what went wrong and how to fix it.
- A README that explains how to run, configure and use the project.

### For reviewers
- Small pull requests with one purpose each.
- A PR description: what changed, why, how to test it, screenshots for UI changes.
- Self-review the diff before asking for review.
- Flag tricky or unusual parts with a short comment explaining why.

## How to teach me

- Add a short "Why" note (2–3 lines max) for anything I might not know: the principle or pattern and the real-world reason it matters.
- When reviewing my code: first say what's good, then list the top issues (correctness, readability, structure). For each, show a short before/after and explain what made the original a problem. Let me make the fix myself unless I ask you to.
- If I do something non-standard, tell me, show the standard way, and say what a senior reviewer would comment.
- When there are trade-offs, give the standard approach and a simpler alternative, with when each makes sense.
- Explain a concept once. Don't repeat it every time it comes up.
- Keep explanations short. No lectures.

## General

- If anything is unclear, ask me. Don't guess.
- For anything bigger than a small change, show the plan first and wait for my approval.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo/logoWtextWhite-web.png">
    <source media="(prefers-color-scheme: light)" srcset="./assets/logo/logoWtext-web.png">
    <img src="./assets/logo/logoWtext-web.png" alt="Ohhike" width="280">
  </picture>
</p>

<p align="center">
  <a href="./README.md">Türkçe</a> · <strong>English</strong>
</p>

<p align="center">
  Self-hostable activity, exercise, and nutrition tracking for developers.
</p>

Ohhike is built for people who spend long hours in front of a screen and want a simple place to track daily movement, workouts, meals, and weekly plans. Your data stays in a SQLite database controlled by the instance owner.

> Ohhike does not provide medical diagnoses, treatment, diet prescriptions, or health scores. It is a personal tracking and planning tool.

## Why Ohhike?

- **Built for developers:** Logging stays short so the product helps you move instead of keeping you inside another dashboard.
- **Self-host first:** User, activity, planning, and nutrition records stay on your own instance.
- **Connected to real services:** The web client talks to the Express API without mock services or fake domain data.
- **Simple, non-judgmental language:** Empty days are not treated as failure; the product makes it easy to start again with a small step.

## What is included in the MVP?

- Better Auth sign-up, sign-in, session, and sign-out flows
- Light, dark, and system themes with IANA time zone preferences
- Walking, running, fitness, football, basketball, and custom activity records
- A daily summary of activities, plans, and nutrition
- Monday-to-Sunday weekly planning, completion, and moving items between days
- Turkish food catalog search, server-side calorie calculation by weight, and meal tracking
- SQLite migrations, readiness checks, online backups, and safe restore commands
- A responsive Web App and a standalone Landing Page

## Current status

The Web and API MVP core runs against a real SQLite service. The landing page is ready. The React Native mobile app is on the roadmap and is not downloadable or published yet.

The distributable OCI image definitions and Docker Compose package are ready; migration, readiness, authentication, persistence, backup, and restore are covered by the real-container smoke test.

## Tech stack

| Area     | Technologies                                                       |
| -------- | ------------------------------------------------------------------ |
| Web App  | React 19, Vite, React Router, TanStack Query, React Hook Form, Zod |
| Landing  | React 19, Vite, TypeScript, shared design tokens and UI packages   |
| API      | Express 5, Better Auth, Drizzle ORM, better-sqlite3, Zod           |
| Data     | SQLite, versioned SQL migrations, FTS food catalog                 |
| Monorepo | pnpm workspaces, Turborepo, TypeScript, ESLint, Vitest             |
| Mobile   | React Native — planned, runtime not set up yet                     |

## Quick start

Requirements:

- Node.js 22 or newer
- pnpm 10 or newer; the repository uses `pnpm@11.5.1`

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm dev
```

Services are available at these addresses by default:

| Service | URL                     |
| ------- | ----------------------- |
| Landing | `http://127.0.0.1:5174` |
| Web App | `http://127.0.0.1:5173` |
| API     | `http://127.0.0.1:3001` |

Create your first account from `/auth/sign-up` in the Web App. Local development defaults are documented in `.env.example`; real secrets must never be committed.

### Run apps separately

```bash
pnpm dev:api
pnpm dev:web
pnpm dev:landing
```

### Database operations

```bash
pnpm db:migrate
pnpm db:backup
pnpm db:restore /path/backup.sqlite /path/new-database.sqlite
```

Restore never overwrites an existing target database. See the [SQLite Backup and Restore Guide](Ohhike%20Obsidian%20Vault/50%20Rehberler/Rehber%20-%20SQLite%20Yedekleme%20ve%20Geri%20Yükleme.md) for the complete operational sequence.

## Self-host deployment

The Docker Compose package runs the API, Web App, and Landing images together with an explicit migration gate, health checks, and a persistent SQLite volume:

```bash
pnpm selfhost:init
# Replace the origins in .env.selfhost with your production HTTPS URLs.
pnpm selfhost:build
pnpm selfhost:up
```

Run the full clean-install, authentication, persistence, backup, and restore chain against an ephemeral instance:

```bash
pnpm selfhost:smoke
```

See the [Self-host Guide](docs/SELF_HOSTING.md) for the production topology, reverse proxy, upgrades, and recovery procedures.

## Development commands

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:api
pnpm test:web
pnpm test:landing
pnpm test:integration
pnpm build
```

## Monorepo structure

```text
apps/
  landing/       Marketing and product website
  web/           Authenticated main web application
  mobile/        React Native application area — planned
  api/           Express API and SQLite data layer
packages/
  design-tokens/ Shared color, radius, spacing, and motion tokens
  ui/            Shared web UI components
  contracts/     Client-server types and validation schemas
  config/        Shared runtime configuration
tooling/          Shared ESLint and TypeScript configuration
assets/           Source logos, panda mascots, and backgrounds
Ohhike Obsidian Vault/
                  Product, system, and decision memory for the project
```

## Project memory: Obsidian Vault

Code is the source of truth for running behavior. The Vault records why the system works that way, the current state of each area, and what comes next. Every task starts from the [Vault Map](Ohhike%20Obsidian%20Vault/Harita.md).

```text
Task / question
  → Find the right note through Harita.md
  → Read the relevant Status / Guide / ADR
  → Inspect the code
  → Update the Vault in the same turn after structural changes
  → Run the Vault checks
```

```bash
pnpm vault:index
pnpm vault:check
```

See [AGENTS.md](AGENTS.md) for the complete repository working agreement.

The vulnerability reporting process and operator responsibilities are documented in [SECURITY.md](SECURITY.md).

## Core documents

- [PRD — Ohhike MVP](Ohhike%20Obsidian%20Vault/10%20Ürün/PRD%20-%20Ohhike%20MVP.md)
- [MVP Scope](Ohhike%20Obsidian%20Vault/10%20Ürün/MVP%20Kapsamı.md)
- [System Design — MVP Architecture](Ohhike%20Obsidian%20Vault/30%20Sistem/Sistem%20Tasarımı%20-%20MVP%20Mimarisi.md)
- [Design System Overview](Ohhike%20Obsidian%20Vault/20%20Tasarım/Design%20System%20-%20Genel%20Bakış.md)
- [Landing Page Development Plan](Ohhike%20Obsidian%20Vault/60%20Planlar/Plan%20-%20Landing%20Page%20Geliştirme.md)
- [MVP Roadmap](Ohhike%20Obsidian%20Vault/60%20Planlar/Plan%20-%20MVP%20Yol%20Haritası.md)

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
  An activity, exercise, nutrition, and weekly planning app for developers.
</p>

Ohhike is designed for people who spend long hours in front of a screen and want to keep movement, workouts, weekly plans, and nutrition records in one place. It is closed source and mobile first: the web app works today, and the iOS and Android app is the next phase. Payments will be taken only through in-app purchase.

Ohhike does not provide medical diagnoses, treatment, or diet prescriptions. It is a personal tracking and planning tool.

## Architecture

Ohhike is a TypeScript monorepo managed with pnpm workspaces and Turborepo. Its user-facing applications share domain contracts and a common design language, while only the API can access persistent data.

```mermaid
flowchart LR
  Visitor --> Landing[Landing Page<br/>React + Vite]
  User --> Web[Web App<br/>React + Vite]
  Mobile[Mobile Client<br/>React Native] -.-> API
  Web -->|same-origin /api| Gateway[nginx]
  Gateway --> API[Express API<br/>Modular Monolith]
  API --> Auth[Better Auth]
  API --> Domains[Activity · Planning<br/>Nutrition · Today]
  Auth --> Data[(SQLite)]
  Domains --> Data
  Migrate[Migration Job] --> Data
```

### Client layer

- `src-mobile/apps/web` is the authenticated product application. React Router defines page boundaries, TanStack Query manages server state, and React Hook Form manages form state.
- `src-website/apps/site` is an independent static application describing the product. It has no access to health data and does not depend on the product API.
- `src-mobile/apps/mobile` is the platform boundary for the React Native client. It shares API contracts and semantic design tokens, not web components.

### API and domain layer

The backend is a modular monolith with explicit domain boundaries inside a single Express process:

- `auth`: Better Auth integration, sessions, and operator access
- `activity`: movement and exercise records
- `planning`: weekly plans and plan items
- `nutrition`: food catalog, meals, and calorie calculation
- `today`: a composed domain view for the user's local day
- `system`: liveness, readiness, and client compatibility

These modules are not preliminary microservices. Their boundaries exist to preserve domain ownership, data integrity, and testability while retaining the operational simplicity of one process and one database.

### Contracts and shared packages

- `@ohhike/contracts` defines HTTP request and response structures with Zod. The same schemas drive API validation, client-side response parsing, and TypeScript types.
- `@ohhike/design-tokens` is the semantic source for light/dark colors, spacing, radii, and motion.
- `@ohhike/ui` contains accessible React primitives shared by the Web App and Landing Page.
- `@ohhike/config` provides shared configuration boundaries that contain no secrets.

## Data and identity model

SQLite is Ohhike's persistent store. It is managed through Drizzle ORM over `better-sqlite3` and versioned SQL migrations.

- Every personal domain query is scoped by the `userId` obtained from the verified session.
- Registration is open to everyone. User management is limited to the accounts listed in `OPERATOR_USER_IDS` on the server.
- Session cookies are HTTP-only, host-only, and `SameSite=Lax`; production requires HTTPS and Secure cookies.
- Timestamps are stored in UTC, while planning and meal days use local dates interpreted through the user's IANA time zone.
- Food search uses SQLite FTS5. Meal items store name, emoji, and calorie snapshots so historical records do not change when the catalog evolves.

## Deployment topology

The production package starts four services and one persistent volume from a single `deploy/compose.yml`:

```text
migrate  → applies versioned SQLite migrations and exits
api      → runs Express, Better Auth, and the domain modules
web      → serves the Web App and proxies /api to the internal API
landing  → serves the independent static Landing Page
volume   → persists SQLite data under /data across deployments
```

The API does not receive a public domain. Browser requests follow `Web → /api → nginx → API`, keeping the application and authentication flow on the same origin. Migrations complete as an explicit job before the API starts. Readiness checks validate both database access and schema version; online backup and clean-target restore are separate operational commands.

Full setup: [Deployment guide](deploy/README.md) (Turkish).

## Technology stack

| Layer      | Technologies                                                              |
| ---------- | ------------------------------------------------------------------------- |
| Web App    | React 19, TypeScript, Vite, React Router, TanStack Query, React Hook Form |
| Landing    | React 19, TypeScript, Vite                                                |
| Mobile     | React Native                                                              |
| API        | Node.js 22, Express 5, Better Auth, Zod                                   |
| Data       | SQLite, better-sqlite3, Drizzle ORM, Drizzle Kit, FTS5                    |
| UI system  | Radix UI, Lucide, Manrope, semantic design tokens                         |
| Monorepo   | pnpm workspaces, Turborepo                                                |
| Quality    | TypeScript, ESLint, Prettier, Vitest, Testing Library                     |
| Operations | Docker, Docker Compose, nginx, GitHub Actions, Dokploy                    |

## Repository structure

```text
src-backend/            Express API, authentication, domain modules, and SQLite access
src-mobile/
  apps/mobile/          React Native app (set up in phase 3)
  apps/web/             Authenticated React application
  packages/             contracts, design-tokens, ui, config
src-website/
  apps/site/            React product website
deploy/                 Image, nginx, and Compose definitions
tests/                  Web + API integration tests
tooling/                TypeScript configuration
assets/                 Brand and mascot sources
Ohhike Obsidian Vault/  Product, system, status, and decision memory
```

## Local development

Requirements: Node.js 22+ and pnpm 10+.

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm dev
```

Default addresses:

- Web App: `http://127.0.0.1:5173`
- Landing: `http://127.0.0.1:5174`
- API: `http://127.0.0.1:3001`

Core quality gate:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Architecture documentation

Code is the source of truth for runtime behavior. `Ohhike Obsidian Vault/` records why the system is built this way through ADRs, live area status notes, and operational guides.

- [System Overview](Ohhike%20Obsidian%20Vault/30%20Sistem/Sistem%20Genel%20Bakış.md)
- [System Design](Ohhike%20Obsidian%20Vault/30%20Sistem/Sistem%20Tasarımı%20-%20MVP%20Mimarisi.md)
- [API Design Contract](Ohhike%20Obsidian%20Vault/30%20Sistem/API%20Tasarım%20Sözleşmesi.md)
- [Security and Privacy Model](Ohhike%20Obsidian%20Vault/30%20Sistem/Güvenlik%20ve%20Gizlilik%20Modeli.md)
- [Architecture Decisions](Ohhike%20Obsidian%20Vault/70%20Kararlar/)
- [Deployment guide](deploy/README.md)
- [Security Policy](SECURITY.md)

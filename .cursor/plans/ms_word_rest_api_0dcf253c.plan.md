---
name: MS Word REST API
overview: Greenfield TypeScript/Express/MongoDB backend with JWT (Bearer) auth, per-user HTML documents with autosave, enterprise OOP layout, Cursor rules first, Docker-ready MongoDB, full unit + API E2E tests, and a final lint/build/test verification gate.
todos:
  - id: cursor-rules
    content: Create .cursor/rules/*.mdc (architecture, TS, OOP/DI, API, auth, MongoDB docs)
    status: completed
  - id: project-scaffold
    content: Init TS/ESM, dependencies, tsconfig, env validation, logger, app/server bootstrap
    status: completed
  - id: auth-module
    content: User schema/repo, AuthService, JWT + tokenVersion, signup/signin/signout/me routes
    status: completed
  - id: documents-module
    content: Document schema/repo, size limits, CRUD + PATCH autosave, metadata-only list
    status: completed
  - id: docker-docs
    content: mongo-compose.yml, .env.example, README with local Docker + API examples
    status: completed
  - id: testing-suite
    content: Vitest + Supertest + mongodb-memory-server; unit + API E2E tests for auth and documents
    status: completed
  - id: verify-quality
    content: Final gate — run lint, build, and full test suite; fix until all pass with zero errors
    status: completed
isProject: false
---

# MS Word Clone REST API — Implementation Plan

## Context

- Workspace [`c:\Code\NodeJS\ms-word-rest-apis`](c:\Code\NodeJS\ms-word-rest-apis) is **greenfield** (only [`package.json`](package.json)).
- Your choices: **Bearer JWT**, **HTML body**, **CRUD + autosave (PATCH)**, **Phase 1 inline base64** with server size limits.
- React frontend is assumed **separate**; backend will expose versioned REST under `/api/v1` and CORS from `FRONTEND_URL`.

## Recommended stack (researched May 2026)

| Package                                | Version | Role                                                 |
| -------------------------------------- | ------- | ---------------------------------------------------- |
| `express`                              | ^4.22.x | HTTP (v4 for ecosystem stability; v5 optional later) |
| `mongoose`                             | ^9.6.x  | MongoDB ODM                                          |
| `typescript`                           | ^5.9.x  | Strict typing                                        |
| `zod`                                  | ^4.x    | Env + request validation                             |
| `jsonwebtoken`                         | ^9.x    | Access tokens                                        |
| `bcryptjs`                             | ^2.x    | Password hashing                                     |
| `helmet`, `cors`, `express-rate-limit` | latest  | Security                                             |
| `pino`, `pino-http`                    | latest  | Structured logging                                   |
| `http-status-codes`                    | latest  | Consistent status codes                              |

Dev: `tsx`, `eslint`, `prettier`, **`vitest`**, **`supertest`**, **`@types/supertest`**, **`mongodb-memory-server`** (isolated test DB, no Docker required for CI/local test runs).

**Node**: 20 LTS+.

---

## Phase 0 — Cursor rules (first deliverable)

Create [`.cursor/rules/`](.cursor/rules/) with focused `.mdc` files (per [create-rule skill](C:\Users\lucky.cursor\skills-cursor\create-rule\SKILL.md): concise, one concern each).

**Enforcement:** Every rule file uses `alwaysApply: true` (no `globs`). All rules are active in every session and must be followed for all files—`src/`, `tests/`, config, and docs.

Example frontmatter (same for all 7 files):

```yaml
---
description: <rule-specific one-liner>
alwaysApply: true
---
```

| File                       | Purpose                                                            |
| -------------------------- | ------------------------------------------------------------------ |
| `architecture.mdc`         | Layered modules, dependency direction, no business logic in routes |
| `typescript-standards.mdc` | Strict TS, explicit types on public APIs, no `any`                 |
| `oop-and-di.mdc`           | Interfaces + classes, constructor injection, thin controllers      |
| `api-conventions.mdc`      | `/api/v1`, REST naming, DTOs, unified error shape                  |
| `auth-security.mdc`        | Bearer JWT, bcrypt rounds, never log secrets/passwords             |
| `mongodb-documents.mdc`    | Schema rules, 16MB guard, per-user ownership                       |
| `testing.mdc`              | Vitest patterns, test isolation, no shared mutable state           |

All implementation after this step must follow **all** of these rules globally.

---

## High-level architecture

```mermaid
flowchart TB
  subgraph client [React SPA]
    Editor[HTML Editor]
    AuthStore[JWT in storage]
  end

  subgraph api [Express API]
    Routes[Routes v1]
    MW[Auth + Validation + Errors]
    AuthSvc[AuthService]
    DocSvc[DocumentService]
    AuthRepo[UserRepository]
    DocRepo[DocumentRepository]
  end

  subgraph data [MongoDB Docker]
    Users[(users)]
    Docs[(documents)]
  end

  Editor -->|Bearer JWT| Routes
  Routes --> MW --> AuthSvc
  Routes --> MW --> DocSvc
  AuthSvc --> AuthRepo --> Users
  DocSvc --> DocRepo --> Docs
  Docs -->|userId index| Users
```

**Layers (enterprise modular monolith):**

- **Presentation**: routes + controllers (HTTP only)
- **Application**: services (business rules, ownership checks)
- **Domain**: entities/interfaces, custom errors
- **Infrastructure**: Mongoose models, repositories, DB connection

**OOP pattern:** `IUserRepository` / `UserRepository`, `IDocumentRepository` / `DocumentRepository`, `AuthService`, `DocumentService` extending optional `BaseService`; wire dependencies in [`src/bootstrap/container.ts`](src/bootstrap/container.ts) (manual DI, no heavy framework).

---

## Database schema design

### `users`

```typescript
{
  email: string;          // unique, lowercase, indexed
  passwordHash: string;   // bcrypt, select: false
  name?: string;
  tokenVersion: number;   // default 0; increment on signout → invalidates JWTs
  createdAt, updatedAt;
}
```

### `documents`

```typescript
{
  userId: ObjectId; // ref User, required, indexed
  title: string; // default "Untitled", max length e.g. 200
  contentHtml: string; // full HTML from editor (may include base64 img)
  contentByteLength: number; // Buffer.byteLength(utf8) for fast checks
  lastSavedAt: Date; // updated on every successful PATCH/PUT
  (createdAt, updatedAt);
}
```

**Indexes:**

- `{ userId: 1, updatedAt: -1 }` — list “my documents” sorted by recent edit
- `{ userId: 1, _id: 1 }` — enforce ownership on get/update/delete

**Size strategy (Phase 1 — your choice):**

- MongoDB hard limit: **16 MB BSON per document**
- Practical pain starts well below 16 MB (memory, slow list/get if content is huge)
- Enforce configurable cap via env, e.g. `MAX_DOCUMENT_BYTES=10485760` (10 MB) on **create** and **autosave**
- Set Express `express.json({ limit: MAX_REQUEST_BODY })` slightly above cap
- Before write: `contentByteLength = Buffer.byteLength(contentHtml, 'utf8')`; reject `413 Payload Too Large` if over cap
- Optional admin script later: aggregation `$bsonSize` to find outliers

**Phase 2 (not in v1):** parse HTML for `data:image/...;base64,...`, upload blobs to **GridFS**, replace `src` with `/api/v1/files/:id` — document [`mongodb-documents.mdc`](.cursor/rules/mongodb-documents.mdc) will note this migration path.

**Why not embed images separately in v1:** faster MVP; rules + env cap prevent production surprises until you add extraction.

---

## Authentication design (Bearer + real signout)

```mermaid
sequenceDiagram
  participant SPA
  participant API
  participant DB

  SPA->>API: POST /auth/signup
  API->>DB: create user
  API-->>SPA: accessToken + user

  SPA->>API: POST /auth/signin
  API->>DB: verify password
  API-->>SPA: accessToken + user

  SPA->>API: GET /documents (Authorization Bearer)
  API->>API: verify JWT + tokenVersion
  API-->>SPA: documents

  SPA->>API: POST /auth/signout
  API->>DB: tokenVersion++
  API-->>SPA: 204
  Note over SPA: discard token client-side
```

- **Access JWT** only (matches your Bearer choice): payload `{ sub, email, tokenVersion }`, TTL e.g. `15m`–`1h` via `JWT_ACCESS_EXPIRES_IN`
- **Signout:** increment `user.tokenVersion`; middleware rejects tokens whose `tokenVersion` claim ≠ DB value → server-invalidated sessions without cookies
- Passwords: `bcrypt` with `BCRYPT_ROUNDS=12`
- **No refresh token in v1** (keeps SPA simple); client re-signs in when access expires

---

## API surface (`/api/v1`)

### Auth (public unless noted)

| Method | Path            | Description                                            |
| ------ | --------------- | ------------------------------------------------------ |
| POST   | `/auth/signup`  | `{ email, password, name? }` → `{ user, accessToken }` |
| POST   | `/auth/signin`  | `{ email, password }` → `{ user, accessToken }`        |
| POST   | `/auth/signout` | Bearer required → `204`, bumps `tokenVersion`          |
| GET    | `/auth/me`      | Bearer → current user (no password fields)             |

### Documents (all Bearer + ownership)

| Method | Path             | Description                                                                                                                   |
| ------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/documents`     | Create `{ title?, contentHtml? }`                                                                                             |
| GET    | `/documents`     | List current user (`?page=&limit=&sort=updatedAt`) — **metadata only** (id, title, dates, `contentByteLength`), not full HTML |
| GET    | `/documents/:id` | Full document including `contentHtml`                                                                                         |
| PATCH  | `/documents/:id` | **Autosave**: partial `{ title?, contentHtml? }`, updates `lastSavedAt`                                                       |
| DELETE | `/documents/:id` | Hard delete (v1)                                                                                                              |

**Unified error body:**

```json
{
  "success": false,
  "error": { "code": "DOCUMENT_TOO_LARGE", "message": "..." }
}
```

**Success list item example:**

```json
{ "id", "title", "lastSavedAt", "updatedAt", "contentByteLength" }
```

---

## Project structure

```
ms-word-rest-apis/
├── .cursor/rules/           # Phase 0
├── docker/
│   └── mongo-compose.yml    # optional reference; you run docker locally
├── .env.example
├── tsconfig.json
├── package.json
└── src/
    ├── server.ts            # listen()
    ├── app.ts               # express app setup
    ├── bootstrap/
    │   └── container.ts     # wire repos → services → controllers
    ├── config/
    │   ├── env.ts           # Zod-validated env
    │   └── database.ts
    ├── core/
    │   ├── errors/          # AppError, NotFoundError, etc.
    │   └── http/            # ApiResponse helpers
    ├── infrastructure/
    │   ├── database/
    │   │   └── mongoose.connection.ts
    │   └── logger/
    ├── shared/
    │   ├── middleware/
    │   │   ├── authenticate.middleware.ts
    │   │   ├── validate.middleware.ts
    │   │   └── error-handler.middleware.ts
    │   └── utils/
    └── modules/
        ├── auth/
        │   ├── domain/
        │   ├── application/     # AuthService
        │   ├── infrastructure/  # User model + UserRepository
        │   ├── presentation/    # AuthController, auth.routes.ts
        │   └── dto/               # Zod schemas
        └── documents/
            └── (same layout)
    └── tests/
        ├── setup/
        │   ├── global-setup.ts      # start mongodb-memory-server
        │   ├── test-app.ts          # create Express app for Supertest
        │   └── helpers.ts           # signup helper, auth header factory
        ├── unit/
        │   ├── auth/
        │   │   └── auth.service.test.ts
        │   └── documents/
        │       └── document.service.test.ts
        └── integration/
            ├── auth.e2e.test.ts
            └── documents.e2e.test.ts
```

Convert [`package.json`](package.json) to **`"type": "module"`** + ESM imports, or stay CommonJS with `module: CommonJS` — recommend **ESM** for new projects (`"type": "module"`, `tsx` runner).

**npm scripts (quality gate):**

```json
{
  "build": "tsc -p tsconfig.build.json",
  "lint": "eslint src tests --max-warnings 0",
  "lint:fix": "eslint src tests --fix",
  "test": "vitest run",
  "test:watch": "vitest",
  "verify": "npm run lint && npm run build && npm run test"
}
```

`verify` runs **last** on every implementation completion and must exit 0 before the work is considered done.

---

## Docker / local MongoDB (you run commands)

Provide [`docker/mongo-compose.yml`](docker/mongo-compose.yml) and [`.env.example`](.env.example):

```yaml
# Reference only — you execute locally
services:
  mongo:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: [mongo_data:/data/db]
```

`MONGODB_URI=mongodb://localhost:27017/ms_word`

---

## Security & ops checklist

- Validate all inputs with Zod before services
- `helmet`, rate limit on `/auth/*`, CORS `origin: FRONTEND_URL`, `credentials: false` (Bearer)
- Never return `passwordHash` / internal fields (`select: false` + DTO mapping)
- Health: `GET /health` (no auth)
- Logging: request id + user id when authenticated; redact `Authorization` header

---

## Testing strategy (final implementation phase)

**Goal:** Validate end-to-end API behavior through HTTP (Supertest) plus focused unit tests on services where business rules live.

### Test infrastructure

- **Vitest** as runner (fast, native ESM, `globals` optional)
- **`mongodb-memory-server`**: spin up ephemeral MongoDB per test run; set `MONGODB_URI` in `globalSetup` / `beforeAll`
- **`supertest`**: hit real Express routes (no server listen in tests — `app` export from [`src/app.ts`](src/app.ts))
- **Test env**: `.env.test` or `process.env` overrides in setup (`JWT_SECRET` test-only, low `BCRYPT_ROUNDS` for speed, small `MAX_DOCUMENT_BYTES` for size-limit cases)
- **Isolation:** `beforeEach` clears `users` and `documents` collections (or drop DB between suites)

### Unit tests (`tests/unit/`)

| Area              | Cases                                                                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `AuthService`     | signup hashes password; duplicate email throws; signin valid/invalid password; signout increments `tokenVersion`                               |
| `DocumentService` | create sets `contentByteLength`; update recalculates bytes; ownership check rejects other user's id; oversize HTML throws `DOCUMENT_TOO_LARGE` |

Repositories may be tested indirectly via services; mock repos only if needed for pure edge cases.

### API integration / E2E tests (`tests/integration/`)

**`auth.e2e.test.ts`** — full auth lifecycle:

1. `POST /auth/signup` → `201`, returns `accessToken` + user (no password fields)
2. `POST /auth/signin` with same credentials → `200`, new token
3. `GET /auth/me` with Bearer → `200`, correct email
4. `POST /auth/signout` with Bearer → `204`
5. `GET /auth/me` with **same** token after signout → `401` (stale `tokenVersion`)
6. Duplicate signup → `409`
7. Signin wrong password → `401`

**`documents.e2e.test.ts`** — full document lifecycle (two users for isolation):

1. User A signs up → creates document → `201`
2. `GET /documents` → list includes doc, **no** `contentHtml` in list items
3. `GET /documents/:id` → full `contentHtml` returned
4. `PATCH /documents/:id` autosave → `200`, `lastSavedAt` / `contentByteLength` updated
5. User B cannot `GET` / `PATCH` / `DELETE` User A's doc → `404` or `403` (consistent choice documented in API rule)
6. `DELETE /documents/:id` → `204`; subsequent `GET` → `404`
7. Unauthenticated requests to document routes → `401`
8. Oversize `contentHtml` → `413` with `DOCUMENT_TOO_LARGE`
9. Optional: HTML with inline `data:image/png;base64,...` under size cap → persists and round-trips

### Coverage expectations

- All public `/api/v1` auth and document endpoints exercised in integration tests
- Critical service rules covered in unit tests
- No requirement for 100% coverage metric in v1, but no skipped `describe` blocks for core flows

---

## Final verification gate (always last)

After tests are written, run in order and **fix all failures** before marking complete:

```bash
npm run lint      # ESLint on src + tests, zero warnings (--max-warnings 0)
npm run build     # tsc emits dist/ with no type errors
npm run test      # vitest run — all unit + integration tests green
```

Or single command: **`npm run verify`** (`lint && build && test`).

This gate runs:

- Once at the end of the full implementation
- Again after any fix iteration until all three pass

Manual Docker smoke test (optional, documented in README) is separate from automated `verify`.

---

## Implementation order

1. **Cursor rules** (7 `.mdc` files, including `testing.mdc`)
2. **Tooling**: TS, ESLint, Prettier, env schema, logger, Express app shell, Vitest config
3. **Mongo connection** + User model/repo + Auth module (signup/signin/signout/me)
4. **JWT middleware** + `tokenVersion` check
5. **Document module** + size validation + list-without-body optimization
6. **docker compose snippet** + README (setup, env vars, example curl)
7. **Testing**: test setup, unit tests, integration E2E tests for auth + documents
8. **`npm run verify`**: lint → build → test; resolve all errors until clean
9. Manual smoke test against Docker MongoDB on your machine (optional)

---

## Frontend integration notes (for your React app)

- Store `accessToken` in memory + `sessionStorage`/`localStorage` (your choice)
- Attach `Authorization: Bearer <token>` on all protected calls
- **Autosave:** debounce editor changes → `PATCH /documents/:id` with `{ contentHtml }`
- **Open doc:** `GET /documents/:id` once; list view uses lightweight `GET /documents`
- On `401` with invalid/expired token → redirect to signin; after signout call API signout then clear storage

---

## Out of scope for v1 (document in rules as future work)

- Version history / trash / sharing
- GridFS / separate image upload API
- Refresh tokens / OAuth
- Load/performance testing, contract tests against React frontend

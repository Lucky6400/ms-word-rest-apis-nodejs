# MS Word Clone — REST API

TypeScript/Express/MongoDB backend for the MS Word clone React app.

## Prerequisites

- Node.js 20+
- Docker (for local MongoDB)

## Setup

```bash
npm install
cp .env.example .env
# Edit .env — set JWT_SECRET (32+ chars)
```

### MongoDB (Docker)

```bash
docker compose -f docker/mongo-compose.yml up -d
```

### Run API

```bash
npm run dev
```

Server: `http://localhost:3000`

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run compiled server |
| `npm run lint` | ESLint (zero warnings) |
| `npm run test` | Vitest unit + integration tests |
| `npm run verify` | lint + build + test |

## API (`/api/v1`)

### Auth

- `POST /auth/signup` — `{ email, password, name? }`
- `POST /auth/signin` — `{ email, password }`
- `POST /auth/signout` — Bearer required
- `GET /auth/me` — Bearer required

### Documents (Bearer required)

- `POST /documents` — create
- `GET /documents` — list metadata (`?page=&limit=`)
- `GET /documents/:id` — full document
- `PATCH /documents/:id` — autosave partial update
- `DELETE /documents/:id`

### Health

- `GET /health`

## Example

```bash
# Sign up
curl -X POST http://localhost:3000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"password123"}'

# Create document (use token from signup response)
curl -X POST http://localhost:3000/api/v1/documents \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Hello","contentHtml":"<p>World</p>"}'
```

## React integration

- Send `Authorization: Bearer <accessToken>` on protected routes.
- Debounce editor changes → `PATCH /documents/:id` with `{ contentHtml }`.
- Call `POST /auth/signout` then clear stored token on logout.

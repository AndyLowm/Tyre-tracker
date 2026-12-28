# Tyre Tracker

Tyre tracking API, track tyre stocks across multiple locations via size and spec. Keeps a weighted cost price every time tyre stocks are added.

**Status** Work in progress

## Why I built it
I'm a vehicle mechanic moving into software. Mobile fitters often keep
stock in their head believe it or not!, so I wanted to build something
that helps.

I wrote the core API and the React components myself as a way to learn. I use
Claude Code to explain concepts, review my code and handle some of the tidying
up.

## Features
- Add tyres and stock across named locations
- Weighted-average cost price recalculated when new stock arrives
- Move stock between locations; remove stock with validation (API only for now)
- Search by make, model and size
- Multi-account: each account only sees its own stock and prices
- JWT cookie auth with Argon2 password hashing
- Failed login attempts are logged

## Tech
- **Backend:** FastAPI, SQLModel, Pydantic, Alembic, PyJWT, pwdlib (Argon2), uv
- **Frontend:** React, TypeScript, Vite, React Router
- **Database:** PostgreSQL 17, run with Docker Compose for local development;
  Supabase planned for production

## Setup
Requires Python 3.14, [uv](https://docs.astral.sh/uv/), Docker and Node.js
(22.22 or newer).

1. `cp .env.example .env`
2. Set `JWT_KEY` in `.env` (generate one with
   `python3 -c "import secrets; print(secrets.token_hex(32))"`)
3. `uv sync`
4. `docker compose up -d` to start Postgres
5. `uv run alembic upgrade head` to create the tables
6. `uv run fastapi dev` to start the API

Then, in a second terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open the address Vite prints. It passes `/api` requests on to the API at
`localhost:8000`, so both need to be running. Interactive API docs are at
`http://localhost:8000/docs`.

## Tests
Needs `.env` set up as above and Docker running. The tests start their own
temporary Postgres container, so they don't touch your development database.

```bash
uv run pytest -v
```

## Design decisions
- Service layer separate from routes; routes own the commit
- Row locks (`SELECT ... FOR UPDATE`) on stock changes to prevent two
  requests changing the same stock at once
- Input normalisation, so "Michelin " and "michelin" are one tyre
- Generic auth error messages and a dummy hash check, so login timing
  doesn't reveal which usernames exist

## Roadmap
- [x] Postgres, database constraints and migrations (Alembic)
- [x] React front end: auth, search, add tyres and stock
- [ ] Remove and move stock in the front end
- [ ] Front end styling
- [ ] More tests (move stock, account isolation, row locking)
- [ ] Supabase for production
- [ ] Deployment
- [ ] Rate limiting on login
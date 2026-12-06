# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Requires Python 3.14 and [uv](https://docs.astral.sh/uv/).

- Setup: `cp .env.example .env`, set `JWT_KEY` (`python3 -c "import secrets; print(secrets.token_hex(32))"`), then `uv sync`
- Dev database: `docker compose up -d` (Postgres 17, data kept in the `pgdata` volume; `docker compose down -v` wipes it). Needed for the dev server and Alembic, not for tests.
- Run dev server: `uv run fastapi dev` (entrypoint `app.main:app`; docs at `/docs`)
- Apply migrations: `uv run alembic upgrade head`
- New migration after a model change: `uv run alembic revision --autogenerate -m "..."`, then read the generated file before upgrading
- Check models match the DB: `uv run alembic check`
- All tests: `uv run pytest -v`
- Single test: `uv run pytest tests/test_add_stock.py::test_name -v`

Tailwind (v4, standalone CLI via `pytailwindcss`, no Node). Source is `app/static/css/input.css`; `output.css` is gitignored and must be built:
- Dev (run alongside the server): `uv run tailwindcss -i app/static/css/input.css -o app/static/css/output.css --watch`
- Production: same command with `--minify`
- If the first run fails with `CERTIFICATE_VERIFY_FAILED` while downloading the binary, prefix with `SSL_CERT_FILE=/etc/ssl/cert.pem`.

`Settings` (`app/dependencies/config.py`) requires `DATABASE_URL`, `JWT_KEY` and `JWT_ALGO` in `.env` at import time, so tests also need `.env`. No linter is configured.

## Architecture

FastAPI + SQLModel API for tracking tyre stock across named locations, multi-account. Postgres via docker compose for dev; Supabase planned for production. There is a small Jinja2/htmx front end (`routers/views.py`, `app/templates`), which is hidden from the OpenAPI schema.

Layering: `routers/` → `services/` → `models/` (schemas in `schemas/`).

- **Routes own the transaction.** Service functions only `session.add`/`flush`; routers call `session.commit()` after the service succeeds. Don't commit inside services.
- **Custom exceptions** (`app/exceptions.py`, base `TyreTrackerError`: `TyreNotFoundError`, `StockError`, `LocationError`) are raised by services and caught in routers, which translate them to HTTP responses.
- **Data model** (`app/models/tyre.py`): `Tyre` is global (shared across accounts, identified by make/model/width/aspect_ratio/rim/speed_rating). Per-account data lives in `StockLocation` (unique on tyre_id + acc_id + location_name, `amount >= 0` check) and `AccountPrices` (per-account weighted-average cost price). Every query on stock or prices must filter by `acc_id` to keep accounts isolated.
- **Service "master" functions** in `services/tyre_service.py` (`add_tyre_master`, `add_tyre_stock_master`, `remove_stock_master`, `move_stock`) orchestrate the flows. Adding stock updates location rows (returning old/new totals) and then recomputes the weighted cost price from those totals. Cost prices use `Decimal` with `ROUND_HALF_UP`.
- **Row locking**: stock changes use `SELECT ... FOR UPDATE` (`with_for_update()`). There are no concurrency tests for it yet.
- **Input normalisation**: strings such as make/model are normalised (`services/utils.py::normalise_string`) so "Michelin " and "michelin" are the same tyre.
- **Auth**: JWT in a cookie (`jwt_service`, `dependencies/auth_flow.py`), Argon2 hashing via pwdlib. Login errors are deliberately generic and use a dummy hash check to avoid leaking which usernames exist. Failed logins are logged to `app_security_log.txt`.
- **Migrations**: Alembic (`migrations/`) owns the schema; the app never creates tables. `migrations/env.py` takes the URL from `settings` (the URL in `alembic.ini` is left blank) and uses `SQLModel.metadata` for autogenerate. A constraint naming convention is set at the top of `app/models/__init__.py` and must stay above the model imports. Autogenerate doesn't detect column renames or changes to check constraints, so write those migrations by hand.

## Testing

Tests run against real Postgres and need Docker running (not the compose db). In `tests/conftest.py`:

- `pg_url` (session-scoped) starts one `PostgresContainer("postgres:17", driver="psycopg")` per run; `db_engine` (session-scoped) creates the tables once.
- `session` wraps each test in an outer transaction on one connection, with `join_transaction_mode="create_savepoint"`, so route `commit()`s only release a savepoint. The outer transaction is rolled back after the test, so nothing leaks between tests.
- `account` creates a real `Account` (Postgres enforces foreign keys). `client` overrides `get_session` and `get_acc_id` with that account's id, so there's no auth. Never hardcode account ids: sequences don't roll back, so ids differ from test to test. Use `account.id`.
- `tyre` creates a michelin pilot with 1 in `unit` and 4 in `van`.
- Row-locking (`with_for_update()`) tests will need separate connections that really commit, outside this rollback wrapper.

#!/usr/bin/env bash
# db-up.sh — Start the shared local Postgres container (reads POSTGRES_PASSWORD from .env.local).
#
# Usage:
#   pnpm db:up

set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

[[ -f .env.local ]] || { echo "✗ .env.local not found — copy .env.example to .env.local and set POSTGRES_PASSWORD." >&2; exit 1; }
POSTGRES_PASSWORD=$(grep -m1 '^POSTGRES_PASSWORD=' .env.local | cut -d= -f2-)
[[ -n "$POSTGRES_PASSWORD" ]] || { echo "✗ POSTGRES_PASSWORD is empty in .env.local." >&2; exit 1; }
export POSTGRES_PASSWORD

PORT=$(grep -m1 '^POSTGRES_PORT=' .env.local | cut -d= -f2- || true)
export POSTGRES_PORT="${PORT:-5432}"

docker compose up -d --wait postgres
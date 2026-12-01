#!/usr/bin/env bash
# db-worktree-list.sh — List the per-worktree databases in the shared Postgres container.
#
# Usage:
#   pnpm db:worktree:list

set -euo pipefail

# ── Project settings (edit only if the project is renamed) ──────────────────────
PROJECT_SLUG="tnt-market"
DB_PREFIX="tnt"

docker exec "${PROJECT_SLUG}-postgres" psql -U "${DB_PREFIX}" -d postgres -tAc \
  "SELECT datname FROM pg_database WHERE datname LIKE '${DB_PREFIX}\_%' ORDER BY datname;"

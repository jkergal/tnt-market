#!/usr/bin/env bash
# db-worktree-init.sh — Initialize an isolated PostgreSQL database for this worktree
# (one logical database per branch, in the shared Postgres container).
#
# Usage:
#   pnpm db:worktree:init            # create the DB + apply migrations
#   pnpm db:worktree:reset           # drop + recreate the DB + migrate
#
# The database name is derived from the current git branch:
#   feat/us-070  →  tnt_dev_feat_us070
#
# Prerequisite: a root `.env.local` containing POSTGRES_PASSWORD (see `.env.example`),
# and the container running (`pnpm db:up`).

set -euo pipefail

# ── Project settings (edit only if the project is renamed) ──────────────────────
PROJECT_SLUG="tnt-market"
DB_PREFIX="tnt"

PG_CONTAINER="${PROJECT_SLUG}-postgres"
PG_USER="${DB_PREFIX}"
PG_PORT="${POSTGRES_PORT:-$(grep -m1 '^POSTGRES_PORT=' .env.local 2>/dev/null | cut -d= -f2- || true)}"
PG_PORT="${PG_PORT:-5432}"

# ── Colours ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✓${NC}  $*"; return 0; }
info() { echo -e "${CYAN}→${NC}  $*"; return 0; }
warn() { echo -e "${YELLOW}⚠${NC}  $*"; return 0; }
fail() { echo -e "${RED}✗${NC}  $*" >&2; exit 1; return 1; }

# ── Flags ────────────────────────────────────────────────────────────────────
WITH_RESET=false
for arg in "$@"; do
    [[ "$arg" == "--reset"   ]] && WITH_RESET=true
done

cd "$(git rev-parse --show-toplevel)"

BRANCH=$(git rev-parse --abbrev-ref HEAD)
# Lowercase, replace / . - with _, strip everything non-alnum-underscore.
BRANCH_SLUG=$(echo "$BRANCH" | tr '[:upper:]' '[:lower:]' | tr '/.-' '_' | tr -cd '[:alnum:]_')

# ── Check postgres is running ─────────────────────────────────────────────────
if ! docker inspect --format='{{.State.Running}}' "${PG_CONTAINER}" 2>/dev/null | grep -q true; then
  fail "Postgres container '${PG_CONTAINER}' is not running.\n   Start it first: pnpm db:up"
fi

# ── Postgres password from the root .env.local ────────────────────────────────
ROOT_ENV=".env.local"
[[ -f "$ROOT_ENV" ]] || fail "${ROOT_ENV} not found — copy .env.example to .env.local and set POSTGRES_PASSWORD."
PG_PASSWORD=$(grep -m1 '^POSTGRES_PASSWORD=' "$ROOT_ENV" | cut -d= -f2-)
[[ -n "$PG_PASSWORD" ]] || fail "POSTGRES_PASSWORD not set in ${ROOT_ENV}."

echo ""
info "Branch   : ${BRANCH}"
echo ""

# <prefix>_dev_<branch>, capped to Postgres' 63-byte identifier limit.
MAX_BRANCH=$((63 - ${#DB_PREFIX} - 5))
DB_NAME="${DB_PREFIX}_dev_${BRANCH_SLUG:0:$MAX_BRANCH}"
DB_URL="postgresql://${PG_USER}:${PG_PASSWORD}@127.0.0.1:${PG_PORT}/${DB_NAME}?schema=public"
ENV_FILE="$ROOT_ENV"

info "Database : ${DB_NAME}"

# ── Drop DB if --reset ──────────────────────────────────────────────────────
if [[ "$WITH_RESET" == true ]]; then
  warn "Dropping database '${DB_NAME}' (--reset)…"
  docker exec "${PG_CONTAINER}" dropdb -U "${PG_USER}" --if-exists "${DB_NAME}"
  ok "Database dropped."
fi

# ── Create DB if needed ─────────────────────────────────────────────────────
DB_EXISTS=$(docker exec "${PG_CONTAINER}" psql -U "${PG_USER}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'")
if [[ "$DB_EXISTS" == "1" ]]; then
  ok "Database '${DB_NAME}' already exists — skipping creation."
else
  info "Creating database '${DB_NAME}'…"
  docker exec "${PG_CONTAINER}" createdb -U "${PG_USER}" "${DB_NAME}"
  ok "Database created."
fi

# ── Update the root .env.local (DATABASE_URL and local-only secrets; the file is never overwritten)
set_var() { # set_var KEY VALUE — replace the KEY= line, or append it
  local key="$1" value="$2" tmp
  tmp=$(mktemp)
  if grep -q "^${key}=" "$ENV_FILE"; then
    awk -v k="$key" -v v="$value" 'BEGIN{FS=OFS="="} $1==k {print k "=" v; next} {print}' "$ENV_FILE" > "$tmp"
  else
    cp "$ENV_FILE" "$tmp"; echo "${key}=${value}" >> "$tmp"
  fi
  mv "$tmp" "$ENV_FILE"
}
get_var() { grep -m1 "^$1=" "$ENV_FILE" | cut -d= -f2- || true; }
set_var DATABASE_URL "${DB_URL}"
ok "DATABASE_URL written to ${ENV_FILE}."

# ── Apply migrations (skipped while there are none) ──
if compgen -G "prisma/migrations/*/migration.sql" > /dev/null; then
  info "Applying migrations (prisma migrate deploy)…"
  DATABASE_URL="${DB_URL}" pnpm exec prisma migrate deploy
  ok "Migrations applied."
else
  warn "No migrations yet — skipping (add models, then pnpm db:migrate)."
fi

echo ""
ok "Worktree database ready."
echo ""
echo "  Branch     : ${BRANCH}"
echo "  Database   : ${DB_NAME}"
echo "  Run \`pnpm dev\` (or restart it) to pick up the updated .env.local."
echo ""

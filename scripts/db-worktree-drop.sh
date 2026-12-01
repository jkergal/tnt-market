#!/usr/bin/env bash
# db-worktree-drop.sh — Drop the isolated PostgreSQL database of this worktree.
#
# Usage:
#   pnpm db:worktree:drop

set -euo pipefail

# ── Project settings (edit only if the project is renamed) ──────────────────────
PROJECT_SLUG="tnt-market"
DB_PREFIX="tnt"

PG_CONTAINER="${PROJECT_SLUG}-postgres"
PG_USER="${DB_PREFIX}"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✓${NC}  $*"; return 0; }
info() { echo -e "${CYAN}→${NC}  $*"; return 0; }
warn() { echo -e "${YELLOW}⚠${NC}  $*"; return 0; }
fail() { echo -e "${RED}✗${NC}  $*" >&2; exit 1; return 1; }

cd "$(git rev-parse --show-toplevel)"

BRANCH=$(git rev-parse --abbrev-ref HEAD)
BRANCH_SLUG=$(echo "$BRANCH" | tr '[:upper:]' '[:lower:]' | tr '/.-' '_' | tr -cd '[:alnum:]_')

info "Branch   : ${BRANCH}"
echo ""

if ! docker inspect --format='{{.State.Running}}' "${PG_CONTAINER}" 2>/dev/null | grep -q true; then
  fail "Postgres container '${PG_CONTAINER}' is not running."
fi

MAX_BRANCH=$((63 - ${#DB_PREFIX} - 5))
DB_NAME="${DB_PREFIX}_dev_${BRANCH_SLUG:0:$MAX_BRANCH}"
info "Database : ${DB_NAME}"
DB_EXISTS=$(docker exec "${PG_CONTAINER}" psql -U "${PG_USER}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'")
if [[ "$DB_EXISTS" != "1" ]]; then
  warn "Database '${DB_NAME}' does not exist — nothing to drop."
  exit 0
fi
warn "Dropping database '${DB_NAME}'…"
docker exec "${PG_CONTAINER}" dropdb -U "${PG_USER}" "${DB_NAME}"
ok "Database '${DB_NAME}' dropped."

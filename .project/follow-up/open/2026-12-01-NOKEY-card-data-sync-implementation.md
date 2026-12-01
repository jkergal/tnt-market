---
origin: NOKEY
date: 2026-12-01
priority: medium
status: open
---

# Follow-up: Implement the card data sync job

## Context

The technical base (Next.js skeleton, Prisma without models, local Postgres, test harness, CI) is in place, but the nightly job that loads the Magic catalogue and Cardmarket prices is not implemented. It was deliberately excluded from the tech setup because it depends on the Prisma models, which come with the first features. The design is documented in `.scratch/tech/card-data-sync.md` and the decisions validated during the tech setup session are listed below.

## What remains to be done

Create `src/jobs/card-data-sync.ts`, run with `tsx` through `pnpm sync:cards`, with the options `--only catalogue|prices` and `--force`.

- **Locking and monitoring**
  - Take a `pg_try_advisory_lock` so two runs never overlap.
  - Record each run in `sync_runs`, with the duration of every step.
- **Loading**
  - Download the source file to a temporary file, then process it as a stream (`stream-json`).
  - Load rows with `COPY` into an `UNLOGGED` staging table.
  - Upsert only changed rows (`IS DISTINCT FROM`).
  - Localized names run in a separate step, with their own change detection.
- **Search table**
  - Rebuild it next to the live one (`card_search_new`).
  - Swap it with `RENAME` under a `lock_timeout`.
- **Database behaviour**
  - Use short transactions and a dedicated connection (`synchronous_commit = off`, `maintenance_work_mem`, `statement_timeout`).
  - Run `ANALYZE` at the end of the run.
- **Cache**
  - Invalidate the Next.js cache through a protected internal route that calls `revalidateTag`.
- **Logs**: pino, using `src/core/logger.ts`.
- **Scheduling (last step)**
  - Run `supercronic` in `docker compose`, with `TZ=Europe/Paris` and CPU and memory limits.
  - Until then, the job is a manual command.

## Points of attention

- Choose between `all_cards` and MTGJSON for the localized names (fr, de, it, es). `all_cards` is several GB; MTGJSON `foreignData` is much smaller.
- If notifications are added later, replace the scheduler with pg-boss.
- Remove the matching entries from `ignoreDependencies` in `knip.json` once `stream-json` is used.

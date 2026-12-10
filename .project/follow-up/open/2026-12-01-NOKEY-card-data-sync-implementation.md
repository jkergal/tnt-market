---
origin: NOKEY
date: 2026-12-01
priority: medium
status: open
---

# Follow-up: Implement the card data sync job

## Context

The technical base (Next.js skeleton, Prisma without models, local Postgres, test harness, CI) is in place, but the nightly job that loads the Magic catalogue and Cardmarket prices is not implemented. It was deliberately excluded from the tech setup because it depends on the Prisma models, which come with the first features. The sources and the design are summarised below, with the decisions validated during the tech setup session. Feature 001 of `.project/roadmap.md` delivers it.

## Sources

Free and official sources only, no scraping.

- **Catalogue: Scryfall bulk data.**
  - List the files with `GET https://api.scryfall.com/bulk-data` and use `default_cards` (one entry per printing, regenerated about every 12 hours).
  - Send a `User-Agent` and an `Accept` header; prefer bulk data over the per-card API, and keep one-off calls under about 10 requests per second.
  - Images are displayed from the `cards.scryfall.io` CDN.
- **Prices: Cardmarket public price guide** (game `1` = Magic).
  - Prices: `https://downloads.s3.cardmarket.com/productCatalog/priceGuide/price_guide_1.json` (`trend`, `avg`, `low`, `avg1`, `avg7`, `avg30` and their foil equivalents, per `idProduct`; the file carries its generation date `createdAt`).
  - Product catalogue: `https://downloads.s3.cardmarket.com/productCatalog/productList/products_singles_1.json`.
  - Cardmarket prices are per product (printing), not per condition or language.
- **Join key:** Scryfall `cardmarket_id` = Cardmarket `idProduct`.
- **Missing matches** (promos, very recent releases without `cardmarket_id`): fall back to MTGJSON `mcmId`, then to a manual mapping in the back-office.
- **Rejected options:**
  - official Cardmarket API: restricted to approved professional sellers; useful later to sync the shop's stock, not for reference prices;
  - scraping cardmarket.com: forbidden by the terms of use, protected by Cloudflare, fragile.
- **Fallback source:** MTGJSON (`AllPrintings`, `AllPrices`) is kept as a fallback and as a candidate for localized names.

## Job steps

The job has two independent steps, each skipped when its source has not changed:

- **Catalogue:** skip when `updated_at` of the `/bulk-data` entry is unchanged; otherwise import the bulk file and rebuild the search table.
- **Prices:** skip when the price guide `createdAt` equals the last imported one; otherwise:
  - upsert `card_prices` keyed by `cardmarket_id`;
  - write a daily snapshot into `price_history` (primary key `cardmarket_id`, date);
  - recompute the sale prices of stock lines that follow the pricing rules (manual prices are kept).
- **Monitoring:** the back-office shows the date of the last successful catalogue and price import, and an alert when prices are older than 36 hours.

## Price snapshots (added after the UI mockups, 2026-12-10)

The consolidated mockups use the daily price history for a 7-day price trend. Rules decided with the product owner:

- **One snapshot = one row per day and per Cardmarket product** (= one printing) with its Normal and Foil trend prices (`trend`, `trend_foil`). Logical key: printing × finish × date.
- **No language and no condition:** the price guide does not distinguish them, so the trend is the same for every language (the Cardmarket link of the UI filters the language).
- **Retention:** at least 8 days (J−7 to J0) to compute a 7-day trend; the real retention is decided in the plan of feature 001.
- **Consumers:** stock entry ("Évolution du prix", feature 007), order preparation (trend per pick line, 011), back-office dashboard (ranking and sparklines, 012). Calculation rules: `.project/ux.md` 4.12. The UI never calls Cardmarket: it only reads the stored snapshots.
- **Start-up:** until 8 snapshots exist, the UI shows "Tendance indisponible" (the dashboard shows "Tendances disponibles dans N jours"). Option: prefill with the MTGJSON price history (MTGJSON is already the fallback source above).
- **To check:** how Cardmarket exposes etched printings (separate product or not), which decides whether etched gets its own snapshots.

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
- Licences:
  - check the terms of use of the Cardmarket price guide for commercial display;
  - follow the Scryfall API guidelines: no paywall on their data, credit the source.

---
origin: NOKEY
date: 2026-12-07
priority: low
status: open
---

# Follow-up: Evaluate Cardmarket (MKM) stock export and integration

## Context

Shops using the back-office would benefit from pushing their stock to Cardmarket (MKM), where most of the community buys. Research done on 2026-12-07 shows the official API is currently closed to new applicants, so a real-time sync is not possible today. Only a file-based export is a safe, realistic first step. No code or spec exists yet.

## What remains to be done

### Findings to keep (verified 2026-12-07)

- Cardmarket states it is not accepting new API access applications: https://help.cardmarket.com/en/cardmarket-api
- Dedicated API credentials must not be shared with third-party software that adjusts stock (for example stock synchronisation). Collecting shops' own API keys is therefore not allowed (same page).
- The "3rd Party App" type (OAuth login, serves all MKM users) is the only model that fits a multi-shop platform. It is restricted to commercial accounts, needs manual approval and a detailed justification, and allows one app per account: https://apiv2.cardmarket.com/ws/documentation/API:Auth_Overview
- `/ws/v2.0/stock` supports GET (paginated, 100 per page), POST, PUT, DELETE, 100 articles per request. PUT cannot change quantities (separate endpoint): https://apiv2.cardmarket.com/ws/documentation/API_2.0:Stock
- Third-party apps have no request limit; dedicated apps are capped at 5,000 / 100,000 / 1,000,000 requests per day (private / commercial / powerseller): https://apiv2.cardmarket.com/ws/documentation/API_2.0:Response_Codes
- The API CSV stock export is deprecated: https://apiv2.cardmarket.com/ws/documentation/API_2.0:Stock_Management

### Options to evaluate

| Option | Direction | Status |
|---|---|---|
| Export file in MKM format, uploaded manually by the shop | back-office to MKM | Feasible; upload path to verify |
| Official 3rd Party App (button "list on MKM", sync) | both | Blocked until Cardmarket reopens or grants access |
| Existing API partner (for example TCGPowerTools) | back-office to MKM | Feasible; third-party dependency and fees |
| Read the MKM stock back into the DB | MKM to back-office | Not feasible without the API |

### Suggested steps

1. With a professional Cardmarket account, check whether a native stock import exists (Account > Stock > Import) and which format it accepts. Sources conflict: Listrune says yes, NeoSatoshi and Lumex Pro found none.
2. Specify an "export to Cardmarket format" feature: columns `idProduct`, quantity, price, condition (MT to PO), language id (1 English, 2 French, and so on), `isFoil`. Map Scryfall ID to MKM `idProduct` for Magic.
3. Handle the `isFoil` semantics per game (Magic foil, Pokemon reverse holo, Yu-Gi-Oh never flagged).
4. Contact Cardmarket support to request 3rd Party App access or partner status, with a use-case file (number of shops, OAuth model).
5. Put the integration behind a port such as "external sales channel" so the official API or a partner can be plugged in later.

## Points of attention

- Do not use browser automation or unofficial extensions to push stock: risk for the shops' accounts and for the terms of use. Cardmarket terms of use were not reviewed.
- If the API is ever obtained, always paginate `GET /stock` and disable automatic 307 redirect following (the OAuth signature becomes invalid and yields 401 or 403).
- Product mapping (Scryfall ID to `idProduct`) is the largest technical effort, with or without the API.

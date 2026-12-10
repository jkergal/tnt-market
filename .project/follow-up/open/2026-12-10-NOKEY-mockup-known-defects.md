---
origin: NOKEY
date: 2026-12-10
priority: low
status: open
---

# Follow-up: Fix the known defects of the consolidated mockups

## Context

The eight consolidated UI mockups (`specs/mockup/tnt/*/consolidated/`) are the visual source of truth for the screens of `.project/ux.md`. Their READMEs record known defects that were accepted at consolidation time. The `consolidated/` folders are read-only: these defects MUST be fixed when the screens are implemented (feature 002 design system, then the screen features 004, 007, 008, 011 and 012 of `.project/roadmap.md`), never by editing the mockups.

## What remains to be done

| # | Mockup | Defect | Fix at implementation | Feature |
| --- | --- | --- | --- | --- |
| 1 | `stock-entry` (`assets/`) | `dragons-rage-channeler-mh2-130`, `grief-mh2-88` and `endurance-mh2-171` show other cards (Goblin Traprunner, Hell Mongrel, Sanctum Weaver). | Use real Scryfall images; never reuse these sample assets in fixtures. | 007 |
| 2 | `stock-entry` | The back-office top bar "Rechercher ou agir…" field is too narrow between 1280 and 1440 px (the `Ctrl K` key cap overflows). | Build the top bar from the `stock-management` frame, which fixed it. | 002, 003 |
| 3 | `order-preparation` | At 320 px, "Marquer comme manquante" overflows the pick list. | Let the button wrap or shrink its label at 320 px. | 011 |
| 4 | `stock-entry` | Below 768 px, "Annuler" of the last add is not reachable (the footer only shows the "Session" button). | Give the last add an undo control on mobile (`.project/ux.md` 8.9 open point). | 007 |
| 5 | `search-results` | The header DOM order differs from `card-page` (accepted keyboard-order gap). | Use one storefront header with a single DOM order on every screen. | 002, 004 |
| 6 | Back-office frame | The logo link is 30 px tall, under the 44 px touch target on mobile. | Make the logo link at least 44 px tall below 768 px. | 002, 003 |
| 7 | `stock-entry` | At 1366×650 the "Plusieurs exemplaires" row is below the fold of the stage. | Accepted for now; options: compact "Pour cet ajout" chips, smaller card, taller stage top. Decide in the plan of 007. | 007 |
| 8 | `search-results` | Mana symbols are approximate inline SVGs. | Replace them with the real mana symbol assets. | 004 |
| 9 | `dashboard` | The back-office top bar is tight between 768 and 1279 px with the extra "Accueil" section. | Check the bar with all six sections at 768 and 1024 px when the frame is built. | 003, 012 |
| 10 | `stock-entry` | The "Évolution du prix" sentence ("En nette hausse : +2,70 € (+8,7 %)") uses an older three-state wording. | Use the five levels of `.project/ux.md` 4.12 (that example is "Hausse"). | 007 |

Close this follow-up when every row is fixed or explicitly dropped in a feature plan.

## Points of attention

- Do not edit the `consolidated/` folders or rerun `/ui-mockup` to fix these: the mockups stay as frozen references.
- Related documents: `.project/ux.md` (section 3, screens 8.2, 8.9, 8.12, 8.18), `.project/roadmap.md` feature 002.

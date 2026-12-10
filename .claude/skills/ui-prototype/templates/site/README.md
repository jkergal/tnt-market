consolidated_on: {{TODAY}}

# {{SITE_TITLE}} — prototype site

Disposable interaction-validation artifact, outside the spec-driven gates. Never promoted as-is: downstream spec or design skills consume the validated decisions.

## How to open

```powershell
pnpm dlx serve specs/prototype/{{SHOP}} -l 4173
```

Then open `http://localhost:4173/` (site map). Never open the files directly: the pages share `localStorage` and use root-relative URLs. `?reset` on any page, or « Réinitialiser », returns to the seed data.

## Pages

| Path | Frame | Source mockup | responsive | Status | States covered |
| --- | --- | --- | --- | --- | --- |

## Frames

| Frame | Markup and CSS copied from | CSS file |
| --- | --- | --- |

## Data model

`STORE_VERSION`: 1 (`shared/store.js`).

| Entity | Fields | Read by | Written by |
| --- | --- | --- | --- |

## Cross-page effects

- (action on page → what changes on which pages)

## Faked

- (faked behavior → where)

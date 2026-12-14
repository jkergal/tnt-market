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

## Motion

The motion reference of the site: every page built or changed applies this catalogue with `SITE.fx`, without being asked (`.claude/skills/ui-prototype/site.md`, "Motion"). A missing pattern is added to `shared/fx.js` and here in the same call. Say which values come from the mockup and which are a proposal (no anchor).

- **Tokens** (`shared/base.css`): `--duration-fast` 120ms, `--duration-base` 180ms, `--duration-slow` 320ms, `--duration-settle` 1600ms, `--ease-out`, `--ease-in`, `--ease-in-out`, `--fresh-bg`. JS reads them with `SITE.tok()`.
- **Helpers** (`shared/fx.js`, `SITE.fx`): `run`, `enter`, `pop`, `grow`, `bump`, `fade`, `shake`, `stagger`, `flash`, `grab` + `leave`, `exit`; no-ops when motion is off.
- **Rules**: only `transform` and `opacity` move (paint-only exceptions listed here); only what changed across a render animates (snapshot before, diff after), so typing and live updates replay nothing; nothing waits for an animation; closing is the reverse of opening, a little faster, ease-in.
- **Off switch**: `prefers-reduced-motion`, or « Animations » in the mock bar (`SITE.motion()`, `data-motion` on `<html>`).

### Catalogue (applies to every page)

| When | Motion | How |
| --- | --- | --- |
| A control is pressed | shrinks while pressed (`scale` 0.96, primary 0.98); hover and state colours ease over 180 ms | CSS `:active` + `transition` |
| A toggle, check box or segment takes a new state | pops (0.86 → 1.08 → 1) | `fx.pop` |
| Content replaces its skeleton, or a list changes | items rise 6px one after the other (18 ms apart, 10 at most) | `fx.stagger` |
| A small element appears (chip, badge, counter) | grows in | `fx.grow` |
| A number changes | the new value rises (up) or drops (down) into place | `fx.bump` |
| A text changes in place | fades to the new text | `fx.fade` |
| A layer opens (popover, dropdown, panel, drawer, sheet, dialog) | grows from its trigger or slides in from its edge; the scrim fades in | `fx.enter`, `fx.run` |
| A layer closes (every way: button, Escape, click outside, validation) | the reverse, faster, ease-in; focus already back on the trigger | `fx.grab` before the render + `fx.leave` after, or `fx.exit` |
| A stored value changed (save, edit, undo, another tab) | success tint that settles over 1.6 s; changed numbers bump | `fx.flash` + `fx.bump` |
| An action succeeded | feedback on the trigger and a bump on its destination | `fx.pop` / `fx.grow` + `fx.bump` |
| A value is refused | the field or its message shakes once | `fx.shake` |
| Other content without a reload (version, tab, step) | the new content fades or slides in 4–6px | `fx.enter` |
| Toast | rises in, slides out | `shared/base.css` |

Never animated: the first paint of static content, anything while the user types, scrolling done by the page.

### Per page

- (page → what it adds beyond the catalogue)

# Primitive Systems · system.md

The single source of truth for how anything built with Primitive Systems looks, spaces, reads and behaves. It is the brief a coding agent gets before it touches UI. Clear constraints make fewer mistakes. When a rule and a hunch disagree, the rule wins.

> Describes version 0.14.1. Lines tagged **[P]** are *proposed*: they go further than what the code enforces and still need Max's confirmation (see Open questions). Everything untagged is taken from `src/tokens/theme.ts`, `src/tokens/builder.ts`, `src/rules/rulebook.ts`, `seeds/`, `src/components/*`, `src/copy/voice.ts` and `skills/primitive-systems/SKILL.md`.

## 0. Precedence

1. `src/tokens/theme.ts` is the only place a value lives. This file describes it; it never overrides it.
2. `src/rules/rulebook.ts` (rendered as `RULEBOOK.md`) is enforced by `pnpm test`. A rule here that contradicts it is a bug in this file.
3. This file. Anything not covered: ask for the component (`search_components` / `suggest_ui`) before inventing one.
4. If you cannot satisfy two rules at once, stop and report. Do not add an exception silently. New exceptions are written into `rulebook.ts` with a reason, never into a component.

## 1. Identity

Primitive Systems is **flat, quiet and exact**. A screen is paper (`canvas`), one step of grey (`surface`, `control`), black ink, and a single 0.5px hairline. It has no colour, no shadow, no gradient and no decoration. Hierarchy comes from fill step, weight (400 / 500) and ink vs muted ink: never from colour, size inflation or depth.

It is recognisable by these seven marks. If a screen is missing one, it is not Primitive:

1. **Monochrome.** Only the named colour tokens. No accent hue, no status hue.
2. **One stroke.** 0.5px hairline in `ring`, drawn complete on all four sides. Nothing else draws an edge.
3. **No elevation.** Surfaces are separated by fill and hairline. Overlays use a `backdrop`, not a shadow.
4. **Two text sizes.** 14/18 and 16/20, weights 400 and 500. Geist Mono for badges, kbd and code only.
5. **The 4/8 grid** with exactly one documented 6px exception (menu items).
6. **Dim focus.** A 2px low-contrast ring, never a solid outline.
7. **Primitive8 icons**, outline, stroke 1.5, 14 or 16px.

### What Primitive Systems is NOT

- Not Components / Component Factory (`max-pantom/component-factory`): no drop shadows, no 24px card radius, no borderless soft cards, no accent blue or highlight yellow, no serif face, no `light` 300 weight, no `g(n)` helper, no 352px cards, no 12 / 22 / 48px type steps. *(Structure of that rulebook is borrowed; its look is not.)*
- Not a generic Tailwind / shadcn / Material look. No ring-offset focus, no `shadow-sm`, no `rounded-xl`, no gradient buttons.
- Not a playground or visual factory. It is a component library with a rule book, a checker and an agent API.
- Not dense dashboard chrome: whitespace is part of the system.

## 2. Colour

### 2.1 Named tokens only
Components and apps reference `var(--p8-color-<role>)`. Never raw hex / rgb / hsl in component source or app code. Changing the theme file changes every app.

### 2.2 Roles (shipped values from `theme.ts`)

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `canvas` | `#FFFFFF` | `#1D1D1D` | Page background. Dialog, sheet, navbar and switch-thumb fill. |
| `surface` | `#F0F0F0` | `#1D1D1D` | Cards, alerts, toasts, stat cards, popover/menu panels, app-shell sidebar. In dark it equals canvas: the hairline alone separates it. |
| `control` | `#EEEEEE` | `#2A2A2A` | Resting fill of buttons, inputs, selects, checkboxes, icon buttons, empty-state icon disc. Also hover fill of ghost / flat / nav items. |
| `control-strong` | `#E5E5E5` | `#373737` | Hover and pressed fill of controls; selected tab, active menu/nav item, badge fill, avatar fill, switch track (off), hover/focus fill of text fields. |
| `ink` | `#000000` | `#E1E1E1` | Primary text, primary-button fill, checked fill, tooltip fill. |
| `ink-inverse` | `#FFFFFF` | `#1D1D1D` | Text on `ink` fills. |
| `ink-muted` | `#666666` | `#A8A8A8` | Secondary text, labels, hints, inactive tabs, muted icons. |
| `placeholder` | `#C0C0C0` | `#C0C0C0` | Placeholder text only. Never required information (about 1.8:1 contrast is a documented exception). |
| `backdrop` | `#00000033` | `#00000080` | Behind dialogs and sheets. |
| `ring` | `#91919140` | `#7A7A7A40` | The hairline. |
| `ring-focus` | `#9191914D` | `#7A7A7A4D` | The focus stroke. |
| `syntax-1…4` | `#000000 #3A3A3A #595959 #666666` | `#F2F2F2 #CCCCCC #B4B4B4 #A8A8A8` | Code-block greys. Every shade passes 4.5:1. |

Seed provenance (`seeds/seeds.tsx`, Paper, Nov 17 2026): row `#F0F0F0` on white, field `#F4F4F4` / hover `#E5E5E5`, ink `#000`, placeholder `#C0C0C0`, ring `#91919140` at 0.5px; dark `#1D1D1D`, fields `#2A2A2A` / `#373737`, ink `#E1E1E1`, ring `#7A7A7A40`. The shipped `control` is `#EEEEEE` (changed in `5d66133`, not `#F4F4F4`). Shipped tokens win.

### 2.3 Two-seed derivation
This applies to **custom** themes. The shipped default palette in 2.2 is hand-set in `theme.ts`: running the formulas on its own seeds gives slightly different values (for example dark `ink-muted` and `placeholder`), so do not regenerate the default with them.

A custom theme is **two colours per mode: `ink` and `canvas`** (`#RRGGBB`), plus one radius step. Everything else is derived by `buildTheme` (`src/tokens/builder.ts`, CLI `npx primitive theme --ink --canvas --radius`, MCP `build_theme`). `mix(a, b, t)` is a linear RGB blend from a (t=0) to b (t=1).

| Role | Light | Dark |
| --- | --- | --- |
| `surface` | `mix(canvas, ink, 0.06)` | `canvas` |
| `control` | `mix(canvas, ink, 0.067)` | `mix(canvas, ink, 0.066)` |
| `control-strong` | `mix(canvas, ink, 0.10)` | `mix(canvas, ink, 0.13)` |
| `ink-inverse` | `canvas` | `canvas` |
| `ink-muted` | `mix(ink, canvas, 0.4)`, lowering t in 0.02 steps until contrast vs `control-strong` ≥ 4.5 | same |
| `placeholder` | `mix(ink, canvas, 0.75)` | same |
| `ring` | `mix(ink, canvas, 0.57)` + alpha `40` | `mix(ink, canvas, 0.5)` + alpha `40` |
| `ring-focus` | same colour, alpha `4D` | same colour, alpha `4D` |
| `backdrop` | `#00000033` | `#00000080` |
| `syntax-2 / 3 / 4` | `mix(ink, muted, 0.4 / 0.75 / 1)` | same |

Radius input is 4, 8, 12 or 16 (default 8): it sets `radius-8 = r`, `radius-12 = r + 4`, `radius-16 = r + 8`. A theme **passes** only if `ink` and `ink-muted` reach ≥ 4.5:1 on `canvas`, `surface`, `control` and `control-strong` in both modes. Never ship a failing theme: `build_theme` reports `passes: false`, but the CLI still emits the CSS (it warns only with `--out`), so check the result.

### 2.4 Light and dark
- Same tokens, same geometry. Dark is selected with `[data-theme="dark"]` on a root element; light is `:root`. Components never branch on mode.
- Dark `surface` equals `canvas`, so cards in dark are defined **only** by the hairline. Never "fix" this with a lighter fill or a shadow.
- Ink in dark is `#E1E1E1`, not white. Never use pure white text on dark.

### 2.5 Status and semantic colour
The system has **no status hues**. This is deliberate:
- Alert / Banner / Toast tone changes the **icon** (`info`, `warning`, `check-circle`), never colour.
- Direction in Stat Card is shown by an arrow, never by colour alone.
- An invalid Field outlines the input with a hairline in **ink** (not red); the error message is `ink`, weight 500, and replaces the hint.
- Destructive actions are named in words ("Delete project"), placed last after a divider, and confirmed in a Dialog. They are not red.
- **[P]** A status is always carried by *words + icon*, optionally a Badge. A new colour token needs an explicit decision by Max (see Open questions).

### 2.6 Fill selection (decision table) [P]
| Situation | Fill |
| --- | --- |
| Page | `canvas` |
| A grouped panel on the page | `surface` + hairline |
| Anything clickable at rest | `control` |
| Hovered / pressed / selected | `control-strong` |
| The single main action, checked state, tooltip | `ink` with `ink-inverse` text |
| Overlay panel (dialog, sheet, navbar) | `canvas` + hairline |
Never stack `control` on `control` (a control inside a control-filled region): move up to `control-strong` or use ghost.

## 3. Geometry

### 3.1 Space tokens (`--p8-space-N`)
`4 · 6* · 8 · 12 · 16 · 20 · 24 · 32` (plus `2*`).
\* `6` is for menu-item horizontal padding only. `2` is for insets, outline offsets and 2px-wide marks (switch thumb, password toggle, selected swatch, timeline playhead); it is never padding, margin or gap. (Data lists use a 4px line gap; the "2px or 4px" line in `BUILD.md` is superseded by the rule book: `gap` is 4 / 8 / 12 only.)

### 3.2 The contracts

| Surface / part | Padding (block / inline) | Gap | Radius |
| --- | --- | --- | --- |
| **Control** (button, text input, textarea, select, icon button, tab, segment, page button, list row) | 8 md or 12 lg / **12** | 8 icon↔label | 8 |
| **Card, dialog, sheet, popover panel, alert, toast, disclosure, stat card, banner** | **12 / 16**, or 16 / 16 (`padding="even"`, or sheet) | 12 | 8 (dialog, alert, toast, card); 12 for menu / toolbar / bordered empty state / template panel / framed app shell |
| **Menu panel** | 4 all round | 4 | 12 |
| **Menu item** | **4 / 6** | 12 between label and shortcut | 8 |
| **Tabs** | 8 / 12 per tab | **12** between tabs | 8 |
| **Data list** | none | **4** (or 8 roomier) between lines; 12 between term and value | n/a |
| **Badge** | 4 / 8 | n/a | 4 |
| **Field** (label + input + hint/error) | none | **4** | n/a |
| **Toolbar** | 4 all round | 4 | 12 |
| **Stack / page sections** | none | **12** | n/a |
| **Table cell / header** | 8 / 12 | n/a | n/a |
| **Navbar** | 8 / 16 | 12 | n/a (bottom hairline) |
| **App shell: sidebar** | 12 / 12 | 12 (head↔nav), 4 between nav items | n/a (right hairline) |
| **App shell: header / content** | 12 / 16 header, 16 / 16 content | 12 | n/a |

Gaps that exist: **12** (default), **4** (stacked text lines, dense groups, field parts, menu items), **8** (icon next to label inside a control; toast stack; empty-state actions), and 12 for tabs. Nothing else.

Wrapper exceptions (documented in `rulebook.ts`): a container whose children carry their own control padding may inset by 4 (toolbar, menu, combobox / multi-select / mention lists, palette). Fixed-size targets (calendar day 32, swatch 24, rating star 24) have no padding.

### 3.3 Radius
`radius-4` (badge, kbd, small inline) · `radius-8` (default: every control and card) · `radius-12` (floating panels and framed regions) · `radius-full` (avatar, switch, pill-shaped progress). `radius-16` exists as a token but no shipped component uses it: **[P]** reserve it, do not reach for it.
Nested radius **[P]**: an inner element's radius is never larger than its container's. Concentric look comes from the 12 / 8 pair (panel 12 containing item 8 with a 4 inset).

### 3.4 Size tokens (`--p8-size-N`)
`16 20 24 28 32 40 48 64 72 96 · 160 240 320 400 500 720`. Use for fixed boxes only: checkbox 16, switch 40×24 (thumb 20, stretches to 28 while pressed), avatar 24 / 32 / 40, calendar cell 32, empty-state icon disc 48, collapsed sidebar 72, sidebar 240, menu min-width 240, stat card min 240, toast min 320, data list min 320, sheet 320, dialog and alert and divider and list row 400, text field / field / table / template page 500, framed app shell 720.
Field widths are 500 and shrink to their container (`max-width: 100%`). Do not set custom widths on fields; wrap them.

## 4. Typography

| Token | Value |
| --- | --- |
| `type-family` | `"Inter", system-ui, sans-serif` |
| `type-mono` | `"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace`, tracking `-0.02em` (`tracking-mono`) |
| `size-sm` / `line-sm` | 14px / 18px: **controls, UI text, body in dense UI, labels, hints** |
| `size-md` / `line-md` | 16px / 20px: **titles, headings, card titles, dialog titles, reading text, `lg` controls** |
| weights | `400` (`type-weight`), `500` (`type-weight-strong`). No 300, 600, 700. |

- Text is **only** those two size/line pairs and two weights, always through `text('sm' | 'md')` / `type-*` tokens. No other size, no `rem`, no `em` sizing, no letter-spacing outside mono.
- Hierarchy order: tone (`ink` → `ink-muted`), then weight (400 → 500), then size (14 → 16). Do not skip to size.
- Headings are medium weight, `md` (or `sm`) size, `ink`. Choose the **level** from the document outline (one `h1` per page, no skipped levels) and the **size** from the design: never pick a level for its size.
- **Geist Mono** appears only in: Badge (default `font="mono"`), Kbd, Code Block / inline code, menu shortcut hints, and counts/status in a badge. Not for headings, buttons, body text, or "techy" decoration.
- Sentence case everywhere (see 9). Numbers that change do not shift layout: Live counts, timers and tables of figures use `font-variant-numeric: tabular-nums` (built into table cells, pagination, calendar days, stat values, timer, number and code inputs).
- **[P]** Line length for reading text: keep to roughly 60–72 characters (`size-320`…`size-500` wrappers). Truncate with an ellipsis only when the full text is available elsewhere (title attribute, detail view).

## 5. Borders, hairlines and elevation

- **One stroke:** `border-hairline` = 0.5px in `ring`. It is drawn as an inset `outline` with `outline-offset: -0.5px` (so it is pixel-complete on all four sides and has no layout impact), or as a single-side `border-*` for dividers (navbar bottom, app-shell sidebar right, table rows, Divider).
- **Never** box-shadow rings, `1px` borders, double borders, or coloured borders. Three drawings are heavier than a hairline on purpose: the 2px `ink` marker on a selected swatch or timeline clip, the 2px `canvas` gap between stacked avatars, and the radio's filled ring.
- **No elevation shadows.** `box-shadow` is the 2px focus stroke only. One exception: the colour picker thumb, which needs a ring to stay visible on any colour.
- **No decorative gradients.** Gradients appear only where they are the data: the colour picker area and hue bar, and the media timeline ruler.
- Which things get a hairline: cards, dialogs, sheets, popovers, menus, toolbars, alerts, toasts, stat cards, disclosure, bordered empty states, ghost buttons, checkboxes, the switch thumb, the framed app shell.
- Which things do not: resting buttons and fields (fill only), list rows, tabs, menu items, badges (outline variant only), the primary button.
- Separation order **[P]**: whitespace → fill step → hairline. Add a divider only between regions, not between every list item (use spacing).
- **Overlays:** `canvas` fill + hairline + `backdrop` behind. `z-index`: popovers and dropdown lists 40, overlays 50, toasts 60.

## 6. Interactive states and motion

| State | Rule |
| --- | --- |
| Rest | Fill `control` (or transparent for ghost / flat / tab / nav item). |
| Hover | `control-strong` fill. Ghost and flat buttons, list rows, nav items hover to `control`. Primary: fill stays `ink`, `opacity: 0.8` (`opacity-hover`). Muted text (tab, nav item) goes to `ink`. |
| Pressed | `control-strong`; switch and slider thumbs stretch into a pill while pressed. |
| Selected / current | `control-strong` fill + `ink` text (tab, menu item, nav item). Use `aria-selected` / `aria-current="page"` / `aria-checked`. Checked checkbox and switch: `ink` fill. |
| Focus-visible | A dim **2px** stroke: `box-shadow: 0 0 0 2px var(--p8-color-ring-focus)`. Text fields instead take the hover fill (`control-strong`) and no ring. No solid outline ring, no offset ring. The browser outline is replaced by a transparent one, which still shows in forced-colors mode. |
| Disabled | `opacity: 0.5` and `cursor: not-allowed`. Nothing else: no colour change, no strikethrough. |
| Invalid | Field outline becomes a hairline in `ink`; message replaces the hint. |
| Loading | Spinner (`ink-muted`, 16 / 20 / 24, waits under ~10s), Skeleton (text, card, table, list, image variants) for content with known shape, Progress when the percentage is known. Never a spinner and a skeleton together. |
| Empty | Empty State: icon, title "No {things} yet", one sentence, one primary action. |
| Error | Alert (inline) or Dialog (needs a decision). Never colour alone. |

**Motion:** `motion-fast` = 150ms, `motion-ease` = `cubic-bezier(0.2, 0.8, 0.2, 1)`. Use only for `background`, `opacity`, `rotate` (disclosure chevron), `width` / `left` (switch, sidebar collapse), `height` (disclosure), `color`, `border-width` and `text-decoration-color` (links, radios, nav and toggle items). Nothing bounces, slides far, or lasts longer than 150ms. `prefers-reduced-motion: reduce`: the theme CSS sets `motion-fast` to 0ms (every transition off) and holds pulsing placeholders and typing dots still; the carousel jumps without smooth scrolling. The spinner keeps turning, since it is the only sign of progress. Always time transitions with the token.

## 7. Icons (P8 icon pack, mandatory)

- Source: **https://factory.primitive8.cc/icons** (Icon Factory, `max-pantom/icon-factory`). The library vendors the used subset in `src/icons/pack.json` (51 icons at 0.14.0). **No Lucide, Heroicons, Phosphor, Feather, Material, emoji-as-icon, or hand-drawn SVG.**
- **Outline** variant only, **stroke 1.5**, round caps and joins, `fill: none`, `stroke: currentColor`. Stroke width does not scale: a 14 has the same weight as a 24.
- **Sizes: 14 or 16 px**, as a prop. Each size is its own drawing; never scale a 16 to 14 or vice versa. Icons are drawn with `viewBox="0 0 N N"` equal to the size.
- Which size **[P]**: 14 inside `sm` controls, badges, disclosure chevrons, checkboxes; 16 in `lg` controls, list rows, nav items, toolbars, alerts, icon buttons, empty-state discs.
- **Colour inherits** (`currentColor`): ink in controls, `ink-muted` for leading / trailing affordances. Never a hex, never an accent.
- Icon next to its label inside a control: gap **8**. `aria-hidden="true"` when the label is visible; an icon-only control needs an `aria-label` (Icon Button, Toolbar).
- Vendored set at this commit: `arrow-right check plus search chevron-down moon close copy sun chevron-right info bell inbox settings mail download lock link warning user home list file chevron-up more-horizontal tag calendar filter clock command eye external-link minus folder chevron-left menu check-circle edit trash star upload play pause scissors magnet zoom-in zoom-out skip-back skip-forward video music`.
- Need an icon that isn't there? Take it from the factory pack (add it to `pack.json` in all needed sizes) or ask. **Never substitute another icon library.**
- Loaders and charts (spinner, skeleton, progress ring) are drawings, not icons, and are exempt.
- **Metaphor-first factory slugs vs vendored names:** the factory names icons by metaphor (e.g. `orbit-search`); the library vendors plain names. **[P]** Refer to the vendored name in code and the factory slug in discussion.
- In apps built with Primitive Systems, brand marks are the only non-pack glyphs permitted, and only as the logo.

## 8. Components

96 components + 5 screen templates at 0.14.0. One definition each (`src/components/*`), generated for **Astro, Next.js (React/TSX), Svelte, Tailwind, plain HTML (inline CSS), SCSS** and the `<p8-*>` runtime. Never hand-write one that exists; never copy markup between frameworks; ask `get_code` for the target framework.

### 8.1 Pick the right one

| Need | Use | Not |
| --- | --- | --- |
| Main action | **Button** `primary` (one per view or dialog) | two primaries side by side |
| Secondary action | Button `ghost` (hairline) or default | a coloured button |
| Icon-only action | **Icon Button** (needs `aria-label`) | Button with no label |
| Related alternatives to one action | Split Button | a menu of unrelated actions |
| Group of one idea | **Card** (16/12; `even` for media) | nested cards, >1 footer action |
| Text field / long text | **Text Input** / **Textarea** (always labelled) | placeholder as label |
| Label + hint + error | **Field** | hand-built stacks |
| Pick from a list | Select (native, ≤ ~7) · Radio Group (2–5) · Combobox · Multi-select | Select for 2 options |
| On/off applying immediately | **Switch** | Switch when Save is needed (Checkbox) |
| Peer views of the same content | **Tabs** (≤ 5, 1–2 word labels) | Tabs for steps (Stepper) |
| 2–4 instant view switches | Segmented Control / Toggle Group | page navigation |
| Actions list | **Menu** / Dropdown Menu / Context Menu (≤ 7, destructive last, no nesting) | page navigation (Sidebar Nav) |
| Page navigation | Navbar (≤ 5 links) · Sidebar Nav · Breadcrumbs · Pagination | Menu |
| Read-only label / value facts | **Data List** (4 gap) · Key Value (one fact) | Table for 2 columns |
| Tabular data | Table · Data Table | tables for layout |
| Optional detail | **Disclosure** / Accordion | hiding what's needed to finish |
| Status / count | **Badge** (mono, 1–2 words, not clickable) · Tag (removable chip) | clickable Badge |
| Blocking decision | **Dialog** (one question, verb on confirm, no dialog-in-dialog) | Dialog for a notice |
| Transient confirmation | **Toast** (≤ 3 at once, `role=status`) | Toast for an error needing a decision |
| Persistent message | Alert (one) · Banner (one per page, top) | stacked alerts |
| Small supporting panel | Popover · Hover Card · Tooltip (few words, trigger focusable) | essential info in a tooltip |
| Nothing here yet | **Empty State** / Empty Page | for errors (Alert) |
| Separator | **Divider** (hairline, vertical between side-by-side) | divider between each row |
| Whole screens | `list_templates` / `get_template`: sign-in, settings, dashboard, list-detail, empty page | assembling from scratch |

First-class set (BUILD.md): button, text input, textarea, card, menu, tabs, divider, disclosure, data list. Follow-ons: select, checkbox, switch, badge, tooltip, dialog, toast, avatar, empty state, icon button, link. The full catalog is `list_components`; every component ships do/don't guidelines (`src/components/guidelines.ts`, read via `get_component`).

### 8.2 Contracts for the core set (verified from source)

- **Button**: `variant` default | primary | ghost; `size` md (14/18, 8/12) | lg (16/20, 12/12); `icon` from the pack, `iconSize` 14 | 16, `iconPosition` start | end; `fullWidth`; `disabled`. Default fill `control`, hover `control-strong`; primary fill `ink`/`ink-inverse`, hover `opacity 0.8`; ghost transparent + hairline, hover `control`. Radius 8, weight 400, gap 8. Labels start with a verb, 1–3 words.
- **Card**: column, gap 12, padding 12/16 (`padding="even"` → 16/16), radius 8, `surface` fill + hairline (`bordered=false` removes it). Title 16/20 weight 500, body 14/18 400; text block gap 4; at most one action row.
- **Text Input / Textarea / Select**: control surface at 100% width up to 500; 14/18 (`lg` 16/20); hover `control-strong`; focus = hover fill; placeholder `placeholder`; select is native with a `chevron-down` at 12px from the end. Label sits above with gap 4, 14/18 weight 500.
- **Menu**: panel `surface`, hairline, radius 12, padding 4, item gap 4, min-width 240; items 4/6, radius 8, 14/18, label left and shortcut right in mono `ink-muted`; `---` is a Divider.
- **Tabs**: row gap 12; each tab 8/12, radius 8, inactive `ink-muted` on transparent, active `ink` on `control-strong`; roles `tab`/`aria-selected`.
- **Disclosure**: surface 12/16, radius 8, min-width 320; summary 14/18 weight 500 with a 14px `chevron-right` that rotates 90°; body `ink-muted`, 8 above.
- **Data List**: label `ink-muted` left, value `ink` right-aligned, gap 4 (or 8); 14/18.
- **Badge**: 4/8, radius 4, mono 14/18, `control-strong` fill; `outline` (transparent + hairline) or `solid` (`ink`); `font="normal"` switches to Inter.
- **Dialog**: 400 wide, padding 16, gap 12, radius 8, `canvas` fill + hairline, backdrop, footer right-aligned gap 12; title 16/20 medium, body 14/18 `ink-muted`. Escape, backdrop click and Cancel close; focus is trapped.
- **Toast**: bottom-right corner stack 24 from edges, gap 8, min-width 320, 12/16, `surface` + hairline (or inverted `ink`), auto-dismiss (0 keeps).
- **Alert**: 400 wide, 12/16, radius 8, `surface` + hairline, icon 16 (info / warning / check-circle) + title 500 + body `ink-muted` (gap 4); `role="alert"`.
- **Empty State**: centred column gap 12, padding 32/16, icon disc 48 (`control`), title 16/20 medium, text `ink-muted` max 320, one primary + optional ghost, gap 8.
- **App Shell**: sidebar 240 (collapses to 72 icon rail), `surface` + right hairline; nav items 8/12 gap 8 radius 8, current `control-strong`; header 12/16 with `h1` 16/20 medium and one primary action; content area scrolls, 16 padding.

## 9. Voice and copy (house voice, `src/copy/voice.ts`)

Calm, short, plain. Talk to the person as "you".
- **Sentence case.** Never Title Case a button, label or heading.
- **Buttons start with a verb**, 1–3 words: "Save changes", never "Submit", "OK", "Yes", "Click here".
- **Errors say what happened, then how to fix it.** No "Oops", no blame, no exclamation marks, no raw codes.
- **No exclamation marks, no "please", no apologies, no jargon.**
- **Empty states teach:** title "No {things} yet", description of what appears and how to start, one action "New {thing}".
- **Confirmations are past tense with a full stop:** "Project saved."
- **Destructive confirms name the thing and say what is lost;** the confirm button repeats the verb: "Delete project? / This removes the project and its files. You can't undo this. / Delete project".
- Length: buttons ≤ 3 words, headings ≤ 60 chars, messages ≤ 140 chars (`check_copy` only warns on buttons from 5 words up).
- No full stop on buttons, labels, headings or titles; full stops on sentences; use `…` not `...`.
- No emoji. **[P]** Use a middle dot (·) to separate inline meta.
- Use `suggest_copy` to write and `check_copy` to check text.

## 10. Layout and page composition

Everything below is built from the contracts in 3.2. Do not invent spacing.

**Page frame [P: composition, values verified from App Shell / Navbar / templates]**
- Application: **App Shell**. Sidebar 240 (surface, right hairline) → page header 12/16 with `h1` and the single primary action (bottom hairline) → scrolling content, 16 padding. Marketing / simple pages: **Navbar** (8/16, `canvas`, bottom hairline, ≤ 5 links, current link `aria-current="page"`).
- One `h1` per page. Section titles are 16/20 medium; sub-labels 14/18 medium.
- Vertical rhythm: items in a section 12; text lines 4; regions separate with a hairline or 24/32 padding **[P]** (never a gap other than 4/8/12).
- Content width: single-column forms and reading content stay within `size-500`; wide regions (tables, charts) scroll inside a `min-width: 0; overflow: auto` wrapper, not the page.
- Responsive: columns collapse before content shrinks below `size-320`; templates use `flex-wrap` and `repeat(auto-fit, minmax(size-160 | size-240, 1fr))`. Navbar links scroll sideways instead of wrapping. Minimum touch target is 32px (rule `touch-target`). Controls drawn smaller (menu item, checkbox, switch, radio, close buttons) keep their size and carry an invisible 32px hit area; do not shrink padding to fit. Tightly stacked tree rows, inline links and a few other cases are listed exceptions in `rulebook.ts`.

**Patterns**
- **Toolbar:** icon buttons only (no text buttons), separated by vertical Dividers, ≤ ~7 actions, panel radius 12.
- **Form:** Field (label above, hint or error below; error replaces hint), 12 between fields, one primary button in the footer row, right-aligned. Validate on submit, then as people fix errors; say how to fix; move focus to the first error; do not disable submit to hide errors; keep entered values when the server rejects.
- **Settings:** grouped Cards (16/12), Switches for immediate prefs, Selects for choices, a "danger" panel at the end (`surface` + hairline, still monochrome).
- **List → detail:** list of titles with one line of meta; first item preselected so the detail is never empty; no second list-detail inside.
- **Dashboard:** Stat Cards in an auto-fit grid (gap 12), then Chart / Table. Direction by arrow, not colour.
- **Sign-in:** one centred 400px panel on an empty page: heading + subtitle, Form, SSO as a secondary button, a link line.
- **Empty / error / loading:** Empty State (no data), Alert (failed), Skeleton (loading known shape), Spinner (short wait). The page keeps its navigation so people can leave.
- **Density:** one density only: controls 14/18 with 8/12 padding (md). `lg` (16/20, 12/12) is for hero inputs and primary calls to action, not for dense lists. Do not add "compact" or "comfortable" modes **[P]**.

## 11. Accessibility (checked by `pnpm rules`)
- Every button has text or `aria-label`; every field has a label (or `aria-label`); images have `alt`.
- Roles carry state: `aria-checked`, `aria-selected`, `aria-expanded`, `aria-current`, `aria-describedby` for errors.
- Ids are unique; no interactive element nested in another.
- Text contrast ≥ 4.5:1 in light and dark (placeholder excepted, and it never carries required information).
- Every clickable control can be hit in a 32px square.
- Dialogs trap focus and close on Escape; tooltips are hover **and** focus; infinite lists keep a keyboard "Load more".
- Do not use colour as the only signal (the system has none, so this holds by default).

## 12. Build only from the system (agent workflow)

1. Read this file and `RULEBOOK.md` (MCP `get_rules`) once per task.
2. Situation known, component not? `suggest_ui` ("user has no projects yet", "confirm deleting a file"). Whole screen? `list_templates` → `get_template`. Else `search_components`.
3. `get_component` for props, defaults and do / don't of each piece you use.
4. `get_code` / `compose_code` in the project's framework (if unsure: `html` or `p8`). Do not change generated class names; do not add inline px.
5. Put the theme in once: `get_tokens`, or `build_theme` for a custom two-seed palette, emitted as CSS variables.
6. After editing a project that uses the library: `lint_code` with `fix: true` (or `npx primitive lint src --fix`) on the files you changed, then handle what remains. To adopt in an existing project: `scan_code` / `npx primitive scan src`. To update older generated code: `diff_component` with the version you used.
7. Behaviour (toggle, tabs, menu, dialog focus trap, toast timers…) ships in the generated code. Do not reimplement it.
8. Connect: MCP `claude mcp add --transport http primitive-systems https://system.primitive8.cc/mcp` · skill `skills/primitive-systems/SKILL.md` · HTTP `/api` · CLI `npx primitive` · zero-build `<script src="https://system.primitive8.cc/p8.js">` then `<p8-button variant="primary">Save</p8-button>`.
9. Name, tagline and branding live **only** in `src/config/site.ts`. Never hard-code them in components, copy, MCP metadata or chrome.
10. Secrets never go in the repo or in chat; they live in gitignored files.

## 13. Guardrails

### MUST
- Use named tokens (`var(--p8-…)`) for every colour, space, radius, size, type and motion value.
- Keep padding / margin / gap to space 4 · 8 · 12 · 16 · 20 · 24 · 32 (6 for menu items only); gaps to 4 · 8 · 12.
- Give controls 12px left/right; cards 16/12 (or 16/16); menu items 6/4; tabs 12 apart; default gap 12.
- Use 14/18 or 16/20, weights 400 or 500, Inter; Geist Mono only for badges, kbd and code.
- Draw edges only with the 0.5px `ring` hairline (inset outline).
- Use the P8 icon pack, outline, stroke 1.5, 14 or 16px, `currentColor`.
- Show focus as the dim 2px `ring-focus` stroke; show disabled as 0.5 opacity + `not-allowed`.
- Give every component do / don't guidelines; every field a label; every icon-only control an `aria-label`.
- Use one primary button per view.
- Verify in light **and** dark.

### NEVER
- Raw hex / rgb / px / rem in component source or app code.
- Any `box-shadow` other than the focus stroke; any `1px`+ border; any decorative gradient or blur.
- Any colour that is not a named token; a red / green / blue status, accent or link colour.
- A font size, weight or family outside section 4; Title Case; exclamation marks; "Submit"; "Oops".
- An icon from another library, an emoji as icon, or a scaled icon.
- A gap other than 4 / 8 / 12; padding off the grid; `space-2` as padding, margin or gap.
- A decorative gradient or a raw named colour (`white`, `red`…).
- A solid or offset focus outline; a disabled state that changes anything but opacity and cursor.
- Two primary buttons; a card inside a card; a dialog from a dialog; stacked alerts / banners; a clickable badge; a tooltip with essential information.
- Hard-coded product name or branding.
- Components' look: 24px radius, soft shadow cards, accent blue, serif face, light weight.

## 14. Anti-patterns (what drift looks like)

| Drift | Why it breaks Primitive | Do this |
| --- | --- | --- |
| `shadow-md` on a card | no elevation | `surface` + hairline |
| `border: 1px solid #ddd` | one stroke, named tokens | inset 0.5px `ring` outline |
| Blue primary button / red danger | monochrome | `ink` primary; destructive in words, last, behind a Dialog |
| `rounded-xl` / 16–24px cards | radius is 8 (12 for panels) | `radius-8` / `radius-12` |
| `p-5`, `gap-6`, `gap-2` | off the 4/8 grid | 12, 16, 8, 4 |
| 13px / 15px / 20px headings | two text sizes | 14/18 or 16/20 medium |
| Mono for headings or "techy" labels | mono is for badges, kbd, code | Inter |
| Lucide icon, 24px icon, emoji | icon pack only | pack icon at 14 / 16 |
| Outline `ring-2 ring-offset-2` focus | dim focus | `ring-focus` 2px box-shadow |
| Greyed text for disabled | disabled is opacity only | `opacity-disabled` + `not-allowed` |
| Placeholder carrying the label | placeholder is 1.8:1 | visible label above |
| Title Case "Create New Project" | sentence case | "Create project" |
| Toast for a failed save needing a choice | toasts are transient | Alert or Dialog |
| Custom width on a field | fields are 500 and shrink | wrap the field |
| Hand-written button / card / modal | library defines it once | `get_code` |
| Per-app dark palette with its own greys | two-seed derivation | `build_theme` with ink + canvas |

## 15. Pre-ship checklist

1. Every value is a token: no raw hex / rgb / px / rem (`npx primitive lint src --fix` is clean).
2. Padding / margin / gap on the grid; gaps are 4 / 8 / 12; controls 12 inline; cards 16/12; menu 6/4; tabs 12.
3. Only 14/18 and 16/20; weights 400 / 500; mono only on badges, kbd, code.
4. Only the hairline stroke; no shadow other than focus; radius 4 / 8 / 12 / full.
5. All icons from the P8 pack, 14 or 16, stroke 1.5, outline, `currentColor`.
6. Hover, focus-visible, disabled, selected, loading, empty and error states exist and use section 6.
7. One primary button per view; no card in card; no stacked alerts; no clickable badges.
8. Light and dark both checked; contrast ≥ 4.5:1 for `ink` and `ink-muted` on `canvas`, `surface`, `control`, `control-strong`.
9. Every button has text or `aria-label`; every field a label; roles carry state; ids unique; keyboard works.
10. Copy follows the house voice (`check_copy` is clean).
11. No hard-coded brand; no secrets in the diff.
12. `pnpm test` and `pnpm rules` pass (when working in the library); `pnpm check` passes.
13. You used generated components, not hand-written copies.

## 16. Extending the system
- A new component is **one definition** in `src/components/` (props, style rules over tokens, a framework-agnostic node tree), do / don't guidelines in `guidelines.ts`, then `pnpm test && pnpm rules:md`.
- A new rule is data in `src/rules/rulebook.ts` so `get_rules`, `RULEBOOK.md` and the check change together.
- A new exception needs a `target` and a one-line `reason` in `EXCEPTIONS`. Prefer none.
- Changes to tokens go in `src/tokens/theme.ts` only. Record them in `src/changelog.ts` and cut a version.
- Never edit `RULEBOOK.md` or `CHECKBOOK.md` by hand (generated).
- Do not commit or deploy without Max's explicit ok.

---

## Open questions

1. **Status colour.** There are no status hues. A new colour token needs Max's decision.
2. **Focus visibility.** `ring-focus` is very faint, and a focused text field looks the same as a hovered one. Text contrast is checked; focus contrast is not. Keep, or strengthen?
3. **`radius-16`.** No component uses it. Reserve or remove?
4. **The remaining [P] lines.** Confirm each (then drop the tag) or delete it.

## Appendix A. Provenance
| Item | Source |
| --- | --- |
| Tokens (colour, space, radius, size, border, type, opacity, icon, motion) | `src/tokens/theme.ts` |
| Two-seed derivation | `src/tokens/builder.ts` |
| 16 rules + 30 exceptions | `src/rules/rulebook.ts` → `RULEBOOK.md` |
| Seeds (two hand-designed components, Paper) | `seeds/seeds.tsx`, `seeds/README.md` |
| Component list, props, style rules | `src/components/*.ts`, `CHECKBOOK.md` (96 pass) |
| Do / don't guidelines | `src/components/guidelines.ts` |
| House voice | `src/copy/voice.ts` |
| Agent surface | `AGENTS.md`, `README.md`, `skills/primitive-systems/SKILL.md` |
| Icons | `src/icons/icons.ts`, `src/icons/pack.json`; factory rules in `max-pantom/icon-factory` `ICONS.md` (stroke 1.5 at every size, each size its own drawing) |
| Structure of this document | modelled on Components' `SYSTEM.md` (constraints → type → colour → shadow → build-only-from-primitives → copy → self-check) |

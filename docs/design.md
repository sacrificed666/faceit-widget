# 🎨 Design system

The builder belongs to the family of FACEIT apps and speaks the same broadcast voice as FACEIT Stats: Montserrat, the FACEIT orange, panels with cut corners lit in their top corner, a light and a dark theme, short fades with a small rise and no springs.

## 🧱 Site tokens

`shared/styles/_tokens.scss` holds the colours of both themes and the contrast variants; `_mixins.scss` holds the type scale, breakpoints, the cut corners, the type voices, `chosen`, `touch-reach` and the focus ring.

## 📺 The broadcast voice

| Role                | Style                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| 🏷️ Page title       | 34-52 px, black italic capitals (`page-title`), sized so the longest word of a language fits                 |
| 📰 Block heading    | 14-16 px, black italic capitals (`display`)                                                                  |
| 🏷️ Labels           | 11 px, extra bold capitals with wide tracking, muted (`label-caps`)                                          |
| 🧭 Navigation, tabs | Bold capitals; the builder's tabs keep their own case on phones under 480 px, where long names would not fit |
| 🔖 Kicker           | 12 px, extra bold capitals in orange, led by a slanted stripe (`kicker`)                                     |

Chosen things wear one look everywhere: a soft orange fill, an orange bar along the bottom and orange words (`chosen`). Names in a row, such as a switch or an inline picker, keep their own case.

## ✂️ Cut corners

Panels, buttons, fields, pickers and the segmented tracks lose their top-left and bottom-right corners instead of being rounded: panels 1 rem, buttons 0.5 rem, fields, pickers and icon buttons 0.375 rem. What sits inside a panel, such as a preset tile or a stat row, is nearly square (2-4 px). Avatars, level marks, switches and sliders stay round.

`chamfer($cut)` cuts with `clip-path`, which hides a border, an outer shadow and an outline beyond the shape, so the edge is drawn inside: an inset shadow for the straight sides and two layers from `chamfer-lines()` for the cuts, both in `--edge`. Changing `--edge` warms the whole edge under a mouse, and keyboard focus thickens it to 2 px orange (`chamfer-focus`) instead of a square ring. Two places work around the clip:

- 🗂️ The list of a picker opens in the top layer as a popover, placed at its button, so a panel's cut never trims it.
- 📌 The builder's tab track draws its cuts with its fill, as a clip would also cut off the mask that keeps the sticky tabs clear of what scrolls under them.

## 🎥 The widget's own palette

The widget never uses the site tokens: OBS shows it on a bare page. `Widget.module.scss` sets its own variables, overridden by the settings:

| Variable              | Comes from                                                              |
| --------------------- | ----------------------------------------------------------------------- |
| `--accent`            | The level colour or the chosen hex                                      |
| `--w-rgb`             | The theme surface or the own background                                 |
| `--w-ink`             | The theme text or the own text colour                                   |
| `--opacity`           | The background opacity, 0 without a fill                                |
| `--scale`             | The size; every length is in `em`                                       |
| `--radius`            | The corner radius in `em`                                               |
| `--w-good`, `--w-bad` | The theme's or the own win and loss colours                             |
| `--w-space`           | The spacing: 0.72, 1 or 1.3 times the normal room                       |
| `--w-figure`          | The ELO size: 1, 1.22 or 1.5 times the normal figure                    |
| `--w-shape`           | The corners of the avatar                                               |
| `--w-pattern`         | A faint layer of dots, grid, scanlines, stripes or carbon over the fill |
| `--w-side`, `--w-top` | An accent stripe on the side or a line on the top edge                  |

Muted text, tracks and the soft win and loss tints are mixed from these, so any pair of colours stays consistent.

## 🧩 Layouts, kits and presets

Layouts compose the same blocks (mark, name, ELO, places, progress, session, results, last match and stats) in their own order. Card, column and tile grow with their figures; only a long nickname stops at a width of its own, so another language or a wide typeface never pushes words out of the panel.

Kits are sets of style settings only. Presets are whole designs: a layout, its parts, stats and labels and a kit, sometimes with a touch of its own. The builder draws each preset with the player's real numbers by rendering the same component and scaling it to fit its tile, and only once the tile comes into view.

## 🗺️ The stage

The maps are real pictures from the Counter-Strike Wiki, asked in the width the stage needs (640 px, 1280 px on sharp wide screens, 320 px under the preset tiles and 120 px in the scene list) and laid over each map's average colour while they load, a touch soft so the widget stays sharp. The HUD is drawn on a 1920 by 1080 grid and laid out the way Counter-Strike 2 has it, so the widget's place on the frame matches its place on a stream: five portraits a side around the clock and the score on top, a round radar with the map's own overview from the wiki (160 px, 320 px when the frame spans many device pixels, lightened over a dark disc so the black around some overviews disappears), the team, an enemy and the player's view, the killfeed on the right with the player's own kill outlined in red, the weapons down the right edge, health under an armour mark, the side's emblem and the ammunition along the bottom and the money in the corner, all in the HUD's gold with a dark edge. A screenshot of the streamer's own game stays in the browser as an object address and is never sent anywhere.

## 🎞️ Motion

| Motion                     | Where                                         |
| -------------------------- | --------------------------------------------- |
| Fade, rise, slide or drop  | The widget's entrance, chosen in Motion       |
| A count from the old value | ELO and stats, when Counting figures is on    |
| A small rise               | New ELO changes, wins, losses and results     |
| A clip that grows          | The level progress, so the layout never moves |
| One glow, green or red     | After a new match, when Flash is on           |
| A crossfade                | Rotating pages of stats                       |

Everything is still with `prefers-reduced-motion`.

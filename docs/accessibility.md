# ♿ Accessibility

## 🧭 Structure

- 🧱 Landmarks: a header, the main content with one `h1`, the builder's side panel as a named `aside`, the stage, the galleries and the guide as named regions, and a footer. The widget page has its own `main` and a hidden `h1`.
- ⏭️ A skip link is the first stop of the keyboard.
- 🗂️ The tabs follow the ARIA tabs pattern: arrow keys, Home and End move between them, and only the chosen tab is in the tab order.
- 🔘 Choices are native radio groups, switches are checkboxes with `role="switch"`, sliders are native ranges with their value written out, and the stats list has buttons named after what they move or remove.
- 📣 Status lines (searching, found, copied, a seventh stat refused) are `output` elements announced politely.
- 🎯 A focused control never hides under the panel's sticky tabs or its link: the page keeps room for both when the keyboard scrolls it into view.
- 🔍 The close-up becomes a focusable, scrollable group when a zoom makes the widget larger than the room.

## 🎨 Contrast and colour

- 🌓 Both themes meet WCAG AA for text; `prefers-contrast: more` strengthens lines and secondary text.
- 🚦 Good and weak numbers are never told by colour alone: the widget reads every number, and the streak has an arrow.
- 🖨️ Forced colours mode keeps chosen tabs, segments and switches visible with system colours.

## 🎥 The widget

The widget is decoration on a video, so it is built to be read on any scene: a text shadow appears below 40% background opacity, and its own palette never depends on the site theme. It is still a labelled `article` with spoken names for the ELO change, the level and every result.

## 👆 Touch and motion

- Every control reaches at least 44 px on touch screens; text fields use 16 px so iOS does not zoom.
- Motion is short and calm; `prefers-reduced-motion` stops it everywhere, the widget included.

## ✅ Checks

axe runs in the browser tests on the builder in both themes and every tab, on the widget, on the 404 page and in the settings, with the label and target size rules on. Other tests check the keyboard path, that a focused control stays clear of the sticky bars, reflow at 320 px and that no word is cut at 360 px in long languages.

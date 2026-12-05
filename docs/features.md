# ✨ Features

FACEIT Widget has two faces: the **builder**, a page where a streamer shapes the widget and copies its link, and the **widget** itself, a transparent page that OBS or Streamlabs loads as a browser source.

## 🛠️ The builder

```mermaid
flowchart LR
  Nick[🔎 Nickname] --> Stage[🎬 Stage with the live widget]
  Presets[🧩 Presets] --> Stage
  Tabs[🗂️ Content · Style · Motion · Session] --> Stage
  Stage --> Link[🔗 Link and size] --> OBS[🎥 Browser source]
```

| Part           | What it does                                                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🔎 Nickname    | Finds the FACEIT player as you type, shows the level, ELO and region, and tells a missing player, one without CS2 and a server without a key apart                                |
| 🧩 Presets     | Nineteen whole designs drawn with the player's own numbers over the stage's map, sorted into cards, bars, compact and text; point at one to try it on the stage, click to take it |
| 🗂️ Tabs        | Every setting, grouped into Content, Style, Motion and Session, as short rows: a name on the left and its control on the right                                                    |
| 🎬 Stage       | The widget on a stream frame at its true share of a 1080p picture, or close up at 100% or 150%, on a real map picture, a plain scene or your own screenshot                       |
| 🎮 Try a match | Adds a win or a loss to the preview, so the session, the results, the streak and the flash after a match can be seen before going live                                            |
| 🔗 Link        | The link for the browser source, with Copy and Open, and the width and height the source needs, measured with the widest figures a stream may reach                               |
| 🔁 Edit a link | Paste an old link back in: the player, the language and the look load, ready to change and copy again; a player FACEIT no longer knows leaves the field empty                     |

Every preset is checked on the brightest maps: glass is dense enough and text without a panel carries a dark edge, so it reads on Cache and Nuke too. The panel scrolls with the page while its tabs stay at the top and the link at the bottom, and the stage stays in view beside it. The builder keeps its choices and the stage in the browser, so the next visit starts where the last one stopped. **Reset the look** returns to the defaults and keeps the nickname; **Undo** beside it brings the old look back.

## 🎬 The stage

- 🖥️ **Screen**: a whole stream frame with the widget in one of eight places, kept off the edges like a source in OBS, at the size it will really have on a 1080p stream.
- 🔍 **Close-up**: the widget alone, zoomed to fit or at 100% and 150%, where the browser source would put it; a widget larger than the room scrolls.
- 🗺️ **Scenes**: thirteen maps in real pictures from the Counter-Strike Wiki (Dust II, Mirage, Inferno, Nuke, Ancient, Anubis, Train, Overpass, Vertigo, Cache, Cobblestone, Office and Italy), a dark studio, daylight, a green screen and a checkerboard.
- 🖼️ **Your screenshot**: drop a picture of your game on the stage, paste it or choose a file. It stays in the browser and is never uploaded, and the drawn HUD steps aside, since the game's own is in the picture. Any other dropped file is refused with a word and never opens in the tab.
- 🎯 **HUD**: the interface of Counter-Strike 2 over the frame, laid out as in the game: portraits and the clock on top, a round radar with the map's own overview, the killfeed, the weapons on the right, health, the emblem and ammunition along the bottom and the money in the corner, to see what the widget would cover.

## 🧩 Presets

| Group      | Presets                                                |
| ---------- | ------------------------------------------------------ |
| 🃏 Cards   | Classic, Pro, Neon, Session report, Paper, Side column |
| ➖ Bars    | Stats ticker, Esports, Slim bar, Game HUD              |
| 💊 Compact | ELO pill, ELO only, Session badge, Level tile, Chips   |
| 📝 Text    | Caption, Text only, Killfeed, Stats line               |

The list is kept short on purpose: every preset has a job of its own, and other looks live on as kits in Style. A preset sets the layout, the parts, the stats, the labels and the whole look. It keeps the session, the title and the matches behind the averages, which belong to the streamer.

- 👀 **Try on**: point at a preset, or reach it with the keyboard, and the stage wears it until the pointer moves on; the link and its size stay with your own look.
- 🔀 **Shuffle**: the button beside the hint takes a preset of the shown group at random.
- ↩️ **Undo**: after a preset or **Reset the look**, **Undo** under the link brings back the look and the widget language from before, until anything else changes.

## 🧩 Layouts

| Layout    | Shape                                                                    | Room for                         |
| --------- | ------------------------------------------------------------------------ | -------------------------------- |
| 🃏 Card   | A block with the mark, the ELO and the places in its head, then the rest | Everything                       |
| 🏛️ Column | A narrow centred block for the side of a scene                           | Everything                       |
| 🔲 Tile   | A small square: the mark and the places on top, the ELO and the session  | All but the last match and stats |
| ➖ Bar    | One line as wide as it needs, the level progress along its bottom edge   | Everything                       |
| 🔖 Badge  | The level, the ELO and the session in a compact block                    | Avatar, nickname and session     |
| 💊 Pill   | The level, the ELO and the places on one short line                      | Avatar, places and session       |
| 🧱 Chips  | Every part on a small panel of its own, wrapping into rows               | Everything                       |
| 📝 Line   | Plain words in a row, for a text overlay or a thin caption               | All but the avatar and progress  |

Card, column and tile grow with their figures, so a wide typeface or a long word in another language never leaves the panel; only a long nickname stops at a width of its own.

## 🎨 Kits

A kit changes the look and keeps the layout, the parts and the stats.

| Kit        | Character                                                      |
| ---------- | -------------------------------------------------------------- |
| ⭐ Classic | Dark, a light of the level colour in the corner, soft shadow   |
| 🪟 Glass   | A translucent panel with a sheen, Golos                        |
| 💡 Neon    | Near black with a grid, cyan edge and glow, Tektur             |
| 📄 Paper   | Light and solid with dots and an orange accent, Rubik          |
| 🫧 Clean   | No panel at all: text with a soft shadow, straight on the game |
| 🏟️ Arena   | Square corners, stripes, a red side stripe, Russo One          |
| 🛰️ Tech    | Deep violet with scanlines, glow and Exo 2                     |
| 🔥 Ember   | A warm orange tint, a top line and a deep shadow, Oswald       |
| ❄️ Frost   | Light glass with an icy accent, Golos                          |
| 👑 Royal   | Gold on deep violet with dots and a glow, Unbounded figures    |
| ⬛ Mono    | Black and white with a hard shadow, Play                       |
| 🕹️ Retro   | An arcade look: pixel type, scanlines and a hard gold shadow   |

## 🗂️ Settings

### 📋 Content

- 🧩 **Layout**: eight small drawings, one click each.
- 🏷️ **Title**: a caption of up to 24 characters above the widget, such as a channel or `!elo`.
- 👁️ **Show**: only the parts the layout has room for: avatar, nickname with flag, region ranking (with a Challenger mark in the top thousand and the places won or lost in the session), country ranking, level progress, an ELO goal, session, a session chart of the ELO, latest results, the last match (map, score and K/A/D) and average stats.
- 🎯 **Goal**: an ELO from 100 to 5000; the widget shows what is left with a thin bar, then that it is reached.
- 📊 **Results**: as bars, as the letters W and L or as dots, 3, 5 or 10 of them.
- 🔢 **Stats**: up to six in your order, moved up and down or removed in place: K/D, ADR, headshots, win rate, K/R, kills, Rating 1.0, MVPs, K/A/D, the current streak and the best map (the best share of wins among maps played often enough in the window).
- 🏷️ **Stat labels**: above the figure, beside it or hidden.
- 🧮 **Averages over** the last 10, 20, 30, 50 or 100 5v5 matches.

### 🎨 Style

- 🎁 **Kits**: twelve samples in their own colours and type.
- 🌗 **Surface**: dark or light; a fill of a corner light, solid, a tint of the accent, glass or none; the background opacity; a pattern of dots, a grid, scanlines, stripes or carbon; an edge that is fine, in the accent, a side stripe or a top line; a soft, deep, glowing or hard shadow; corner radius; tight, normal or airy spacing; dividers between groups.
- 🖍️ **Colours**: the level colour or any accent, and your own background, text, win and loss colours; coloured stats by the same marks as FACEIT Stats.
- 🔷 **Shapes**: a round, rounded or square avatar; the level as a ring, a plate or a disc; the progress as a bar or as a step per level; the ELO at normal, large or huge size.
- 🔤 **Type and size**: eleven typefaces with Cyrillic (Montserrat, Golos, Rubik, Unbounded figures, Oswald, Exo 2, Play, Tektur, Jura, Russo One and a pixel face), labels in capitals or not, a size from 60% to 200% and the place in the browser source.

### 🎞️ Motion

- 🚪 **Entrance** when the source loads: none, fade, rise, slide or drop.
- 🔄 **Rotate the stats** every 5, 10 or 20 seconds, so a small layout can carry six stats.
- 🔢 **Counting figures**: numbers count up to a new value, or simply change.
- ⚡ **Flash after a match**: one short glow in the win or loss colour when a new match arrives.
- 🃏 **Result card**: for six seconds after a match, a card over the widget with the result, the ELO won or lost, the map, the score and the K/A/D. **Try a match** on the stage shows it too.

### ⏱️ Session

- 🕒 **Count from** the stream start or today. A stream session ends after a break of 1, 2, 4 or 8 hours without a match or without the widget; a day starts at midnight and counts every match of the day.
- 🌍 **Widget language**: any of the ten, picked from a list with flags, independent of the page.
- 💬 **Chat commands**: a link to the chat page, where the commands for Twitch live.
- 🖼️ **Card of the day**: a 1200 by 630 picture of today's matches (or the last ten on a day without any) with the ELO, the record and the averages, to download and share after a stream.

  ![The card of the day of the sample player: the level, the ELO, the record of the last ten matches, five of them and the averages](./images/card-of-the-day.png)

- 🔁 **Edit a link you already have**.

## 💬 Chat commands for Twitch

A page of its own, **Chat** in the header, makes FACEIT commands for a chat bot. They answer in chat with or without the widget on stream.

| Command  | The bot answers with                                                                |
| -------- | ----------------------------------------------------------------------------------- |
| `!elo`   | ELO, level, place in the region, today's wins and losses, the averages and best map |
| `!today` | Today's wins and losses with their K/D and ADR                                      |
| `!last`  | The last match: map, score, result, K/A/D and ADR                                   |
| `!stats` | The averages of the last 20 matches: K/D, ADR, headshots, win rate and rating       |
| `!rank`  | ELO, level and the places in the region and in the country                          |

- 🤖 **Bots**: Nightbot, StreamElements, Fossabot and Streamlabs Cloudbot, each with the line it needs to create a command.
- ✏️ **Names**: every command can be renamed, such as `!faceit` instead of `!elo`. Bots ignore letter case, so two commands with the same name, `!Elo` and `!elo` included, are both marked.
- 🌍 **Language**: the answers speak any of the ten languages; today counts from midnight in the browser's time zone.
- 👀 **Answer now**: each command shows the line the bot will print, from the same route the bot reads.

The page shares its nickname with the builder of one player, so a profile found there is found here too.

## 👥 The team widget

A page of its own, **Team** in the header, builds a widget for up to five players: a stack, a duo or the whole team on one stream.

- 🔎 **Players**: a numbered field for each, with the avatar, level and ELO of a found player; **Add a player** opens the next place.
- 🧱 **Layouts**: a **table** with named columns like a scoreboard, **cards** side by side, or **compact** lines.
- 👁️ **Show**: the team average, avatars, flags, the region ranking, the latest results, today's wins and losses and up to three stats, in the order of the stats list.
- ↕️ **Order**: by ELO or as added; a title of up to 24 characters above the team.
- 🧍 **Players**: a nickname typed twice is marked and counted once; the team average waits for a second player.
- 🎨 **Style**: the same kits and look as the widget of one player.
- 🎬 **Stage**: the team on any of the thirteen maps, a sample team until a player is found, and the size of the browser source for OBS.

The live team widget asks for all players in one request every 30 seconds and keeps the last numbers when FACEIT does not answer. A player FACEIT no longer knows drops out; the rest stay.

## 🎥 The widget

The widget refreshes every 30 seconds and keeps the last numbers when FACEIT does not answer. ELO counts up to a new value, new results rise in, and the strip of results takes the newest match first. A double click through **Interact** in OBS starts a new session; a short word confirms it.

> [!NOTE]
> The ELO change of a session counts from the first ELO the widget saw. In the **Today** mode the wins and losses include matches played before the widget opened, but the ELO change starts when it first loads that day.

When something is wrong, the widget says so in a small capsule in its own language: a link without a player, a player FACEIT no longer knows, a server without a key, or FACEIT not answering.

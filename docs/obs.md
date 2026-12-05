# 🎥 OBS and Streamlabs

## ➕ Adding the widget

1. 🛠️ Open the builder, find your FACEIT nickname and shape the widget.
2. 📋 Press **Copy**. Above it the builder shows the size the browser source needs, for example `376 × 270 px`.
3. 🎥 In OBS, add a **Browser** source to your scene, paste the link into **URL** and enter that width and height.
4. 🎨 Leave **Custom CSS** as it is: the page is transparent already.
5. ✅ Place the source where you want it; the **Screen** view of the stage shows the same spot on a 1080p frame, over a map or your own screenshot. The widget refreshes every 30 seconds by itself.

In **Streamlabs Desktop**, add a **Browser Source** the same way.

> [!TIP]
> The size is measured with the widest figures a stream may reach (a three-digit ELO change, double-digit wins and losses, six-digit places), plus 16 px of room around the widget for its shadow and the word about a new session, so the widget never outgrows its source. If the browser source is wider than the widget, **Style → Place in the source** puts it on the left, in the centre or on the right.

## ⏱️ Sessions

| Mode            | Counts                                                                                             |
| --------------- | -------------------------------------------------------------------------------------------------- |
| 🎬 Stream start | Wins, losses and the ELO change since the widget opened; a break of the chosen length starts again |
| 📅 Today        | Every match since midnight; the ELO change starts from the first look of the day                   |

The widget keeps its session in the browser of OBS, so a restart of OBS within the break carries on where it stopped.

To start a new session by hand, right-click the source, choose **Interact** and double-click the widget. A short **New session** confirms it.

## 🩺 Troubleshooting

| What you see                                | What to do                                                                                    |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 📝 "This widget link names no player"       | The link lost its `player`: copy it again from the builder                                    |
| 👻 "FACEIT no longer knows this player"     | The account was deleted or the link is broken: find the player again and copy a new link      |
| 📡 "FACEIT is not answering"                | FACEIT or the network is down; the widget keeps trying every 30 seconds                       |
| ✂️ The widget is cut off                    | Enter the width and height the builder shows, or make the source larger                       |
| 🐢 A finished match takes a while to appear | FACEIT publishes results with a delay; the widget shows them within about a minute after that |
| 🔲 A grey or black box around the widget    | Remove any **Custom CSS** that sets a background                                              |

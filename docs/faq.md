# ❓ FAQ

## 🎥 Does it work with OBS and Streamlabs?

Yes. The widget is a page for a **Browser** source in OBS Studio and a **Browser Source** in Streamlabs Desktop, with no plugin. See [OBS and Streamlabs](./obs.md).

## 🔐 Does it need my FACEIT account or password?

No. It reads public statistics with the server's own API key. The link holds only your public player id and the look, so it is safe to show on stream.

## 🔑 Why does my own deployment say it has no key, or that FACEIT rejects it?

`FACEIT_API_KEY` must be a **server-side** key from [developers.faceit.com](https://developers.faceit.com), copied without quotes or `Bearer`. Client-side keys are bound to browser origins and FACEIT rejects them from a server. `/healthz/faceit` answers `ok` once the key works.

## ⏱️ How fast does a finished match show up?

The widget asks every 30 seconds and the server keeps FACEIT answers for about 20 seconds. FACEIT itself publishes a result a little after the match, so expect it within a minute or two.

## 📈 Why does the ELO change start at ±0?

The FACEIT Data API does not tell the ELO before each match, so the widget remembers the ELO it first saw in a session and counts from there. Open the widget before the first match; a double click through **Interact** starts a new session at any time.

## 🎮 Which matches count?

5v5 matches only, up to the last 100. Wingman and other modes are left out of every number.

## 🌍 Can the widget speak another language than the builder?

Yes: **Session → Widget language** sets the words on stream, and the link carries it in its address.

## 🗺️ Where do the map pictures on the stage come from?

From the [Counter-Strike Wiki](https://counterstrike.fandom.com) on Fandom: the builder asks its image server for a scaled-down copy of each map's picture and radar and shows them straight from there, so the pictures are never stored in this project. The maps themselves belong to Valve. You can also drop your own screenshot on the stage.

## 👥 Can I show my whole team?

Yes. Open **Team** in the header, add up to five nicknames and copy the link into a browser source of its own. The team widget has its own layouts and takes the same kits and look as the widget of one player.

## 💬 How do I add !elo to my chat?

Open **Chat** in the header, find your profile and pick your bot: Nightbot, StreamElements, Fossabot or Streamlabs Cloudbot. Copy a line and send it in your own chat as the channel owner or a moderator; the bot creates the command. There are five: `!elo` for the whole picture, `!today`, `!last`, `!stats` and `!rank`, each with a name you can change and the answer it gives shown on the page. Change the language or your nickname and copy new lines.

## 🔁 How do I change a widget I already added?

Paste its link into **Session → Edit a link you already have**, change what you like and copy the new link into the browser source.

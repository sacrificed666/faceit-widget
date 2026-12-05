# 🔗 Widget links

A widget link is the whole configuration: there is no account and nothing stored on the server. The builder writes every setting into the link, so a link keeps its look even if a default changes later.

```text
https://widget.sacrificed.me/overlay/en?player=<FACEIT player id>&layout=card&theme=dark&…
```

The path names the **language** of the widget: `/overlay/en`, `/overlay/uk`, `/overlay/de` and the other seven. The player is the FACEIT player **id**, not the nickname, so a renamed player keeps the same link.

> [!TIP]
> Paste an old link into **Session → Edit a link you already have** in the builder to load it, change it and copy it again.

## 📋 Parameters

| Parameter  | Values                                                                                                                                                                 | Default                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `player`   | A FACEIT player id (UUID)                                                                                                                                              | Required                           |
| `layout`   | `card`, `column`, `tile`, `bar`, `badge`, `pill`, `chips`, `line`                                                                                                      | `card`                             |
| `theme`    | `dark`, `light`                                                                                                                                                        | `dark`                             |
| `fill`     | `gradient`, `solid`, `tinted`, `glass`, `none`                                                                                                                         | `gradient`                         |
| `pattern`  | `none`, `dots`, `grid`, `lines`, `stripes`, `carbon`                                                                                                                   | `none`                             |
| `opacity`  | 0 to 100 in steps of 5                                                                                                                                                 | `85`                               |
| `border`   | `none`, `subtle`, `accent`, `side`, `top`                                                                                                                              | `subtle`                           |
| `shadow`   | `none`, `soft`, `deep`, `glow`, `hard`                                                                                                                                 | `soft`                             |
| `radius`   | 0 to 32 in steps of 2 (pixels at 100%)                                                                                                                                 | `18`                               |
| `density`  | `compact`, `normal`, `roomy`                                                                                                                                           | `normal`                           |
| `scale`    | 60 to 200 in steps of 5 (percent)                                                                                                                                      | `100`                              |
| `font`     | `montserrat`, `golos`, `rubik`, `unbounded`, `oswald`, `exo`, `play`, `tektur`, `jura`, `russo`, `pixel`                                                               | `montserrat`                       |
| `figure`   | `normal`, `large`, `huge` (the size of the ELO)                                                                                                                        | `normal`                           |
| `align`    | `left`, `center`, `right`                                                                                                                                              | `left`                             |
| `accent`   | `level` or six hex digits                                                                                                                                              | `level`                            |
| `surface`  | `auto` or six hex digits                                                                                                                                               | `auto`                             |
| `ink`      | `auto` or six hex digits                                                                                                                                               | `auto`                             |
| `good`     | `auto` or six hex digits (wins and good figures)                                                                                                                       | `auto`                             |
| `bad`      | `auto` or six hex digits (losses and weak figures)                                                                                                                     | `auto`                             |
| `shape`    | `circle`, `rounded`, `square` (the avatar)                                                                                                                             | `circle`                           |
| `mark`     | `ring`, `plate`, `solid` (the level)                                                                                                                                   | `ring`                             |
| `meter`    | `bar`, `steps` (the level progress)                                                                                                                                    | `bar`                              |
| `labels`   | `above`, `beside`, `hidden`                                                                                                                                            | `above`                            |
| `form`     | `bars`, `letters`, `dots`                                                                                                                                              | `bars`                             |
| `entrance` | `none`, `fade`, `rise`, `slide`, `drop`                                                                                                                                | `rise`                             |
| `rotate`   | `0`, `5`, `10`, `20` (seconds)                                                                                                                                         | `0`                                |
| `fx`       | Comma list of `tint` (coloured stats), `pulse` (flash after a match), `count` (counting figures), `caps` (capitals), `lines` (dividers), `result` (card after a match) | `pulse,count,caps,lines,result`    |
| `show`     | Comma list of `avatar`, `name`, `rank`, `country`, `progress`, `goal`, `session`, `trend`, `recent`, `last`, `stats`                                                   | All but `last`, `goal` and `trend` |
| `stats`    | Comma list of up to six: `kd`, `adr`, `hs`, `wr`, `kr`, `kills`, `rating`, `mvps`, `kad`, `streak`, `map` (best map), in order                                         | `kd,adr,hs,wr`                     |
| `window`   | `10`, `20`, `30`, `50`, `100`                                                                                                                                          | `20`                               |
| `recent`   | `3`, `5`, `10`                                                                                                                                                         | `5`                                |
| `count`    | `stream`, `today`                                                                                                                                                      | `stream`                           |
| `gap`      | `1`, `2`, `4`, `8` (hours)                                                                                                                                             | `2`                                |
| `goal`     | `100` to `5000` (the ELO goal)                                                                                                                                         | `3000`                             |
| `label`    | Up to 24 characters                                                                                                                                                    | None                               |

Each layout shows the parts it has room for: the badge keeps the avatar, the nickname and the session, the pill the avatar, the places and the session, the tile everything but the latest match and the stats, and the line everything but the avatar and the progress.

> [!NOTE]
> Anything unknown or out of range falls back to its default, and `label` loses control characters and angle brackets. A link can never break the page.

## 👥 Team links

A team link loads `/overlay/<language>/team` and names up to five player ids. It reads the look with the same parameters as a widget (`theme`, `fill`, `font`, `accent`, `label` for the title, `stats` for the columns, `window` for the averages and the rest) and adds its own:

| Parameter | Values                                                                      | Default        |
| --------- | --------------------------------------------------------------------------- | -------------- |
| `players` | Comma list of up to five FACEIT player ids, each once                       | Required       |
| `team`    | `list` (table), `row` (cards), `compact`                                    | `list`         |
| `cols`    | Comma list of `average`, `avatar`, `flag`, `rank`, `form`, `today`, `stats` | All but `rank` |
| `sort`    | `elo`, `order` (as added)                                                   | `elo`          |

```text
https://widget.sacrificed.me/overlay/en/team?players=<id>,<id>&team=list&cols=average,avatar,flag,form,today,stats&sort=elo&…
```

Each player shows the first three stats of `stats`. A player FACEIT no longer knows is left out and the rest stay.

## 💬 Chat links

A chat bot reads `/api/chat` and prints the plain text it gets. The chat page writes these addresses into the lines for each bot.

| Parameter | Values                                                | Default  |
| --------- | ----------------------------------------------------- | -------- |
| `player`  | A FACEIT player id (UUID)                             | Required |
| `lang`    | Any of the ten languages                              | `en`     |
| `tz`      | A time zone such as `Europe/Kyiv`, where today begins | `UTC`    |
| `kind`    | `elo`, `today`, `last`, `stats`, `rank`               | `elo`    |

## 🔒 What the link reveals

Only the public FACEIT player id and the look. The FACEIT API key stays on the server, so a link can be shared or shown on stream without risk.

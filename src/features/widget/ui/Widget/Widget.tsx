"use client";

import { useEffect, useState, type ReactNode } from "react";

import type { MessageKey } from "@/shared/i18n/translate";
import { cx } from "@/shared/lib/cx";
import Avatar from "@/shared/ui/Avatar/Avatar";
import CountText from "@/shared/ui/CountText/CountText";
import Flag from "@/shared/ui/Flag/Flag";
import Icon from "@/shared/ui/Icon/Icon";

import { mapName } from "../../model/maps";
import type { MatchResult } from "../../model/result";
import { hasEffect, shows, STATS_PER_PAGE, type Figure, type StatKey, type WidgetSettings } from "../../model/settings";
import { formatStat, isBestMap } from "../../model/stats";
import type { WidgetText } from "../../model/text";
import type { WidgetView } from "../../model/view";
import LevelRing from "../LevelRing/LevelRing";
import { shellClass, shellStyle } from "./shell";

import styles from "./Widget.module.scss";

// The short name of each stat on the widget
const STAT_LABELS: Readonly<Record<StatKey, MessageKey>> = {
  kd: "widget.stat.kd",
  adr: "widget.stat.adr",
  hs: "widget.stat.hs",
  wr: "widget.stat.wr",
  kr: "widget.stat.kr",
  kills: "widget.stat.kills",
  rating: "widget.stat.rating",
  mvps: "widget.stat.mvps",
  kad: "widget.stat.kad",
  streak: "widget.stat.streak",
  map: "widget.stat.map",
};

// The levels a steps meter draws, one segment each
const STEPS = Array.from({ length: 10 }, (_, index) => index + 1);

// The result that just came in, for a short flash of its colour
export type Flash = "win" | "loss" | null;

interface WidgetProps {
  view: WidgetView;
  settings: WidgetSettings;
  text: WidgetText;
  notice?: string | null;
  flash?: Flash;
  result?: MatchResult | null;
  className?: string;
}

interface BlockProps {
  view: WidgetView;
  settings: WidgetSettings;
  text: WidgetText;
}

// A figure that counts up when counting is on, or is simply written
const Figure = ({ value, settings }: { value: string; settings: WidgetSettings }) =>
  hasEffect(settings, "count") ? <CountText value={value} /> : value;

// The level mark, alone or pinned to the corner of the avatar
const Mark = ({ view, settings, text, size }: BlockProps & { size: "large" | "small" | "tiny" }) => {
  const label = text.t("widget.level", { level: view.level });
  const avatar = shows(settings, "avatar") && size !== "tiny";
  return (
    <span className={cx(styles.mark, styles[`mark-${size}`])}>
      {avatar ? (
        <>
          <Avatar
            src={view.avatar}
            name={view.nickname}
            size={size === "large" ? 52 : 40}
            eager
            className={styles.avatar}
          />
          <LevelRing level={view.level} label={label} variant={settings.mark} className={styles.pin} />
        </>
      ) : (
        <LevelRing level={view.level} label={label} variant={settings.mark} />
      )}
    </span>
  );
};

// The nickname with the flag of the country
const Name = ({ view, text }: Omit<BlockProps, "settings">) => (
  <span className={styles.name}>
    <span translate="no" className={styles.nickname}>
      {view.nickname}
    </span>
    {view.country ? (
      <Flag country={view.country} height={12} label={text.format.country(view.country)} className={styles.flag} />
    ) : null}
  </span>
);

// The ELO won or lost in the session, with an arrow that says which
const Change = ({ value, text }: { value: number; text: WidgetText }) => {
  const tone = value > 0 ? styles.up : value < 0 ? styles.down : styles.even;
  const written = value === 0 ? "±0" : text.format.signed(value, 0);
  return (
    <span key={written} className={cx(styles.change, tone)} title={text.t("widget.change", { change: written })}>
      {value === 0 ? null : <Icon name={value > 0 ? "arrowUp" : "arrowDown"} size={12} strokeWidth={2.6} />}
      <span className="visually-hidden">{text.t("widget.change", { change: written })}</span>
      <span aria-hidden="true">{written}</span>
    </span>
  );
};

// The ELO in large figures with its unit, and the change of the session
const Elo = ({ view, settings, text }: BlockProps) => (
  <span className={styles.elo}>
    <span className={styles.value}>
      <Figure value={text.format.integer(view.elo)} settings={settings} />
    </span>
    <span className={styles.unit}>{text.t("widget.elo")}</span>
    {shows(settings, "session") && view.session ? <Change value={view.session.change} text={text} /> : null}
  </span>
);

// The places won or lost in the session, an arrow and the count
const Moved = ({ places, text }: { places: number; text: WidgetText }) => {
  if (places === 0) return null;
  const said = text.t("widget.rank.change", { change: text.format.signed(places, 0) });
  return (
    <span className={cx(styles.moved, places > 0 ? styles.up : styles.down)} title={said}>
      <Icon name={places > 0 ? "arrowUp" : "arrowDown"} size={11} strokeWidth={2.8} />
      <span className="visually-hidden">{said}</span>
      <span aria-hidden="true">{text.format.integer(Math.abs(places))}</span>
    </span>
  );
};

// Whether the widget has a place to show in the region or in the country
const hasRanks = (view: WidgetView, settings: WidgetSettings) =>
  (shows(settings, "rank") && view.ranking !== null && view.region !== null) ||
  (shows(settings, "country") && view.countryRanking !== null && view.country !== null);

// The places in the region and in the country, and a Challenger mark
const Ranks = ({ view, settings, text }: BlockProps) => {
  const region = shows(settings, "rank") && view.ranking !== null && view.region !== null;
  const country = shows(settings, "country") && view.countryRanking !== null && view.country !== null;
  if (!region && !country) return null;
  return (
    <span className={styles.ranks}>
      {region ? (
        <span className={cx(styles.rank, view.challenger && styles.challenger)}>
          {view.challenger ? <Icon name="crown" size={12} strokeWidth={2.4} /> : null}
          {text.t("widget.rank", { rank: view.ranking ?? 0, region: view.region ?? "" })}
          {shows(settings, "session") ? <Moved places={view.session?.rankChange ?? 0} text={text} /> : null}
        </span>
      ) : null}
      {country ? (
        <span className={styles.rank}>
          <Flag country={view.country ?? ""} height={10} className={styles.flag} />
          {`#${text.format.integer(view.countryRanking ?? 0)}`}
        </span>
      ) : null}
    </span>
  );
};

// The track of the meter: one bar, or a segment for every level
const Track = ({ view, settings }: Omit<BlockProps, "text">) => {
  const { share } = view.progress;
  if (settings.meter === "steps") {
    return (
      <span aria-hidden="true" className={styles.steps}>
        {STEPS.map((step) => (
          <span
            key={step}
            className={styles.step}
            style={{ "--share": step < view.level ? 1 : step === view.level ? (view.level >= 10 ? 1 : share) : 0 }}
          />
        ))}
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={styles.track}>
      <span className={styles.fill} style={{ "--share": share }} />
    </span>
  );
};

// The way to the next level in the accent colour, or the ELO above the top level
const Progress = ({ view, settings, text, label = true }: BlockProps & { label?: boolean }) => {
  const { next, toNext, above } = view.progress;
  const words =
    next === null || toNext === null
      ? text.t("widget.above", { elo: text.format.integer(above ?? 0), level: view.level })
      : text.t("widget.toNext", { elo: text.format.integer(toNext), level: next });
  return (
    <span className={styles.progress}>
      <Track view={view} settings={settings} />
      <span className={label ? styles.toNext : "visually-hidden"}>{words}</span>
    </span>
  );
};

// The ELO goal: what is left with a thin bar, or a mark once it is reached
const Goal = ({ view, text, bar = true }: Omit<BlockProps, "settings"> & { bar?: boolean }) => {
  if (!view.goal) return null;
  const { target, left, share, reached } = view.goal;
  return (
    <span className={cx(styles.goal, reached && styles.reached)}>
      <span className={styles.goalWords}>
        <span className={styles.goalName}>{text.t("widget.goal", { goal: text.format.integer(target) })}</span>
        <span className={styles.goalLeft}>
          {reached ? <Icon name="check" size={12} strokeWidth={2.8} /> : null}
          {reached ? text.t("widget.goal.done") : text.t("widget.goal.left", { elo: text.format.integer(left) })}
        </span>
      </span>
      {bar ? (
        <span aria-hidden="true" className={styles.goalTrack}>
          <span className={styles.fill} style={{ "--share": share }} />
        </span>
      ) : null}
    </span>
  );
};

// Where a point of the session chart lies on its 100 by 24 grid
const chartPoint = (elo: number, index: number, count: number, low: number, span: number): string => {
  const y = span === 0 ? 12 : 22 - ((elo - low) / span) * 20;
  return `${String((index / Math.max(count - 1, 1)) * 100)},${String(y)}`;
};

// The session's ELO as a line ending in a dot: green up, red down, else quiet
const Trend = ({ view, text }: Omit<BlockProps, "settings">) => {
  const given = view.session?.trend ?? [];
  const first = given[0];
  const last = given.at(-1);
  if (first === undefined || last === undefined) return null;
  const trend = given.length > 1 ? given : [first, first];
  const low = Math.min(...trend);
  const span = Math.max(...trend) - low;
  const points = trend.map((elo, index) => chartPoint(elo, index, trend.length, low, span));
  const line = points.join(" ");
  const end = points.at(-1) ?? "100,12";
  const tone = last > first ? styles.rising : last < first ? styles.falling : styles.steady;
  return (
    <svg
      viewBox="0 0 100 24"
      preserveAspectRatio="none"
      role="img"
      aria-label={text.t("widget.trend", { from: text.format.integer(first), to: text.format.integer(last) })}
      className={cx(styles.trend, tone)}
    >
      {span > 0 ? <polygon points={`0,24 ${line} 100,24`} className={styles.trendArea} /> : null}
      <polyline points={line} className={styles.trendLine} />
      <polyline points={`${end} ${end}`} className={styles.trendDot} />
    </svg>
  );
};

// The wins and losses of the session as two small capsules
const Record = ({ view, text }: Omit<BlockProps, "settings">) =>
  view.session ? (
    <span className={styles.tallies}>
      <span key={`w${String(view.session.wins)}`} className={cx(styles.tally, styles.win)}>
        {text.t("widget.wins", { count: view.session.wins })}
      </span>
      <span key={`l${String(view.session.losses)}`} className={cx(styles.tally, styles.loss)}>
        {text.t("widget.losses", { count: view.session.losses })}
      </span>
    </span>
  ) : null;

// The latest results as bars, W and L or dots, the newest first
const Form = ({ view, settings, text }: BlockProps) => (
  <ol className={cx(styles.form, styles[`form-${settings.form}`])} aria-label={text.t("widget.recent")}>
    {view.recent.map((match) => (
      <li
        key={match.id}
        className={cx(styles.result, match.won ? styles.win : styles.loss)}
        title={text.t(match.won ? "widget.won" : "widget.lost")}
      >
        {settings.form === "letters" ? <span aria-hidden="true">{match.won ? "W" : "L"}</span> : null}
        <span className="visually-hidden">{text.t(match.won ? "widget.won" : "widget.lost")}</span>
      </li>
    ))}
  </ol>
);

// The latest match: its map, its score in the colour of the result and the K/A/D
const LastMatch = ({ view, text }: Omit<BlockProps, "settings">) => {
  if (!view.last) return null;
  const { map, won, teamScore, opponentScore, kills, assists, deaths } = view.last;
  return (
    <span className={styles.last}>
      <span className={styles.lastLabel}>{text.t("widget.last")}</span>
      {map ? (
        <span translate="no" className={styles.lastMap}>
          {mapName(map)}
        </span>
      ) : null}
      <span className={cx(styles.lastScore, won ? styles.good : styles.bad)}>
        <span className="visually-hidden">{text.t(won ? "widget.won" : "widget.lost")}</span>
        {`${String(teamScore)}:${String(opponentScore)}`}
      </span>
      <span className={styles.lastKad}>{`${String(kills)}/${String(assists)}/${String(deaths)}`}</span>
    </span>
  );
};

// The page of stats in view: all of them, or a rotating share of them
const useStatPage = (settings: WidgetSettings, count: number): number => {
  const [page, setPage] = useState(0);
  const size = STATS_PER_PAGE[settings.layout];
  const pages = settings.rotate > 0 ? Math.ceil(count / size) : 1;
  // Turns to the next page every few seconds while there is more than one
  useEffect(() => {
    if (pages <= 1) return;
    const timer = window.setInterval(() => setPage((current) => (current + 1) % pages), settings.rotate * 1000);
    return () => window.clearInterval(timer);
  }, [pages, settings.rotate]);
  return pages > 1 ? page % pages : 0;
};

// The chosen averages, each a label and its figure, in pages when they rotate
const Stats = ({ view, settings, text, chips = false }: BlockProps & { chips?: boolean }) => {
  const page = useStatPage(settings, view.stats.length);
  const size = STATS_PER_PAGE[settings.layout];
  const visible = settings.rotate > 0 ? view.stats.slice(page * size, page * size + size) : view.stats;
  const tint = hasEffect(settings, "tint");
  const labels = settings.layout === "line" && settings.labels === "above" ? "beside" : settings.labels;
  const columns = settings.layout === "column" ? 2 : Math.min(visible.length, visible.length > 4 ? 3 : 4);
  return (
    <dl
      key={page}
      className={cx(styles.stats, chips && styles.statChips, styles[`labels-${labels}`])}
      style={{ "--stat-columns": Math.max(columns, 1) }}
    >
      {visible.map((stat) => (
        <div key={stat.key} className={styles.stat}>
          <dt className={labels === "hidden" ? "visually-hidden" : styles.statLabel}>
            {text.t(STAT_LABELS[stat.key])}
          </dt>
          <dd
            className={cx(
              styles.number,
              (tint || stat.key === "streak") && stat.tone === "good" && styles.good,
              (tint || stat.key === "streak") && stat.tone === "bad" && styles.bad,
            )}
          >
            {stat.key === "streak" && typeof stat.value === "number" ? (
              <Icon name={stat.value > 0 ? "arrowUp" : "arrowDown"} size={14} strokeWidth={2.6} />
            ) : null}
            {isBestMap(stat.value) ? (
              <>
                <span translate="no">{mapName(stat.value.map)}</span>
                <span className={styles.share}>{text.format.percent(stat.value.share, 0)}</span>
              </>
            ) : (
              <Figure value={formatStat(stat.key, stat.value, text.format)} settings={settings} />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
};

// A block of the chips layout: its own small panel
const Chip = ({ children, wide = false }: { children: ReactNode; wide?: boolean }) => (
  <div className={cx(styles.chip, wide && styles.chipWide)}>{children}</div>
);

// The parts of a widget in the order of its layout
const Body = ({ view, settings, text }: BlockProps) => {
  const props = { view, settings, text };
  const name = shows(settings, "name");
  const progress = shows(settings, "progress");
  const session = shows(settings, "session") && view.session !== null;
  const recent = shows(settings, "recent") && view.recent.length > 0;
  const last = shows(settings, "last") && view.last !== null;
  const stats = shows(settings, "stats") && view.stats.length > 0;
  const goal = shows(settings, "goal") && view.goal !== null;
  const trend = shows(settings, "trend") && (view.session?.trend.length ?? 0) > 0;
  const ranks = hasRanks(view, settings) ? <Ranks {...props} /> : null;
  const record =
    session || recent ? (
      <div className={styles.record}>
        {session ? <Record view={view} text={text} /> : null}
        {recent ? <Form {...props} /> : null}
      </div>
    ) : null;

  switch (settings.layout) {
    case "card":
      return (
        <>
          <div className={styles.head}>
            <Mark {...props} size="large" />
            <div className={styles.who}>
              {name ? <Name view={view} text={text} /> : null}
              <Elo {...props} />
            </div>
            {ranks}
          </div>
          {progress ? <Progress {...props} /> : null}
          {goal ? <Goal view={view} text={text} /> : null}
          {record}
          {trend ? <Trend view={view} text={text} /> : null}
          {last ? <LastMatch view={view} text={text} /> : null}
          {stats ? <Stats {...props} /> : null}
        </>
      );
    case "column":
      return (
        <>
          <div className={styles.head}>
            <Mark {...props} size="large" />
            <div className={styles.who}>
              {name ? <Name view={view} text={text} /> : null}
              <Elo {...props} />
            </div>
          </div>
          {ranks}
          {progress ? <Progress {...props} /> : null}
          {goal ? <Goal view={view} text={text} /> : null}
          {record}
          {trend ? <Trend view={view} text={text} /> : null}
          {last ? <LastMatch view={view} text={text} /> : null}
          {stats ? <Stats {...props} /> : null}
        </>
      );
    case "tile":
      return (
        <>
          <div className={styles.head}>
            <Mark {...props} size="large" />
            {ranks}
          </div>
          <div className={styles.who}>
            {name ? <Name view={view} text={text} /> : null}
            <Elo {...props} />
          </div>
          {progress ? <Progress {...props} /> : null}
          {goal ? <Goal view={view} text={text} /> : null}
          {record}
          {trend ? <Trend view={view} text={text} /> : null}
        </>
      );
    case "bar":
      return (
        <>
          <Mark {...props} size="small" />
          <div className={styles.who}>
            {name ? <Name view={view} text={text} /> : null}
            <Elo {...props} />
          </div>
          {session ? <Record view={view} text={text} /> : null}
          {trend ? <Trend view={view} text={text} /> : null}
          {recent ? <Form {...props} /> : null}
          {goal ? <Goal view={view} text={text} /> : null}
          {last ? <LastMatch view={view} text={text} /> : null}
          {stats ? <Stats {...props} /> : null}
          {ranks}
          {progress ? <Progress {...props} label={false} /> : null}
        </>
      );
    case "badge":
      return (
        <>
          <Mark {...props} size="small" />
          <div className={styles.who}>
            {name ? <Name view={view} text={text} /> : null}
            <Elo {...props} />
            {session ? <Record view={view} text={text} /> : null}
          </div>
        </>
      );
    case "pill":
      return (
        <>
          <Mark {...props} size="small" />
          <Elo {...props} />
          {ranks}
          {session ? <Record view={view} text={text} /> : null}
        </>
      );
    case "chips":
      return (
        <>
          <Chip>
            <Mark {...props} size="small" />
            <div className={styles.who}>
              {name ? <Name view={view} text={text} /> : null}
              <Elo {...props} />
            </div>
          </Chip>
          {ranks ? <Chip>{ranks}</Chip> : null}
          {session ? (
            <Chip>
              <Record view={view} text={text} />
            </Chip>
          ) : null}
          {trend ? (
            <Chip>
              <Trend view={view} text={text} />
            </Chip>
          ) : null}
          {goal ? (
            <Chip>
              <Goal view={view} text={text} />
            </Chip>
          ) : null}
          {recent ? (
            <Chip>
              <Form {...props} />
            </Chip>
          ) : null}
          {last ? (
            <Chip>
              <LastMatch view={view} text={text} />
            </Chip>
          ) : null}
          {stats ? <Stats {...props} chips /> : null}
          {progress ? (
            <Chip wide>
              <Progress {...props} />
            </Chip>
          ) : null}
        </>
      );
    case "line":
      return (
        <>
          <Mark {...props} size="tiny" />
          {name ? <Name view={view} text={text} /> : null}
          <Elo {...props} />
          {ranks}
          {goal ? <Goal view={view} text={text} bar={false} /> : null}
          {session ? <Record view={view} text={text} /> : null}
          {trend ? <Trend view={view} text={text} /> : null}
          {recent ? <Form {...props} /> : null}
          {last ? <LastMatch view={view} text={text} /> : null}
          {stats ? <Stats {...props} /> : null}
        </>
      );
  }
};

// The card of a match that just ended, laid over the widget for a few seconds
const Outcome = ({ result, text }: { result: MatchResult; text: WidgetText }) => (
  <output key={result.id} aria-live="polite" className={cx(styles.outcome, result.won ? styles.won : styles.lost)}>
    <span className={styles.outcomeHead}>
      <span>{text.t(result.won ? "widget.won" : "widget.lost")}</span>
      {result.change ? (
        <span
          className={styles.outcomeChange}
        >{`${text.format.signed(result.change, 0)} ${text.t("widget.elo")}`}</span>
      ) : null}
    </span>
    <span className={styles.outcomeLine}>
      {result.map ? <span translate="no">{mapName(result.map)}</span> : null}
      <span>{result.score}</span>
      <span>{result.kad}</span>
    </span>
  </output>
);

// A FACEIT CS2 widget in one of its layouts, drawn from a ready view
const Widget = ({ view, settings, text, notice, flash = null, result = null, className }: WidgetProps) => (
  <article
    lang={text.locale}
    aria-label={text.t("widget.title")}
    style={shellStyle(view.level, settings)}
    className={shellClass(
      settings,
      styles[settings.layout],
      flash && hasEffect(settings, "pulse") && styles[`flash-${flash}`],
      className,
    )}
  >
    {settings.label ? (
      <p translate="no" className={styles.title}>
        {settings.label}
      </p>
    ) : null}
    <div className={styles.body}>
      <Body view={view} settings={settings} text={text} />
    </div>
    {notice ? (
      <output aria-live="polite" className={styles.notice}>
        {notice}
      </output>
    ) : null}
    {result && hasEffect(settings, "result") ? <Outcome result={result} text={text} /> : null}
  </article>
);

export default Widget;

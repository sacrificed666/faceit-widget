"use client";

import type { StatKey } from "@/features/widget/model/settings";
import { formatStat } from "@/features/widget/model/stats";
import type { WidgetText } from "@/features/widget/model/text";
import LevelRing from "@/features/widget/ui/LevelRing/LevelRing";
import { shellClass, shellStyle } from "@/features/widget/ui/Widget/shell";
import type { MessageKey } from "@/shared/i18n/translate";
import { cx } from "@/shared/lib/cx";
import Avatar from "@/shared/ui/Avatar/Avatar";
import Flag from "@/shared/ui/Flag/Flag";

import { showsPart, type MemberView, type TeamSettings, type TeamView } from "../../model/team";

import styles from "./TeamWidget.module.scss";

// The short name of each stat in a team widget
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

interface TeamWidgetProps {
  view: TeamView;
  team: TeamSettings;
  text: WidgetText;
  className?: string;
}

interface MemberProps {
  member: MemberView;
  team: TeamSettings;
  text: WidgetText;
}

// The nickname, its flag and, when asked, the place in the region
const Who = ({ member, team, text }: MemberProps) => (
  <span className={styles.who}>
    <span className={styles.name}>
      <span translate="no" className={styles.nickname}>
        {member.nickname}
      </span>
      {showsPart(team, "flag") && member.country ? (
        <Flag country={member.country} height={11} label={text.format.country(member.country)} />
      ) : null}
    </span>
    {showsPart(team, "rank") && member.ranking !== null && member.region !== null ? (
      <span className={styles.rank}>{text.t("widget.rank", { rank: member.ranking, region: member.region })}</span>
    ) : null}
  </span>
);

// Today's wins and losses as two coloured figures
const Today = ({ member, text }: Omit<MemberProps, "team">) => (
  <span
    className={cx(styles.today, member.today.wins + member.today.losses === 0 && styles.idle)}
    title={text.t("widget.team.record", {
      wins: text.t("widget.wins", { count: member.today.wins }),
      losses: text.t("widget.losses", { count: member.today.losses }),
    })}
  >
    <span className="visually-hidden">
      {text.t("widget.team.record", {
        wins: text.t("widget.wins", { count: member.today.wins }),
        losses: text.t("widget.losses", { count: member.today.losses }),
      })}
    </span>
    <span aria-hidden="true" className={styles.good}>
      {member.today.wins}
    </span>
    <span aria-hidden="true">:</span>
    <span aria-hidden="true" className={styles.bad}>
      {member.today.losses}
    </span>
  </span>
);

// The latest results as small dots, the newest first
const Form = ({ member, text }: Omit<MemberProps, "team">) => (
  <ol className={styles.form} aria-label={text.t("widget.recent")}>
    {member.form.map((match) => (
      <li key={match.id} className={match.won ? styles.won : styles.lost}>
        <span className="visually-hidden">{text.t(match.won ? "widget.won" : "widget.lost")}</span>
      </li>
    ))}
  </ol>
);

// A stat of a player, toned like the stats of a widget
const Stat = ({ stat, text }: { stat: MemberView["stats"][number]; text: WidgetText }) => (
  <span className={cx(styles.figure, stat.tone === "good" && styles.good, stat.tone === "bad" && styles.bad)}>
    {formatStat(stat.key, stat.value, text.format)}
  </span>
);

// The level and the ELO of a player
const Rating = ({ member, team, text }: MemberProps) => (
  <span className={styles.rating}>
    <LevelRing
      level={member.level}
      label={text.t("widget.level", { level: member.level })}
      variant={team.look.mark}
      className={styles.level}
    />
    <span className={styles.elo}>{text.format.integer(member.elo)}</span>
  </span>
);

// The players as a scoreboard: a row each, the columns named on top
const Table = ({ view, team, text }: Omit<TeamWidgetProps, "className">) => {
  const keys = view.members[0]?.stats.map((stat) => stat.key) ?? [];
  const stats = showsPart(team, "stats");
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">{text.t("widget.team.player")}</th>
          <th scope="col">{text.t("widget.elo")}</th>
          {stats
            ? keys.map((key) => (
                <th key={key} scope="col">
                  {text.t(STAT_LABELS[key])}
                </th>
              ))
            : null}
          {showsPart(team, "today") ? <th scope="col">{text.t("widget.team.today")}</th> : null}
          {showsPart(team, "form") ? <th scope="col">{text.t("widget.team.form")}</th> : null}
        </tr>
      </thead>
      <tbody>
        {view.members.map((member) => (
          <tr key={member.id}>
            <th scope="row">
              <span className={styles.player}>
                {showsPart(team, "avatar") ? (
                  <Avatar src={member.avatar} name={member.nickname} size={28} eager className={styles.avatar} />
                ) : null}
                <Who member={member} team={team} text={text} />
              </span>
            </th>
            <td>
              <Rating member={member} team={team} text={text} />
            </td>
            {stats
              ? member.stats.map((stat) => (
                  <td key={stat.key}>
                    <Stat stat={stat} text={text} />
                  </td>
                ))
              : null}
            {showsPart(team, "today") ? (
              <td>
                <Today member={member} text={text} />
              </td>
            ) : null}
            {showsPart(team, "form") ? (
              <td>
                <Form member={member} text={text} />
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// The players as small cards side by side
const Cards = ({ view, team, text }: Omit<TeamWidgetProps, "className">) => (
  <ul className={styles.cards}>
    {view.members.map((member) => (
      <li key={member.id} className={styles.card}>
        {showsPart(team, "avatar") ? (
          <Avatar src={member.avatar} name={member.nickname} size={40} eager className={styles.avatar} />
        ) : null}
        <Who member={member} team={team} text={text} />
        <Rating member={member} team={team} text={text} />
        {showsPart(team, "stats") && member.stats.length > 0 ? (
          <dl className={styles.stats}>
            {member.stats.map((stat) => (
              <div key={stat.key} className={styles.stat}>
                <dt>{text.t(STAT_LABELS[stat.key])}</dt>
                <dd>
                  <Stat stat={stat} text={text} />
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        {showsPart(team, "today") || showsPart(team, "form") ? (
          <span className={styles.foot}>
            {showsPart(team, "today") ? <Today member={member} text={text} /> : null}
            {showsPart(team, "form") ? <Form member={member} text={text} /> : null}
          </span>
        ) : null}
      </li>
    ))}
  </ul>
);

// The players as one line each: the level, the name and the ELO
const Compact = ({ view, team, text }: Omit<TeamWidgetProps, "className">) => (
  <ul className={styles.lines}>
    {view.members.map((member) => (
      <li key={member.id} className={styles.line}>
        <Rating member={member} team={team} text={text} />
        <Who member={member} team={team} text={text} />
        {showsPart(team, "today") ? <Today member={member} text={text} /> : null}
      </li>
    ))}
  </ul>
);

// A widget of a whole team in one of its layouts, in the look of a widget
const TeamWidget = ({ view, team, text, className }: TeamWidgetProps) => {
  // One player is their own average, so the line waits for a second
  const average = showsPart(team, "average") && view.members.length > 1 ? view.average : null;
  const props = { view, team, text };
  return (
    <article
      lang={text.locale}
      aria-label={text.t("widget.team.title")}
      style={shellStyle(view.average?.level ?? 1, team.look)}
      className={shellClass(team.look, styles.team, styles[team.layout], className)}
    >
      {team.look.label || average ? (
        <header className={styles.head}>
          {team.look.label ? (
            <p translate="no" className={styles.title}>
              {team.look.label}
            </p>
          ) : null}
          {average ? (
            <p className={styles.average}>
              <span className={styles.averageLabel}>{text.t("widget.team.average")}</span>
              <LevelRing
                level={average.level}
                label={text.t("widget.level", { level: average.level })}
                variant={team.look.mark}
                className={styles.level}
              />
              <span className={styles.elo}>{text.format.integer(average.elo)}</span>
            </p>
          ) : null}
        </header>
      ) : null}
      {team.layout === "list" ? <Table {...props} /> : null}
      {team.layout === "row" ? <Cards {...props} /> : null}
      {team.layout === "compact" ? <Compact {...props} /> : null}
    </article>
  );
};

export default TeamWidget;

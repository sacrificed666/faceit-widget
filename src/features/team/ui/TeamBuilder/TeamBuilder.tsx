"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";

import type { Lookup } from "@/features/builder/model/usePlayerLookup";
import LinkPanel from "@/features/builder/ui/LinkPanel/LinkPanel";
import type { Size } from "@/features/builder/ui/Stage/Stage";
import StyleTab from "@/features/builder/ui/StyleTab/StyleTab";
import type { Snapshot } from "@/features/player/model/types";
import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { dayStart } from "@/features/widget/model/session";
import type { WidgetSettings } from "@/features/widget/model/settings";
import { widgetText, type WidgetMessages } from "@/features/widget/model/text";
import type { Locale } from "@/shared/i18n/locales";
import { useI18n } from "@/shared/i18n/useI18n";
import { useKeepFocusClear } from "@/shared/lib/keepFocusClear";
import { useOrigin } from "@/shared/lib/useOrigin";
import Icon from "@/shared/ui/Icon/Icon";
import Tabs from "@/shared/ui/Tabs/Tabs";

import { updateTeamBuilder, useTeamBuilder, type TeamBuilderState } from "../../model/store";
import { MAX_MEMBERS, sampleTeam, teamHref, teamView } from "../../model/team";
import { useTeamLookups } from "../../model/useTeamLookups";
import MemberField from "../MemberField/MemberField";
import TeamContent from "../TeamContent/TeamContent";
import TeamStage from "../TeamStage/TeamStage";

import styles from "./TeamBuilder.module.scss";

type TabId = "team" | "style";

// Stable names for the five places of a team, so a field keeps its focus
const SLOTS = ["first", "second", "third", "fourth", "fifth"] as const;

// The players the preview shows before any is found
const SAMPLE_TEAM = sampleTeam(SAMPLE_SNAPSHOT);

type Found = Extract<Lookup, { status: "found" }>;

// The found players, each once, in the order of their places
const uniqueFound = (lookups: readonly Lookup[]): Found[] =>
  lookups
    .flatMap((lookup) => (lookup.status === "found" ? [lookup] : []))
    .filter((lookup, index, all) => all.findIndex((other) => other.profile.id === lookup.profile.id) === index);

// Places whose player is already found in an earlier place
const duplicatesOf = (lookups: readonly Lookup[]): boolean[] =>
  lookups.map(
    (lookup, index) =>
      lookup.status === "found" &&
      lookups.slice(0, index).some((other) => other.status === "found" && other.profile.id === lookup.profile.id),
  );

// A found player's numbers, or their profile without matches while those load
const snapshotOf = (lookup: Found): Snapshot =>
  lookup.snapshot ?? { ...lookup.profile, ranking: null, countryRanking: null, matches: [] };

// Today never changes during a render and the server does not know it
const noSubscribe = () => () => {};

// The local midnight of today, the same value all day
const todayStart = () => dayStart(Date.now());

// No day on the server, so no match counts as today's there
const nothingYet = () => 0;

interface TeamBuilderProps {
  widgetMessages: Readonly<Partial<Record<Locale, WidgetMessages>>>;
}

// Changes part of the team and keeps the rest
const changeTeam = (change: Partial<TeamBuilderState["team"]>) =>
  updateTeamBuilder((state) => ({ ...state, team: { ...state.team, ...change } }));

// Changes part of the look and keeps the rest
const changeLook = (change: Partial<WidgetSettings>) =>
  updateTeamBuilder((state) => ({ ...state, team: { ...state.team, look: { ...state.team.look, ...change } } }));

// Puts a nickname in its place of the team
const typeNickname = (index: number, nickname: string) =>
  updateTeamBuilder((state) => ({
    ...state,
    nicknames: state.nicknames.map((entry, place) => (place === index ? nickname : entry)),
  }));

// Takes a player out of the team, always leaving one field
const removeNickname = (index: number) =>
  updateTeamBuilder((state) => {
    const nicknames = state.nicknames.filter((_, place) => place !== index);
    return { ...state, nicknames: nicknames.length > 0 ? nicknames : [""] };
  });

// Opens one more place in the team
const addNickname = () =>
  updateTeamBuilder((state) => ({ ...state, nicknames: [...state.nicknames, ""].slice(0, MAX_MEMBERS) }));

// The team builder: the players, their content and look, the stage and the link
const TeamBuilder = ({ widgetMessages }: TeamBuilderProps) => {
  const { locale, t } = useI18n();
  const { nicknames, language: chosen, team, scene } = useTeamBuilder();
  const lookups = useTeamLookups(nicknames);
  const origin = useOrigin();
  const [tab, setTab] = useState<TabId>("team");
  const [size, setSize] = useState<Size | null>(null);
  const today = useSyncExternalStore(noSubscribe, todayStart, nothingYet);
  const language = chosen ?? locale;
  const text = widgetText(language, widgetMessages[language] ?? {});
  const found = uniqueFound(lookups.slice(0, nicknames.length));
  const players = found.map((lookup) => lookup.profile.id);
  const snapshots = found.length > 0 ? found.map(snapshotOf) : SAMPLE_TEAM;
  const settings = { ...team, players };
  const view = teamView(snapshots, settings, today);
  const href = players.length > 0 && origin ? teamHref(origin, language, settings) : null;
  const measured = useCallback((next: Size) => setSize(next), []);
  const list = useRef<HTMLOListElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  useKeepFocusClear(sidebar);
  const duplicates = duplicatesOf(lookups.slice(0, nicknames.length));

  // Puts the focus in the field of a place once the list has changed
  const focusPlace = (place: number) =>
    requestAnimationFrame(() => [...(list.current?.querySelectorAll("input") ?? [])][place]?.focus());

  return (
    <div className={styles.builder}>
      <aside aria-label={t("team.players")} ref={sidebar} className={styles.sidebar}>
        <section className={styles.members}>
          <h2 className={styles.heading}>{t("team.players")}</h2>
          <ol ref={list} className={styles.list}>
            {nicknames.map((nickname, index) => (
              <MemberField
                key={SLOTS[index]}
                number={index + 1}
                nickname={nickname}
                lookup={lookups[index] ?? { status: "idle" }}
                duplicate={duplicates[index]}
                onChange={(next) => typeNickname(index, next)}
                onRemove={
                  nicknames.length > 1
                    ? () => {
                        removeNickname(index);
                        focusPlace(Math.min(index, nicknames.length - 2));
                      }
                    : undefined
                }
              />
            ))}
          </ol>
          {nicknames.length < MAX_MEMBERS ? (
            <button
              type="button"
              onClick={() => {
                addNickname();
                focusPlace(nicknames.length);
              }}
              className={styles.add}
            >
              <Icon name="plus" size={16} />
              {t("team.add")}
            </button>
          ) : null}
          <p className={styles.hint}>{t("team.hint")}</p>
        </section>
        <Tabs<TabId>
          label={t("builder.label")}
          value={tab}
          onChange={setTab}
          sticky
          className={styles.tabs}
          tabs={[
            {
              value: "team",
              label: t("team.tab"),
              icon: "list",
              content: (
                <TeamContent
                  team={team}
                  language={language}
                  onTeam={changeTeam}
                  onLook={changeLook}
                  onLanguage={(next) => updateTeamBuilder((state) => ({ ...state, language: next }))}
                />
              ),
            },
            {
              value: "style",
              label: t("tab.style"),
              icon: "droplet",
              content: <StyleTab settings={team.look} level={view.average?.level ?? 1} onChange={changeLook} />,
            },
          ]}
        />
        <div className={styles.footer}>
          <LinkPanel href={href} size={size} waiting={t("team.needPlayers")} />
        </div>
      </aside>
      <div className={styles.stage}>
        <TeamStage
          view={view}
          team={settings}
          text={text}
          scene={scene}
          live={players.length > 0}
          onScene={(next) => updateTeamBuilder((state) => ({ ...state, scene: next }))}
          onSize={measured}
        />
      </div>
    </div>
  );
};

export default TeamBuilder;

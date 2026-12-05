import { cx } from "@/shared/lib/cx";

import { RADAR_WIDTHS, radarUrl } from "../../model/photos";
import type { MapScene } from "../../model/stage";

import styles from "./Hud.module.scss";

// The colours of the two sides: the player's own side and the other one
const OWN = "#e8b448";
const OTHER = "#6f9fe0";

// A rifle in profile, its muzzle to the right, on a 100 by 28 grid
const RIFLE = [
  "M0 9 22 7.5V14L2 18H0Z",
  "M22 7h28l1.5-1.5h3L56 7v7H22Z",
  "M26 14h6l-2.5 9h-5Z",
  "M40 14h7c1 5 4 9 8 11l-5 3c-5-3-9-8-10-14Z",
  "M56 7.5h16V13H56Z M56 5.5h20v2H56Z M72 8.5h24v2H72Z M88 4h3v4.5h-3Z M96 7.8h4v3.4h-4Z",
].join(" ");

// A pistol in profile on the same grid
const PISTOL = [
  "M30 6h40v7H30Z M31 4.5h3V6h-3Z M66 4.5h2V6h-2Z M30 13h36v2.5H30Z",
  "M32 15h12l-3 12H29Z",
  "M44 15.5h9c0 3-2 5-5 5h-3v-1.6h3c2 0 3-1.4 3-3h-7Z",
].join(" ");

// A knife in profile on the same grid
const KNIFE =
  "M18 11h20v6H18c-2 0-3-1.3-3-3s1-3 3-3Z M38 9h2.5v10H38Z M40.5 10.5H76c5 0 9 1.5 12 4-4 1.5-9 3-15 3H40.5Z";

// Steam-like portraits for the top bar: a colour and whether the player is alive
const PORTRAITS = [
  ["#6d5a4a", true],
  ["#4f6a7d", true],
  ["#7a4f58", true],
  ["#5d6f4d", false],
  ["#3f4a63", true],
  ["#5a6f86", true],
  ["#7d6a3f", false],
  ["#4a5d55", true],
  ["#6a4f7a", false],
  ["#80553f", true],
] as const;

// One square portrait with a stripe in the side's colour, dimmed when dead
const Portrait = ({ x, colour, alive, side }: { x: number; colour: string; alive: boolean; side: string }) => (
  <g transform={`translate(${String(x)} 6)`} opacity={alive ? 1 : 0.3}>
    <rect width="34" height="34" fill={colour} />
    <circle cx="17" cy="14" r="6" className={styles.face} />
    <path d="M6 34c1-7 5-11 11-11s10 4 11 11Z" className={styles.face} />
    {alive ? <rect y="37" width="34" height="3" fill={side} /> : null}
  </g>
);

// The top bar: five portraits a side around the round clock and the score
const TopBar = () => (
  <g>
    {PORTRAITS.map(([colour, alive], index) => (
      <Portrait
        key={colour}
        x={index < 5 ? 720 + index * 38 : 1014 + (index - 5) * 38}
        colour={colour}
        alive={alive}
        side={index < 5 ? OWN : OTHER}
      />
    ))}
    <rect x="912" y="0" width="96" height="62" className={styles.box} />
    <text x="960" y="32" textAnchor="middle" className={styles.clock}>
      1:42
    </text>
    <text x="938" y="55" textAnchor="middle" className={cx(styles.score, styles.own)}>
      7
    </text>
    <text x="982" y="55" textAnchor="middle" className={cx(styles.score, styles.other)}>
      5
    </text>
  </g>
);

// Where the teammates and a spotted enemy stand around the player
const MATES = [
  [-58, 46],
  [52, 72],
  [-34, -84],
  [88, -26],
] as const;

// Generic corridors for the radar when the scene is not a map
const CORRIDORS = "M110 250h60v-60h40v-70h-40V80h-40v70h-20Z M210 200h60V90h-40v70h-20Z M170 250h100v30H170Z";

// The round radar in the top left: the map's overview, the team and an enemy
const Radar = ({ map, sharp }: { map?: MapScene; sharp: boolean }) => (
  <g>
    <defs>
      <clipPath id="hud-radar">
        <circle cx="174" cy="174" r="144" />
      </clipPath>
    </defs>
    <circle cx="174" cy="174" r="144" className={styles.disc} />
    <g clipPath="url(#hud-radar)" className={styles.map}>
      {map ? (
        <image
          href={radarUrl(map, sharp ? RADAR_WIDTHS.sharp : RADAR_WIDTHS.normal)}
          x="-36"
          y="-36"
          width="420"
          height="420"
        />
      ) : (
        <path d={CORRIDORS} className={styles.ground} />
      )}
    </g>
    <circle cx="174" cy="174" r="144" className={styles.rim} />
    <path d="M174 174 132 90a94 94 0 0 1 84 0Z" className={styles.cone} />
    {MATES.map(([dx, dy]) => (
      <circle key={`${String(dx)}${String(dy)}`} cx={174 + dx} cy={174 + dy} r="8" fill={OWN} className={styles.dot} />
    ))}
    <circle cx="230" cy="110" r="8" className={cx(styles.dot, styles.enemy)} />
    <circle cx="174" cy="174" r="10" fill="#ffffff" className={styles.dot} />
  </g>
);

// The killfeed: who took whom, with what and how; the newest is the player's own
const FEED = [
  { left: "kaze", right: "volt", weapon: RIFLE, headshot: true, own: true },
  { left: "nova", right: "drift", weapon: PISTOL, headshot: false, own: false },
  { left: "rook", right: "ember", weapon: RIFLE, headshot: true, own: false },
] as const;

// An estimate of how wide a name is drawn on the feed
const nameWidth = (name: string) => name.length * 10;

// A small head with a cross through it, the mark of a headshot
const Headshot = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${String(x)} ${String(y)})`} className={styles.line}>
    <circle cx="8" cy="8" r="6" />
    <path d="M3 8h10M8 3v10" className={styles.cut} />
  </g>
);

// One row of the killfeed, laid out from the right edge
const Kill = ({ row, y }: { row: (typeof FEED)[number]; y: number }) => {
  const right = 1890;
  const victim = nameWidth(row.right);
  const icons = row.headshot ? 84 : 62;
  const width = victim + icons + nameWidth(row.left) + 28;
  return (
    <g>
      <rect
        x={right - width}
        y={y}
        width={width + 14}
        height="32"
        rx="3"
        className={row.own ? styles.mine : styles.row}
      />
      <text x={right - width + 10} y={y + 22} fill={OWN} className={styles.name}>
        {row.left}
      </text>
      <path
        d={row.weapon}
        transform={`translate(${String(right - victim - icons)} ${String(y + 9)}) scale(0.5)`}
        className={styles.icon}
      />
      {row.headshot ? <Headshot x={right - victim - 28} y={y + 8} /> : null}
      <text x={right} y={y + 22} textAnchor="end" fill={OTHER} className={styles.name}>
        {row.right}
      </text>
    </g>
  );
};

// The weapons on the right: the rifle in hand lit, the rest dim, slot numbers
const Inventory = () => (
  <g>
    <path d={RIFLE} transform="translate(1784 772) scale(1.1)" className={styles.held} />
    <text x="1894" y="826" textAnchor="end" className={styles.weapon}>
      AK-47
    </text>
    <path d={PISTOL} transform="translate(1817 850) scale(1.1)" className={styles.carried} />
    <path d={KNIFE} transform="translate(1784 906) scale(1.25)" className={styles.carried} />
    <g className={styles.carried}>
      <circle cx="1838" cy="992" r="9" />
      <rect x="1834" y="978" width="8" height="6" rx="1" />
      <rect x="1856" y="980" width="14" height="22" rx="3" />
    </g>
    <g className={styles.carried}>
      <rect x="1866" y="1018" width="28" height="20" rx="2" />
      <rect x="1871" y="1022" width="12" height="6" className={styles.screen} />
    </g>
    {[
      [1, 794],
      [2, 868],
      [3, 930],
      [4, 996],
      [5, 1034],
    ].map(([slot = 0, y = 0]) => (
      <text key={slot} x="1910" y={y} textAnchor="middle" className={styles.slot}>
        {slot}
      </text>
    ))}
  </g>
);

// Health under an armour mark, the side's emblem and the rounds in the magazine
const Status = () => (
  <g>
    <path d="M640 1042H918M1002 1042h278" className={styles.rule} />
    <path d="M582 992l15 5v13q0 13-15 19-15-6-15-19v-13Z" className={styles.fill} />
    <text x="612" y="1030" className={styles.big}>
      100
    </text>
    <rect x="612" y="1039" width="80" height="5" className={styles.fill} />
    <g className={styles.emblem}>
      <circle cx="960" cy="1036" r="30" />
      <path d="m960 1016 5 11h12l-10 7 4 12-11-7-11 7 4-12-10-7h12Z" className={styles.fill} />
    </g>
    <text x="1232" y="1030" className={styles.big}>
      30
    </text>
    <g className={styles.fill}>
      <rect x="1290" y="1008" width="5" height="22" rx="2" />
      <rect x="1298" y="1008" width="5" height="22" rx="2" />
    </g>
    <text x="1310" y="1030" className={styles.reserve}>
      90
    </text>
  </g>
);

// A game interface over the frame, laid out the way Counter-Strike 2 has it
const Hud = ({ map, sharp = false }: { map?: MapScene; sharp?: boolean }) => (
  <svg viewBox="0 0 1920 1080" aria-hidden="true" focusable="false" className={styles.hud}>
    <Radar map={map} sharp={sharp} />
    <TopBar />
    {FEED.map((row, index) => (
      <Kill key={row.left} row={row} y={66 + index * 38} />
    ))}
    <g className={styles.crosshair}>
      <path d="M960 526v-10M960 554v10M946 540h-10M974 540h10" />
    </g>
    <Inventory />
    <Status />
    <text x="34" y="1052" className={styles.money}>
      $4750
    </text>
  </svg>
);

export default Hud;

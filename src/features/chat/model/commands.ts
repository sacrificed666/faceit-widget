import { CHAT_KINDS, type ChatKind } from "@/features/report/model/day";
import { graphemes } from "@/shared/lib/graphemes";

// The chat bots and how each adds a command that reads an address
export const BOTS = {
  nightbot: { name: "Nightbot", line: (command: string, url: string) => `!addcom ${command} $(urlfetch ${url})` },
  streamelements: {
    name: "StreamElements",
    line: (command: string, url: string) => `!cmd add ${command} \${customapi.${url}}`,
  },
  fossabot: { name: "Fossabot", line: (command: string, url: string) => `!addcmd ${command} $(customapi ${url})` },
  streamlabs: {
    name: "Streamlabs Cloudbot",
    line: (command: string, url: string) => `!addcommand ${command} {readapi.${url}}`,
  },
} as const;

export type Bot = keyof typeof BOTS;

// The bots in the order of the list
export const BOT_IDS = Object.keys(BOTS).filter((key): key is Bot => key in BOTS);

// How long a command name may be, the mark included
const NAME_LIMIT = 24;

// The name each command starts with
export const DEFAULT_NAMES: Readonly<Record<ChatKind, string>> = {
  elo: "!elo",
  today: "!today",
  last: "!last",
  stats: "!stats",
  rank: "!rank",
};

// A command name as typed: letters, digits and underscores after one mark
export const cleanCommand = (value: string): string => {
  const word = graphemes(value.replaceAll(/[^\p{L}\p{N}_]/gu, ""))
    .slice(0, NAME_LIMIT - 1)
    .join("");
  return word ? `!${word}` : "";
};

// A finished command name, or the name it starts with when nothing is left
export const parseCommand = (value: unknown, kind: ChatKind): string =>
  (typeof value === "string" && cleanCommand(value)) || DEFAULT_NAMES[kind];

// The address a bot reads for a command of a player
export const chatUrl = (
  origin: string,
  query: { player: string; language: string; zone: string; kind: ChatKind },
): string =>
  `${origin}/api/chat?${new URLSearchParams({
    player: query.player,
    lang: query.language,
    tz: query.zone,
    ...(query.kind === "elo" ? {} : { kind: query.kind }),
  }).toString()}`;

export { CHAT_KINDS, type ChatKind };

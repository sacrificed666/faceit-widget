// A FACEIT player id: a UUID
const PLAYER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

// A nickname of letters, digits, dots, dashes and underscores
const NICKNAME = /^[\p{L}\p{N}_.-]{2,32}$/u;

// The player id of a widget link, or null when it is not one
export const parsePlayerId = (value: string | null | undefined): string | null => {
  const id = value?.trim().toLowerCase() ?? "";
  return PLAYER_ID.test(id) ? id : null;
};

// A nickname worth asking FACEIT about, or null
export const parseNickname = (value: string | null | undefined): string | null => {
  const nickname = value?.trim() ?? "";
  return NICKNAME.test(nickname) ? nickname : null;
};

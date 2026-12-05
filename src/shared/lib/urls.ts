import type { Locale } from "@/shared/i18n/locales";

// The widget builder in a language
export const homePath = (locale: Locale): `/${Locale}` => `/${locale}`;

// The team builder in a language
export const teamPath = (locale: Locale): `/${Locale}/team` => `/${locale}/team`;

// The chat commands page in a language
export const chatPath = (locale: Locale): `/${Locale}/chat` => `/${locale}/chat`;

// The overlay page that OBS loads, in the language of the widget
export const overlayPath = (locale: Locale): `/overlay/${Locale}` => `/overlay/${locale}`;

// The player's profile on FACEIT
export const faceitProfileUrl = (nickname: string): string =>
  `https://www.faceit.com/en/players/${encodeURIComponent(nickname)}`;

// A country flag served by the app
export const flagUrl = (countryCode: string): string => `/flags/${encodeURIComponent(countryCode.toUpperCase())}`;

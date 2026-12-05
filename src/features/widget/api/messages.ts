import "server-only";
import { LOCALES, type Locale } from "@/shared/i18n/locales";
import { getMessages } from "@/shared/i18n/server";

import { pickWidgetMessages, type WidgetMessages } from "../model/text";

// The widget's words in every language for a preview, the team's when asked
export const allWidgetMessages = async (
  { team }: { team: boolean } = { team: true },
): Promise<Partial<Record<Locale, WidgetMessages>>> => {
  const catalogs = await Promise.all(
    LOCALES.map(async (locale) => {
      const messages = pickWidgetMessages(await getMessages(locale));
      const kept = team
        ? messages
        : Object.fromEntries(Object.entries(messages).filter(([key]) => !key.startsWith("widget.team.")));
      return [locale, kept] as const;
    }),
  );
  return Object.fromEntries(catalogs);
};

import type { Locale } from "@/shared/i18n/locales";
import {
  createFallbackTranslator,
  type Message,
  type MessageKey,
  type Messages,
  type Translate,
} from "@/shared/i18n/translate";
import { createFormatter, type Formatter } from "@/shared/lib/format";

// The words of the widget only, a few dozen per language
export type WidgetMessages = Readonly<Partial<Record<MessageKey, Message>>>;

// The words and numbers of a widget in its own language
export interface WidgetText {
  locale: Locale;
  t: Translate;
  format: Formatter;
}

// Whether a message belongs to the widget
const isWidgetKey = (key: string): boolean => key.startsWith("widget.");

// The widget messages of a catalog
export const pickWidgetMessages = (messages: Messages): WidgetMessages =>
  Object.fromEntries(Object.entries(messages).filter(([key]) => isWidgetKey(key)));

// A translator and a formatter for the widget in a language
export const widgetText = (locale: Locale, messages: WidgetMessages): WidgetText => ({
  locale,
  t: createFallbackTranslator(locale, messages),
  format: createFormatter(locale),
});

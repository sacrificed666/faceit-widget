import "./overlay.scss";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale, LOCALES } from "@/shared/i18n/locales";
import { getI18n } from "@/shared/i18n/server";

import { FONT_VARIABLES } from "../../fonts";

// Prerenders the widget in every language
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

// The widget has a name for the tab and stays out of search results
export const generateMetadata = async ({ params }: LayoutProps<"/overlay/[locale]">): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t("widget.title"), robots: { index: false, follow: false } };
};

// A bare transparent page for the browser source of OBS
const OverlayLayout = async ({ children, params }: LayoutProps<"/overlay/[locale]">) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={FONT_VARIABLES}>
      <body>{children}</body>
    </html>
  );
};

export default OverlayLayout;

import { ImageResponse } from "next/og";

import { OG_COLORS, OG_FONTS, OG_SIZE } from "@/features/seo/og/assets";
import { OgFrame, OgLevel } from "@/features/seo/og/components";
import { SAMPLE_SESSION, SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { DEFAULT_LOCALE, isLocale, LOCALES } from "@/shared/i18n/locales";
import { getI18n } from "@/shared/i18n/server";

export const size = OG_SIZE;
export const contentType = "image/png";

// One share card per language
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

// Alt text of the share card in the page language
export const generateImageMetadata = async ({ params }: { params: Promise<{ locale: string }> }) => {
  const { locale } = await params;
  const { t } = await getI18n(isLocale(locale) ? locale : DEFAULT_LOCALE);
  return [{ id: "card", alt: t("hero.title"), size, contentType }];
};

// Share card with the title and a drawn sample of the widget
const Image = async ({ params }: { params: Promise<{ locale: string }> }) => {
  const { locale } = await params;
  const { t, format } = await getI18n(isLocale(locale) ? locale : DEFAULT_LOCALE);
  const { elo, level } = SAMPLE_SNAPSHOT;

  return new ImageResponse(
    <OgFrame kicker={t("hero.kicker")} name={`FACEIT ${t("app.name")}`}>
      <div style={{ display: "flex", alignItems: "center", gap: 56, marginTop: "auto", marginBottom: "auto" }}>
        <span style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, width: 560 }}>
          {t("hero.title")}
        </span>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            width: 440,
            padding: 28,
            borderRadius: 28,
            border: `1px solid ${OG_COLORS.line}`,
            background: OG_COLORS.surface,
            backgroundImage: "radial-gradient(320px 240px at 100% 0%, rgba(255, 99, 9, 0.22), rgba(24, 25, 27, 0) 70%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <OgLevel level={level} size={84} />
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontSize: 64, fontWeight: 800 }}>{format.integer(elo)}</span>
              <span style={{ fontSize: 24, fontWeight: 800, color: OG_COLORS.muted }}>{t("widget.elo")}</span>
            </div>
          </div>
          <div style={{ display: "flex", height: 10, borderRadius: 10, background: "rgba(255,255,255,0.12)" }}>
            <div style={{ display: "flex", width: "70%", borderRadius: 10, background: "#ff6309" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 21, fontWeight: 800 }}>
            <span
              style={{
                padding: "6px 14px",
                borderRadius: 40,
                color: OG_COLORS.good,
                background: "rgba(63,191,63,0.16)",
              }}
            >
              {t("widget.wins", { count: SAMPLE_SESSION.wins })}
            </span>
            <span
              style={{
                padding: "6px 14px",
                borderRadius: 40,
                color: OG_COLORS.bad,
                background: "rgba(240,106,106,0.16)",
              }}
            >
              {t("widget.losses", { count: SAMPLE_SESSION.losses })}
            </span>
            <span style={{ marginLeft: "auto", color: OG_COLORS.good }}>{format.signed(SAMPLE_SESSION.change, 0)}</span>
          </div>
        </div>
      </div>
    </OgFrame>,
    { ...size, fonts: OG_FONTS },
  );
};

export default Image;

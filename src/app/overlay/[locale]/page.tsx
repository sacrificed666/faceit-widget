import { notFound } from "next/navigation";
import { Suspense } from "react";

import { pickWidgetMessages } from "@/features/widget/model/text";
import Overlay from "@/features/widget/ui/Overlay/Overlay";
import { isLocale } from "@/shared/i18n/locales";
import { getMessages } from "@/shared/i18n/server";

// The widget for OBS; its link carries the player and the look
const OverlayPage = async ({ params }: PageProps<"/overlay/[locale]">) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = pickWidgetMessages(await getMessages(locale));
  return (
    <Suspense>
      <Overlay locale={locale} messages={messages} />
    </Suspense>
  );
};

export default OverlayPage;

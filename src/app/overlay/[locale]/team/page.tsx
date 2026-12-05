import { notFound } from "next/navigation";
import { Suspense } from "react";

import TeamOverlay from "@/features/team/ui/TeamOverlay/TeamOverlay";
import { pickWidgetMessages } from "@/features/widget/model/text";
import { isLocale } from "@/shared/i18n/locales";
import { getMessages } from "@/shared/i18n/server";

// The team widget for OBS; its link carries the players and the look
const TeamOverlayPage = async ({ params }: PageProps<"/overlay/[locale]/team">) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = pickWidgetMessages(await getMessages(locale));
  return (
    <Suspense>
      <TeamOverlay locale={locale} messages={messages} />
    </Suspense>
  );
};

export default TeamOverlayPage;

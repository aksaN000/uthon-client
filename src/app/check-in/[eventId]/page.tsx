import type { Metadata } from "next";
import CheckInLanding from "@/components/CheckInLanding";

export const metadata: Metadata = { title: "Check in" };

export default async function CheckInLandingPage({ params, searchParams }: PageProps<"/check-in/[eventId]">) {
  const { eventId } = await params;
  const { t } = await searchParams;
  return <CheckInLanding eventId={eventId} token={typeof t === "string" ? t : ""} />;
}

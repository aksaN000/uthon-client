import type { Metadata } from "next";
import CheckInScreen from "@/components/dashboard/CheckInScreen";
import { apiFetch } from "@/lib/api";
import type { UthonEvent } from "@/lib/types";

export const metadata: Metadata = { title: "Check-in" };

export default async function CheckInPage({ params }: PageProps<"/dashboard/manage/[id]/check-in">) {
  const { id } = await params;
  const event = await apiFetch<UthonEvent>(`/events/${id}`).catch(() => null);
  return <CheckInScreen id={id} title={event?.title ?? "Check-in"} />;
}

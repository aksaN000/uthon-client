import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import EventAttendees from "@/components/dashboard/EventAttendees";
import { apiFetch } from "@/lib/api";
import type { UthonEvent } from "@/lib/types";

export const metadata: Metadata = { title: "Attendees" };

export default async function ManageEventPage({ params }: PageProps<"/dashboard/manage/[id]">) {
  const { id } = await params;
  const event = await apiFetch<UthonEvent>(`/events/${id}`).catch(() => null);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link href="/dashboard/manage" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All my events
      </Link>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{event?.title ?? "Event"}</h1>
      <div className="mt-6">
        <EventAttendees id={id} />
      </div>
    </div>
  );
}

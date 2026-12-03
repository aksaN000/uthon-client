import { ArrowRight, CalendarX } from "lucide-react";
import Link from "next/link";
import { EventGrid } from "@/components/events/EventCard";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { UthonEvent } from "@/lib/types";

export default async function UpcomingEvents() {
  const events = await apiFetch<UthonEvent[]>("/events/upcoming?limit=6").catch(() => null);

  if (!events) {
    return <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Events could not be loaded right now. Please refresh in a moment.</p>;
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed p-12 text-center">
        <CalendarX className="size-10 text-muted-foreground" />
        <p className="mt-4 font-medium">No upcoming events yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Be the first to organise one in your area.</p>
        <Button asChild className="mt-5">
          <Link href="/events/create">Create an event</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <EventGrid events={events} />
      <div className="mt-10 text-center">
        <Button asChild variant="outline" size="lg" className="rounded-full px-7">
          <Link href="/events">
            See all upcoming events <ArrowRight />
          </Link>
        </Button>
      </div>
    </>
  );
}

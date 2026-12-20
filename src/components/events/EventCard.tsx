import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";
import { typeLabel } from "@/lib/event-types";
import { formatDate, formatTime } from "@/lib/format";
import type { UthonEvent } from "@/lib/types";
import { CountdownBadge, SampleBadge, SpotsBar, TypeBadge } from "./EventBadges";
import EventImage from "./EventImage";

export default function EventCard({ event }: { event: UthonEvent }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <div className="relative">
        <EventImage
          src={event.thumbnail}
          alt={event.title}
          type={event.type}
          className="aspect-[16/10] transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
          <TypeBadge type={event.type} label={typeLabel(event)} />
          <CountdownBadge date={event.eventDate} hours={event.durationHours} />
        </div>
        {event.seed && <SampleBadge className="absolute bottom-3 left-3" />}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="line-clamp-2 min-h-[3.5rem] text-xl font-semibold leading-snug">
          <Link href={`/events/${event._id}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring">
            {event.title}
          </Link>
        </h3>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              {event.location.area}, {event.location.district}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-primary" />
            {formatDate(event.eventDate)} · {formatTime(event.eventDate)}
          </p>
        </div>
        <div className="mt-auto space-y-4 pt-2">
          <SpotsBar going={event.counts.going} capacity={event.capacity} waitlisted={event.counts.waitlisted} />
          <p className="flex items-center justify-between border-t pt-4 text-sm font-semibold text-primary">
            View Event
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </p>
        </div>
      </div>
    </article>
  );
}

export function EventGrid({ events }: { events: UthonEvent[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </div>
  );
}

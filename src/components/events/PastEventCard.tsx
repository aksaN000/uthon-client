import { CalendarDays, FileClock, HandHeart, MapPin, Package, UserCheck } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { typeLabel } from "@/lib/event-types";
import { formatDate } from "@/lib/format";
import type { UthonEvent } from "@/lib/types";
import { SampleBadge, TypeBadge } from "./EventBadges";
import EventImage from "./EventImage";

export default function PastEventCard({ event }: { event: UthonEvent }) {
  const { report, counts } = event;
  const headline = report?.itemsDistributed[0];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative">
        <EventImage
          src={event.thumbnail}
          alt={event.title}
          type={event.type}
          className="aspect-[16/10] transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <TypeBadge type={event.type} label={typeLabel(event)} />
          <Badge className="border-0 bg-leaf text-leaf-foreground">Completed</Badge>
        </div>
        {event.seed && <SampleBadge className="absolute bottom-3 left-3" />}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="line-clamp-2 text-xl font-semibold leading-snug">{event.title}</h3>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              {event.location.area}, {event.location.district}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-primary" />
            {formatDate(event.eventDate)}
          </p>
        </div>

        <ul className="mt-auto space-y-2 border-t pt-4 text-sm">
          <li className="flex items-center gap-2">
            <UserCheck className="size-4 shrink-0 text-leaf" />
            <span>
              <span className="font-semibold">{counts.attended}</span> of {counts.going} volunteers checked in
            </span>
          </li>
          {report ? (
            <>
              {report.peopleReached > 0 && (
                <li className="flex items-center gap-2">
                  <HandHeart className="size-4 shrink-0 text-leaf" />
                  <span>
                    <span className="font-semibold">{report.peopleReached.toLocaleString("en-US")}</span> people reached
                  </span>
                </li>
              )}
              {headline && (
                <li className="flex items-center gap-2">
                  <Package className="size-4 shrink-0 text-leaf" />
                  <span>
                    <span className="font-semibold">{headline.quantity.toLocaleString("en-US")}</span> {headline.item.toLowerCase()}
                  </span>
                </li>
              )}
            </>
          ) : (
            <li className="flex items-center gap-2 text-muted-foreground">
              <FileClock className="size-4 shrink-0" /> Impact report not published yet
            </li>
          )}
        </ul>

        <Link
          href={`/events/${event._id}`}
          className="mt-2 text-sm font-semibold text-primary underline-offset-4 after:absolute after:inset-0 hover:underline"
        >
          {report ? "See what it achieved" : "View event"}
        </Link>
      </div>
    </article>
  );
}

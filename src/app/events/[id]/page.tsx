import { CalendarDays, CheckCircle2, Clock, MapPin, PackageCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountdownBadge, SampleBadge, SpotsBar, TypeBadge } from "@/components/events/EventBadges";
import EventImage from "@/components/events/EventImage";
import JoinPanel from "@/components/events/JoinPanel";
import ImpactReport from "@/components/events/ImpactReport";
import { SmallEventMap } from "@/components/map";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ApiError, apiFetch } from "@/lib/api";
import { typeLabel } from "@/lib/event-types";
import { formatDate, formatTime, hoursLabel } from "@/lib/format";
import type { PhotoCredit, UthonEvent } from "@/lib/types";

function hasEnded(event: UthonEvent) {
  return new Date(event.eventDate).getTime() + event.durationHours * 3600e3 <= Date.now();
}

async function getEvent(id: string) {
  try {
    return await apiFetch<UthonEvent>(`/events/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const { id } = await params;
  const event = await apiFetch<UthonEvent>(`/events/${id}`).catch(() => null);
  if (!event) return { title: "Event not found" };
  return {
    title: event.title,
    description: `${typeLabel(event)} in ${event.location.area}, ${event.location.district} on ${formatDate(event.eventDate)}.`,
  };
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const event = await getEvent(id);
  const end = new Date(new Date(event.eventDate).getTime() + event.durationHours * 3600e3);
  const ended = hasEnded(event);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="relative">
        <EventImage
          src={event.thumbnail}
          alt={event.title}
          type={event.type}
          priority
          sizes="100vw"
          className="aspect-[16/9] rounded-3xl sm:aspect-[21/8]"
        />
        <div className="absolute left-4 right-4 top-4 flex flex-wrap gap-2">
          <TypeBadge type={event.type} label={typeLabel(event)} className="text-sm" />
          <CountdownBadge date={event.eventDate} hours={event.durationHours} className="text-sm" />
          {event.seed && <SampleBadge className="text-sm" />}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold leading-tight sm:text-5xl">{event.title}</h1>

          <Link
            href={`/organizers/${event.organizer.id}`}
            className="mt-5 inline-flex items-center gap-3 rounded-full border bg-card py-1.5 pl-1.5 pr-4 transition hover:border-primary"
          >
            <Avatar className="size-8">
              {event.organizer.image && <AvatarImage src={event.organizer.image} alt={event.organizer.name} />}
              <AvatarFallback className="bg-secondary text-xs">{event.organizer.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="text-sm">
              Organised by <span className="font-semibold">{event.organizer.name}</span>
            </span>
          </Link>

          {event.seed && (
            <p className="mt-5 rounded-xl border border-dashed bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
              This is a sample event so you can try Uthon. It is not a real drive, and sample events are refreshed every day.
            </p>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Info icon={CalendarDays} label="Date" value={formatDate(event.eventDate, { weekday: "long" })} />
            <Info icon={Clock} label="Time" value={`${formatTime(event.eventDate)} to ${formatTime(end)} (${hoursLabel(event.durationHours)})`} />
            <Info icon={MapPin} label="Location" value={`${event.location.area}, ${event.location.district}, ${event.location.division}`} />
          </div>

          <section className="mt-10">
            <h2 className="text-2xl font-semibold">About this event</h2>
            <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">{event.description}</p>
          </section>

          {!ended && event.itemsToBring.length > 0 && (
            <section className="mt-10">
              <h2 className="flex items-center gap-2 text-2xl font-semibold">
                <PackageCheck className="size-6 text-primary" /> What to bring
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {event.itemsToBring.map((item) => (
                  <li key={item} className="flex items-center gap-2 rounded-xl border bg-card px-4 py-3">
                    <CheckCircle2 className="size-4 text-leaf" /> {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {event.report && <ImpactReport report={event.report} checkedIn={event.counts.attended} />}

          {ended && !event.report && (
            <p className="mt-10 rounded-2xl border border-dashed p-6 text-muted-foreground">
              This event has ended. The organiser has not published an impact report yet.
            </p>
          )}

          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Where</h2>
            <p className="mt-2 text-muted-foreground">
              Approximate location. The exact meeting point is shared with volunteers who have a spot.
            </p>
            <div className="mt-4">
              <SmallEventMap events={[event]} height={320} />
            </div>
          </section>

          {event.photoCredits && event.photoCredits.length > 0 && <PhotoCredits credits={event.photoCredits} />}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Users className="size-4 text-primary" /> {ended ? "Attendance" : "Volunteers"}
            </p>
            <div className="mt-3">
              {ended ? (
                <Attendance attended={event.counts.attended} going={event.counts.going} />
              ) : (
                <SpotsBar going={event.counts.going} capacity={event.capacity} waitlisted={event.counts.waitlisted} />
              )}
            </div>
          </div>
          <JoinPanel event={event} />
        </aside>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        <Icon className="size-4 text-primary" /> {label}
      </p>
      <p className="mt-2 font-medium leading-snug">{value}</p>
    </div>
  );
}

function Attendance({ attended, going }: { attended: number; going: number }) {
  const percent = going > 0 ? Math.round((attended / going) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-leaf" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{attended} of {going}</span> volunteers checked in ({percent}%)
      </p>
    </div>
  );
}

function PhotoCredits({ credits }: { credits: PhotoCredit[] }) {
  return (
    <section className="mt-10 border-t pt-6 text-xs text-muted-foreground">
      <h2 className="font-semibold uppercase tracking-widest">Photo credits</h2>
      <ul className="mt-2 space-y-1">
        {credits.map((credit) => (
          <li key={credit.source}>
            <a href={credit.source} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
              {credit.author}
            </a>
            , {credit.license}, via Wikimedia Commons
          </li>
        ))}
      </ul>
    </section>
  );
}

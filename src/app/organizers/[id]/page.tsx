import { CalendarCheck, FileCheck2, MapPin, UserCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventGrid } from "@/components/events/EventCard";
import PastEventCard from "@/components/events/PastEventCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { OrganizerProfile, UthonEvent } from "@/lib/types";

function hasEnded(event: UthonEvent) {
  return new Date(event.eventDate).getTime() + event.durationHours * 3600e3 <= Date.now();
}

async function getProfile(id: string) {
  try {
    return await apiFetch<OrganizerProfile>(`/organizers/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps<"/organizers/[id]">): Promise<Metadata> {
  const { id } = await params;
  const profile = await apiFetch<OrganizerProfile>(`/organizers/${encodeURIComponent(id)}`).catch(() => null);
  return { title: profile ? `${profile.organizer.name}, organiser` : "Organiser" };
}

export default async function OrganizerPage({ params }: PageProps<"/organizers/[id]">) {
  const { id } = await params;
  const { organizer, memberSince, stats, events } = await getProfile(id);
  const future = events.filter((e) => !hasEnded(e)).reverse();
  const past = events.filter(hasEnded);

  const facts = [
    { icon: CalendarCheck, value: String(stats.eventsHeld), label: "Events held" },
    { icon: UserCheck, value: stats.attendanceRate === null ? "-" : `${stats.attendanceRate}%`, label: "Volunteers who showed up" },
    { icon: FileCheck2, value: stats.reportRate === null ? "-" : `${stats.reportRate}%`, label: "Events with an impact report" },
    { icon: MapPin, value: String(stats.districts.length), label: "Districts served" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <section className="flex flex-col gap-6 rounded-3xl border bg-card p-8 shadow-sm sm:flex-row sm:items-center">
        <Avatar className="size-20">
          {organizer.image && <AvatarImage src={organizer.image} alt={organizer.name} />}
          <AvatarFallback className="bg-secondary text-2xl font-semibold">{organizer.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Organiser</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{organizer.name}</h1>
          <p className="mt-1 text-muted-foreground">
            Organising on Uthon since {formatDate(memberSince, { weekday: undefined })} · {stats.districts.join(", ")}
          </p>
        </div>
      </section>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {facts.map(({ icon: Icon, value, label }) => (
          <div key={label} className="rounded-2xl border bg-card p-5">
            <Icon className="size-5 text-primary" />
            <dd className="mt-2 font-heading text-3xl font-semibold">{value}</dd>
            <dt className="text-sm text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">
        Facts, not star ratings: worked out from check-ins and published reports.
      </p>

      {future.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Upcoming events</h2>
          <div className="mt-6">
            <EventGrid events={future} />
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Past events</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((event) => (
              <PastEventCard key={event._id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

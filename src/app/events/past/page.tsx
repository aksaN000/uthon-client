import { CalendarCheck, Clock, HandHeart, History, UserCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import EventFilters, { PAST_SORTS } from "@/components/events/EventFilters";
import PastEventCard from "@/components/events/PastEventCard";
import { EventGridSkeleton } from "@/components/events/EventSkeletons";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { cleanEventQuery, type EventQueryParams, MAX_PAST, PAGE_SIZE, pastLimit } from "@/lib/event-query";
import type { PastEvents } from "@/lib/types";

export const metadata: Metadata = {
  title: "Past events",
  description: "Completed community service events in Bangladesh and what each one achieved.",
};

function moreQuery(query: URLSearchParams, limit: number) {
  const next = new URLSearchParams(query);
  next.set("limit", String(limit + PAGE_SIZE));
  return next.toString();
}

async function Results({ params }: { params: EventQueryParams }) {
  const query = cleanEventQuery(params, PAST_SORTS.map((sort) => sort.value));
  const filtered = query.has("search") || query.has("type") || query.has("division");
  const limit = pastLimit(params.limit);
  const data = await apiFetch<PastEvents>(`/events/past?${query.toString()}&limit=${limit}`).catch(() => null);

  if (!data) {
    return <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Past events could not be loaded. Please try again.</p>;
  }

  const { events, summary } = data;
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed p-14 text-center">
        <History className="size-10 text-muted-foreground" />
        <p className="mt-4 text-lg font-medium">
          {filtered ? "No past events match these filters" : "No completed events yet"}
        </p>
        <p className="mt-1 text-muted-foreground">
          {filtered ? "Try another search, type or division, or clear the filters." : "Once an event ends, it shows up here with its impact report."}
        </p>
      </div>
    );
  }

  const stats = [
    { icon: CalendarCheck, value: summary.eventsHeld, label: "Events completed", note: `${summary.reportsPublished} with impact reports` },
    {
      icon: UserCheck,
      value: summary.checkedIn,
      label: "Volunteers checked in",
      note: summary.attendanceRate === null ? "" : `${summary.attendanceRate}% of those who signed up`,
    },
    { icon: Clock, value: summary.verifiedHours, label: "Verified service hours", note: "Counted from QR check-ins" },
    { icon: HandHeart, value: summary.peopleReached, label: "People reached", note: `Across ${summary.districts} ${summary.districts === 1 ? "district" : "districts"}` },
  ];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ icon: Icon, value, label, note }) => (
          <div key={label} className="rounded-2xl border bg-card p-5 shadow-sm">
            <Icon className="size-5 text-leaf" />
            <p className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">{value.toLocaleString("en-US")}</p>
            <p className="mt-1 text-sm font-medium">{label}</p>
            {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
          </div>
        ))}
      </div>

      {summary.topItems.length > 0 && (
        <section className="rounded-2xl border bg-leaf/5 p-6">
          <h2 className="text-xl font-semibold">From the impact reports</h2>
          <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.topItems.map((item) => (
              <li key={item.item} className="flex items-baseline justify-between gap-4 border-b border-dashed pb-2">
                <span className="text-muted-foreground">{item.item}</span>
                <span className="font-heading text-xl font-semibold">{item.quantity.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <PastEventCard key={event._id} event={event} />
        ))}
      </div>

      {events.length < summary.eventsHeld && limit < MAX_PAST && (
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Showing {events.length} of {summary.eventsHeld} past events
          </p>
          <Button asChild variant="outline" size="lg" className="mt-3 rounded-full px-7">
            <Link href={`/events/past?${moreQuery(query, limit)}`} scroll={false}>
              Show more
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}

export default async function PastEventsPage({ searchParams }: PageProps<"/events/past">) {
  const params = (await searchParams) as EventQueryParams;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Past events"
        title="What showing up achieved"
        description="Every completed event, how many volunteers actually came, and what the organiser reported afterwards."
      />
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-28 w-full rounded-2xl" />}>
          <EventFilters sorts={PAST_SORTS} showViewToggle={false} />
        </Suspense>
      </div>
      <div className="mt-8">
        <Suspense key={JSON.stringify(params)} fallback={<EventGridSkeleton />}>
          <Results params={params} />
        </Suspense>
      </div>
    </div>
  );
}

import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { EventGrid } from "@/components/events/EventCard";
import EventFilters from "@/components/events/EventFilters";
import { EventGridSkeleton } from "@/components/events/EventSkeletons";
import { EventsMap } from "@/components/map";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { UthonEvent } from "@/lib/types";

export const metadata: Metadata = {
  title: "Upcoming events",
  description: "Community service events coming up across Bangladesh. Join one near you.",
};

type Params = { search?: string; type?: string; division?: string; sort?: string; view?: string };

async function Results({ params }: { params: Params }) {
  const query = new URLSearchParams();
  for (const key of ["search", "type", "division", "sort"] as const) {
    if (params[key]) query.set(key, params[key]!);
  }
  const events = await apiFetch<UthonEvent[]>(`/events?${query.toString()}`).catch(() => null);

  if (!events) {
    return <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Events could not be loaded. Please try again.</p>;
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed p-14 text-center">
        <SearchX className="size-10 text-muted-foreground" />
        <p className="mt-4 text-lg font-medium">No upcoming events match these filters</p>
        <p className="mt-1 text-muted-foreground">Try another type or division, or clear the filters.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{events.length}</span> upcoming{" "}
        {events.length === 1 ? "event" : "events"}
      </p>
      {params.view === "map" ? <EventsMap events={events} /> : <EventGrid events={events} />}
    </div>
  );
}

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  const params = (await searchParams) as Params;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Upcoming events</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Find a way to show up</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Every event here is in the future. Past events drop off automatically.
      </p>

      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-28 w-full rounded-2xl" />}>
          <EventFilters />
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

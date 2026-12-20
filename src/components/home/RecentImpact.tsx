import { ArrowRight } from "lucide-react";
import Link from "next/link";
import PastEventCard from "@/components/events/PastEventCard";
import { apiFetch } from "@/lib/api";
import type { PastEvents } from "@/lib/types";

export default async function RecentImpact() {
  const data = await apiFetch<PastEvents>("/events/past?limit=3").catch(() => null);
  if (!data || data.events.length === 0) return null;

  return (
    <div className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-2xl font-semibold">Recently completed</h3>
        <Link href="/events/past" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          See all past events <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.events.map((event) => (
          <PastEventCard key={event._id} event={event} />
        ))}
      </div>
    </div>
  );
}

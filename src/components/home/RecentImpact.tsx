import { ArrowRight } from "lucide-react";
import Link from "next/link";
import PastEventCard from "@/components/events/PastEventCard";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { PastEvents } from "@/lib/types";

export default async function RecentImpact() {
  const data = await apiFetch<PastEvents>("/events/past?limit=3").catch(() => null);
  if (!data || data.events.length === 0) return null;

  return (
    <div className="mt-14">
      <h3 className="text-2xl font-semibold">Recently completed</h3>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.events.map((event) => (
          <PastEventCard key={event._id} event={event} />
        ))}
      </div>
      <div className="mt-10 text-center">
        <Button asChild variant="outline" size="lg" className="rounded-full px-7">
          <Link href="/events/past">
            See all past events <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { EventGridSkeleton } from "@/components/events/EventSkeletons";
import Features from "@/components/home/Features";
import Gallery from "@/components/home/Gallery";
import Hero from "@/components/home/Hero";
import ImpactStats from "@/components/home/ImpactStats";
import Newsletter from "@/components/home/Newsletter";
import RecentImpact from "@/components/home/RecentImpact";
import UpcomingEvents from "@/components/home/UpcomingEvents";
import WhyUthon from "@/components/home/WhyUthon";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  return (
    <>
      <Hero />
      <WhyUthon />
      <Features />

      <section className="bg-muted/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Coming up" title="Happening soon" description="The six nearest events on Uthon. Join one this week.">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/events">
                See all upcoming events <ArrowRight />
              </Link>
            </Button>
          </SectionHeading>
          <div className="mt-12">
            <Suspense fallback={<EventGridSkeleton />}>
              <UpcomingEvents />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <SectionHeading eyebrow="Impact so far" title="Small acts, counted honestly" align="center" />
        <div className="mt-10">
          <Suspense fallback={<Skeleton className="h-32 w-full rounded-2xl" />}>
            <ImpactStats />
          </Suspense>
        </div>
        <Suspense fallback={<EventGridSkeleton count={3} />}>
          <RecentImpact />
        </Suspense>
      </section>

      <Gallery />
      <Newsletter />
    </>
  );
}

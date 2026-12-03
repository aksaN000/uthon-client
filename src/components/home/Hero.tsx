import { ArrowRight, Map } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { PHOTOS } from "@/lib/photos";
import type { Coverage } from "@/lib/types";

async function CoverageCallout() {
  const coverage = await apiFetch<Coverage>("/coverage?type=Winter%20Clothes").catch(() => null);
  if (!coverage || coverage.summary.totalEvents === 0) return null;
  const { top3Share, districtsUncovered } = coverage.summary;

  return (
    <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur sm:left-auto sm:right-6 sm:w-80">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Live on Uthon</p>
      <p className="mt-1 text-sm leading-relaxed">
        <span className="font-heading text-2xl font-semibold">{top3Share}%</span> of upcoming winter clothes drives are
        in just 3 districts. <span className="font-semibold">{districtsUncovered} districts</span> have none yet.
      </p>
      <Link href="/coverage" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
        See the coverage map <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

export default function Hero() {
  const photo = PHOTOS.volunteersWalking;
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-40 top-10 size-96 rounded-full bg-accent blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm text-muted-foreground">
            <span className="size-2 rounded-full bg-leaf" /> Community service across Bangladesh
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
            Help reaches further when <span className="italic text-primary">neighbours</span> coordinate.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Every winter, drives land in the same neighbourhoods while others get nothing. Uthon shows where help is
            going and where it isn&apos;t, makes sure volunteers actually show up, and gives them verified proof of the
            hours they give.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
              <Link href="/events">
                Find an event <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7 text-base">
              <Link href="/coverage">
                <Map /> Coverage map
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-black/5">
            <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <Suspense fallback={<Skeleton className="absolute -bottom-6 right-6 h-32 w-80 rounded-2xl" />}>
            <CoverageCallout />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

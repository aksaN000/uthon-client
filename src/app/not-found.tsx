import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <LogoMark className="size-14" />
      <p className="mt-8 font-heading text-8xl font-semibold text-primary">404</p>
      <h1 className="mt-4 text-3xl font-semibold">This courtyard is empty</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        The page you were looking for doesn&apos;t exist, or the event has been removed by its organiser.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="rounded-full">
          <Link href="/">
            <ArrowLeft /> Back home
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="rounded-full">
          <Link href="/events">
            <Compass /> Browse events
          </Link>
        </Button>
      </div>
    </div>
  );
}

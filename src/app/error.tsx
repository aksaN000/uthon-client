"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        We couldn&apos;t load this page. It might be a network hiccup. Please try again.
      </p>
      <Button size="lg" className="mt-8 rounded-full" onClick={reset}>
        <RefreshCw /> Try again
      </Button>
    </div>
  );
}

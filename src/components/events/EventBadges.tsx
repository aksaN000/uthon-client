"use client";

import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TYPE_META } from "@/lib/event-types";
import { countdown } from "@/lib/format";
import type { EventType } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";

export function TypeBadge({ type, label, className }: { type: EventType; label?: string; className?: string }) {
  const { icon: Icon, color } = TYPE_META[type];
  return (
    <Badge
      className={cn("gap-1 border-0 font-medium text-white", className)}
      style={{ backgroundColor: color }}
    >
      <Icon className="size-3" /> {label ?? type}
    </Badge>
  );
}

export function SampleBadge({ className }: { className?: string }) {
  return (
    <Badge variant="secondary" className={cn("border-0 bg-background/90 text-foreground backdrop-blur", className)}>
      Sample event
    </Badge>
  );
}

export function CountdownBadge({ date, hours, className }: { date: string; hours: number; className?: string }) {
  const now = useNow();
  if (now === null) return null;
  const label = countdown(date, now, hours);
  const soon = label === "Today" || label === "Tomorrow" || label === "Happening now" || label.endsWith("min");

  return (
    <Badge
      variant="secondary"
      className={cn(
        "gap-1 border-0 bg-background/90 text-foreground backdrop-blur",
        soon && "bg-marigold text-[#2b211b]",
        className,
      )}
    >
      <Clock className="size-3" /> {label}
    </Badge>
  );
}

export function SpotsBar({ going, capacity, waitlisted }: { going: number; capacity: number | null; waitlisted: number }) {
  if (capacity === null) {
    return <p className="text-xs text-muted-foreground">{going} going · open to everyone</p>;
  }
  const left = Math.max(capacity - going, 0);
  const percent = Math.min(100, Math.round((going / capacity) * 100));
  return (
    <div className="space-y-1.5">
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", left === 0 ? "bg-primary" : "bg-leaf")}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {left === 0 ? (
          <span className="font-medium text-primary">Full{waitlisted ? ` · ${waitlisted} on waitlist` : " · join the waitlist"}</span>
        ) : (
          <>
            <span className="font-medium text-foreground">{left} spots left</span> of {capacity}
          </>
        )}
      </p>
    </div>
  );
}

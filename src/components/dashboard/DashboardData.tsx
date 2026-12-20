"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type { JoinedItem, UthonEvent } from "@/lib/types";
import { authedFetch } from "@/lib/use-api";
import { useNow } from "@/lib/use-now";

const HOUR = 3600e3;

type DashboardData = {
  joined: JoinedItem[] | null;
  mine: UthonEvent[] | null;
  refresh: () => void;
  removeEvent: (id: string) => void;
};

const DashboardContext = createContext<DashboardData | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [joined, setJoined] = useState<JoinedItem[] | null>(null);
  const [mine, setMine] = useState<UthonEvent[] | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([authedFetch<JoinedItem[]>("/joined"), authedFetch<UthonEvent[]>("/events/mine")])
      .then(([joinedData, mineData]) => {
        if (!active) return;
        setJoined(joinedData);
        setMine(mineData);
      })
      .catch((error: Error) => {
        if (!active) return;
        toast.error(error.message);
        setJoined([]);
        setMine([]);
      });
    return () => {
      active = false;
    };
  }, [version]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const removeEvent = useCallback((id: string) => setMine((list) => list?.filter((e) => e._id !== id) ?? null), []);

  return <DashboardContext value={{ joined, mine, refresh, removeEvent }}>{children}</DashboardContext>;
}

export function useDashboard() {
  const data = useContext(DashboardContext);
  if (!data) throw new Error("useDashboard must be used inside DashboardProvider");
  return data;
}

export function needsConfirm(item: JoinedItem, now: number) {
  const start = new Date(item.event.eventDate).getTime();
  return start > now && item.status === "going" && !item.confirmedAt && start - now <= 48 * HOUR;
}

export function isRunningNow(event: UthonEvent, now: number) {
  const start = new Date(event.eventDate).getTime();
  return start - now <= 2 * HOUR && now < start + event.durationHours * HOUR;
}

export function reportDue(event: UthonEvent, now: number) {
  const end = new Date(event.eventDate).getTime() + event.durationHours * HOUR;
  return end < now && !event.report;
}

export function useAttention() {
  const { joined, mine } = useDashboard();
  const now = useNow();
  if (!joined || !mine || now === null) return null;
  return {
    toConfirm: joined.filter((item) => needsConfirm(item, now)),
    checkInNow: mine.filter((event) => isRunningNow(event, now)),
    reports: mine.filter((event) => reportDue(event, now)),
  };
}

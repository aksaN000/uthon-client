"use client";

import { ArrowLeft, RefreshCw, Users } from "lucide-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/use-api";

const REFRESH_SECONDS = 30;

type TokenResponse = { token: string; expiresIn: number; attended: number; going: number };

export default function CheckInScreen({ id, title }: { id: string; title: string }) {
  const [data, setData] = useState<TokenResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(REFRESH_SECONDS);
  const [origin, setOrigin] = useState("");

  const load = useCallback(async () => {
    try {
      const next = await authedFetch<TokenResponse>(`/events/${id}/check-in-token`);
      setData(next);
      setError(null);
      setSecondsLeft(REFRESH_SECONDS);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [id]);

  useEffect(() => {
    const first = setTimeout(() => {
      setOrigin(window.location.origin);
      load();
    }, 0);
    const refresh = setInterval(load, REFRESH_SECONDS * 1000);
    const tick = setInterval(() => setSecondsLeft((s) => (s > 1 ? s - 1 : REFRESH_SECONDS)), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(refresh);
      clearInterval(tick);
    };
  }, [load]);

  const url = data ? `${origin}/check-in/${id}?t=${encodeURIComponent(data.token)}` : "";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6">
      <Link href={`/dashboard/manage/${id}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to attendees
      </Link>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-2 text-lg text-muted-foreground">Ask volunteers to scan this code with their phone camera to check in.</p>

      {error ? (
        <div className="mt-10 rounded-3xl border border-dashed p-10">
          <p className="text-lg font-medium">{error}</p>
          <Button variant="outline" className="mt-4" onClick={load}>
            <RefreshCw /> Try again
          </Button>
        </div>
      ) : (
        <div className="mt-10 inline-flex flex-col items-center rounded-[2rem] border bg-white p-8 shadow-xl">
          {data && origin ? (
            <QRCodeSVG value={url} size={320} level="M" marginSize={1} fgColor="#1f2a23" />
          ) : (
            <Skeleton className="size-80 rounded-xl" />
          )}
          <div className="mt-6 w-full">
            <div className="h-1.5 overflow-hidden rounded-full bg-[#f2ebe1]">
              <div
                className="h-full rounded-full bg-[#c2502a] transition-[width] duration-1000 ease-linear"
                style={{ width: `${(secondsLeft / REFRESH_SECONDS) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-[#75685d]">New code in {secondsLeft}s. Old codes stop working after a minute.</p>
          </div>
        </div>
      )}

      {data && (
        <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2 text-lg text-secondary-foreground">
          <Users className="size-5" />
          <span className="font-semibold">{data.attended}</span> of {data.going} checked in
        </p>
      )}
    </div>
  );
}

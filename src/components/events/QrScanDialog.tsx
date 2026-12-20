"use client";

import { CameraOff, QrCode } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Decode = typeof import("jsqr").default;

function checkInPath(text: string, eventId: string) {
  try {
    const url = new URL(text.trim(), window.location.origin);
    if (!url.pathname.startsWith("/check-in/")) return { error: "That is not an Uthon check-in code." };
    if (url.pathname !== `/check-in/${eventId}`) return { error: "That code is for a different event." };
    if (!url.searchParams.get("t")) return { error: "That check-in link is incomplete." };
    return { path: `${url.pathname}${url.search}` };
  } catch {
    return { error: "That is not an Uthon check-in code." };
  }
}

function cameraError(error: unknown) {
  const name = (error as { name?: string }).name;
  if (name === "NotAllowedError") return "Camera access was blocked. Allow the camera in your browser settings, or scan the code with your phone's camera app.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No camera was found on this device. Scan the code with your phone's camera app instead.";
  if (name === "NotSupportedError") return "This browser cannot open the camera here. Scan the code with your phone's camera app instead.";
  return "The camera could not be opened. Scan the code with your phone's camera app instead.";
}

function Scanner({ eventId, onFound }: { eventId: string; onFound: (path: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"starting" | "scanning" | "unavailable">("starting");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let frame = 0;
    let stopped = false;
    let decode: Decode | null = null;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });

    const scan = () => {
      const video = videoRef.current;
      if (stopped || !video || !context) return;
      if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = decode?.(image.data, image.width, image.height, { inversionAttempts: "dontInvert" });
        if (code?.data) {
          const result = checkInPath(code.data, eventId);
          if (result.path) {
            stopped = true;
            onFound(result.path);
            return;
          }
          setMessage(result.error ?? "");
        }
      }
      frame = requestAnimationFrame(scan);
    };

    const request = navigator.mediaDevices?.getUserMedia
      ? navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      : Promise.reject(Object.assign(new Error("Camera API unavailable"), { name: "NotSupportedError" }));

    request
      .then(async (media) => {
        if (stopped) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = media;
        decode = (await import("jsqr")).default;
        await video.play().catch(() => {});
        setStatus("scanning");
        frame = requestAnimationFrame(scan);
      })
      .catch((error) => {
        setStatus("unavailable");
        setMessage(cameraError(error));
      });

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [eventId, onFound]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-black">
        <video ref={videoRef} muted playsInline className="size-full object-cover" />
        {status === "scanning" && (
          <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-4 border-white/80" />
        )}
        {status !== "scanning" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-sm text-white/80">
            {status === "starting" ? <QrCode className="size-10 animate-pulse" /> : <CameraOff className="size-10" />}
            {status === "starting" ? "Opening the camera..." : "Camera not available"}
          </div>
        )}
      </div>
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
}

export default function QrScanDialog({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const go = useCallback(
    (path: string) => {
      setOpen(false);
      router.push(path);
    },
    [router],
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 w-full">
          <QrCode /> Scan QR code to check in
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Scan the check-in code</DialogTitle>
          <DialogDescription>Point your camera at the QR code on the organiser&apos;s screen.</DialogDescription>
        </DialogHeader>
        {open && <Scanner eventId={eventId} onFound={go} />}
      </DialogContent>
    </Dialog>
  );
}

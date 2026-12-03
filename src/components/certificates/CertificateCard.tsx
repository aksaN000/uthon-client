import { QRCodeSVG } from "qrcode.react";
import { LogoMark } from "@/components/layout/Logo";
import { formatDate, hoursLabel } from "@/lib/format";
import type { Certificate } from "@/lib/types";

export default function CertificateCard({ certificate, verifyUrl }: { certificate: Certificate; verifyUrl: string }) {
  const { event } = certificate;
  const organiser = certificate.role === "organiser";
  const date = formatDate(event.eventDate, { weekday: undefined });
  return (
    <div className="certificate relative mx-auto aspect-[1.414/1] w-full max-w-4xl overflow-hidden rounded-3xl border-[10px] border-double border-[#c2502a]/70 bg-[#fffaf3] p-[5%] text-[#2b211b] shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
      <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[#e0a43a]/15" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-[#3f7d4f]/10" />

      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogoMark className="size-10" />
            <span className="font-heading text-2xl font-semibold">Uthon</span>
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#75685d]">Verified community service</p>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-[#c2502a] sm:text-sm">Certificate of service</p>
          <p className="mt-3 text-sm text-[#75685d] sm:text-base">This certifies that</p>
          <p className="mt-2 font-heading text-3xl font-semibold italic sm:text-5xl">{certificate.volunteer}</p>
          {organiser ? (
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed sm:text-lg">
              organised <span className="font-semibold">{event.title}</span> in {event.area}, {event.district}, on {date},
              giving <span className="font-semibold">{hoursLabel(event.hours)}</span> of service alongside{" "}
              {certificate.volunteersCheckedIn} {certificate.volunteersCheckedIn === 1 ? "volunteer" : "volunteers"}.
            </p>
          ) : (
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed sm:text-lg">
              gave <span className="font-semibold">{hoursLabel(event.hours)}</span> of service at{" "}
              <span className="font-semibold">{event.title}</span> in {event.area}, {event.district}, on {date}, organised by{" "}
              {event.organizer}.
            </p>
          )}
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="text-xs text-[#75685d] sm:text-sm">
            <p>{organiser ? "Event confirmed by volunteer QR check-ins" : "Attendance confirmed by QR check-in"}</p>
            <p className="mt-1 font-mono text-[#2b211b]">{certificate.code}</p>
          </div>
          <div className="flex items-center gap-3 text-right">
            <p className="hidden max-w-36 text-xs text-[#75685d] sm:block">Scan to verify this certificate</p>
            <QRCodeSVG value={verifyUrl} size={88} fgColor="#2b211b" bgColor="transparent" />
          </div>
        </div>
      </div>
    </div>
  );
}

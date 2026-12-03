import { BadgeCheck, HandHeart, Package, Users } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { EventReport } from "@/lib/types";

export default function ImpactReport({ report }: { report: EventReport }) {
  return (
    <section className="mt-10 rounded-3xl border-2 border-leaf/40 bg-leaf/5 p-6 sm:p-8">
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-leaf">
        <BadgeCheck className="size-5" /> Impact report
      </p>
      <h2 className="mt-2 text-2xl font-semibold">What this event achieved</h2>
      <p className="mt-1 text-sm text-muted-foreground">Published by the organiser on {formatDate(report.submittedAt)}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat icon={Users} value={report.volunteersPresent} label="Volunteers checked in" />
        <Stat icon={HandHeart} value={report.peopleReached} label="People reached" />
        <Stat
          icon={Package}
          value={report.itemsDistributed.reduce((sum, item) => sum + item.quantity, 0)}
          label="Items distributed"
        />
      </div>

      {report.itemsDistributed.length > 0 && (
        <ul className="mt-6 divide-y rounded-2xl border bg-card">
          {report.itemsDistributed.map((item) => (
            <li key={item.item} className="flex justify-between px-4 py-3 text-sm">
              <span>{item.item}</span>
              <span className="font-semibold">{item.quantity.toLocaleString("en-US")}</span>
            </li>
          ))}
        </ul>
      )}

      {report.notes && <p className="mt-6 leading-relaxed">{report.notes}</p>}

      {report.photos.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {report.photos.map((photo) => (
            <a key={photo} href={photo} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden rounded-xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="Photo from the event" className="size-full object-cover" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Users; value: number; label: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <Icon className="size-5 text-leaf" />
      <p className="mt-2 font-heading text-3xl font-semibold">{value.toLocaleString("en-US")}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

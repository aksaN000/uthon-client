import { Award, CalendarCheck, Map, QrCode, ShieldCheck, Users } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";

const FEATURES = [
  {
    icon: Map,
    title: "Coverage map",
    body: "See which districts already have drives planned and which have none, before you choose where to go.",
  },
  {
    icon: ShieldCheck,
    title: "Duplicate warning",
    body: "Planning a drive near three others this week? Uthon tells you, and suggests nearby areas nobody is serving.",
  },
  {
    icon: Users,
    title: "Waitlist that fills itself",
    body: "When an event is full you join the waitlist. If someone drops out, the next person gets the spot automatically.",
  },
  {
    icon: CalendarCheck,
    title: "Reminders that work",
    body: "Plan how you'll get there, add it to your phone's calendar, and confirm you're still coming two days before.",
  },
  {
    icon: QrCode,
    title: "QR check-in",
    body: "Organisers show a code that changes every 30 seconds. Volunteers scan it on arrival, so attendance is real.",
  },
  {
    icon: Award,
    title: "Verified certificates",
    body: "Every attended event earns verified hours and a certificate anyone can check online. Private unless you share it.",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow="What Uthon does"
        title="More than a list of events"
        description="Every feature answers a real problem that volunteer groups in Bangladesh run into."
        align="center"
      />
      <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, body }, i) => (
          <div key={title} className="border-t pt-6">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Icon className="size-5" />
              </span>
              <span className="font-heading text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="mt-5 text-xl font-semibold">{title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

import { CheckCircle2 } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";

const POINTS = [
  "See where drives are already planned, and where nobody is going",
  "Join in one tap and get a calendar reminder on your phone",
  "Check in with a QR code and earn verified service hours",
];

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
      <aside className="relative hidden overflow-hidden rounded-3xl bg-[#1f2a23] p-10 text-[#efe7dc] lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 size-72 rounded-full bg-leaf/30 blur-3xl" />
        <div className="relative">
          <LogoMark className="size-12" />
          <h2 className="mt-8 text-4xl font-semibold leading-tight">
            Help reaches further
            <br />
            when we coordinate.
          </h2>
        </div>
        <ul className="relative space-y-4">
          {POINTS.map((point) => (
            <li key={point} className="flex gap-3 text-[#efe7dc]/85">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-marigold" />
              {point}
            </li>
          ))}
        </ul>
      </aside>

      <section className="mx-auto w-full max-w-md self-center">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-muted-foreground">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  );
}

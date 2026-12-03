import { Quote } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";

const FACTS = [
  {
    quote:
      "It is not uncommon to see several teams distributing in the same area while neighbouring areas are left out.",
    source: "Project Kombol, The Daily Star (2013)",
    href: "https://online-d11.thedailystar.net/project-kombol-3940",
  },
  {
    quote: "People living close to the roads have received relief multiple times, but those in remote areas have got nothing.",
    source: "Resident during the 2024 floods, The Daily Star",
  },
  {
    quote: "Free events lose roughly a third of the people who sign up. Small ones lose even more.",
    source: "PheedLoop event data, 1,070+ events (vendor figures)",
  },
];

export default function WhyUthon() {
  return (
    <section className="bg-[#1f2a23] py-20 text-[#efe7dc] dark:bg-[#0c110e]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Why Uthon exists"
          title="Good intentions, poorly coordinated"
          description="Youth groups organise on Facebook, WhatsApp and Google Forms. None of them can see what other groups are planning, cap sign-ups, or record who actually showed up."
          className="[&_p]:text-[#efe7dc]/70 [&_p:first-child]:text-marigold"
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FACTS.map((fact) => (
            <figure key={fact.source} className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-6">
              <Quote className="size-6 text-marigold" />
              <blockquote className="mt-4 flex-1 font-heading text-xl leading-snug">{fact.quote}</blockquote>
              <figcaption className="mt-6 text-sm text-[#efe7dc]/60">
                {fact.href ? (
                  <a href={fact.href} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                    {fact.source}
                  </a>
                ) : (
                  fact.source
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

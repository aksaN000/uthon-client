import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Terms and privacy",
  description: "The rules for joining and organising events on Uthon and how your information is used.",
};

const SECTIONS = [
  {
    id: "volunteers",
    title: "Joining events",
    items: [
      "Anyone with an account can join an upcoming event. When an event is full you can join the waitlist, and you get a place automatically if someone drops out.",
      "Please leave an event you can no longer attend, so the seat goes to someone else.",
      "Attendance is recorded by checking in at the event. Only attended events count towards your impact and certificates.",
    ],
  },
  {
    id: "organisers",
    title: "Organising events",
    items: [
      "Organisers describe the event honestly: what it is, where to meet, when it starts and what to bring.",
      "Organisers run check-in at the event and can see who joined, so they can plan for the right number of people.",
      "Events must be lawful and safe for the people who join them.",
    ],
  },
  {
    id: "certificates",
    title: "Certificates",
    items: [
      "Volunteers who attended an event can get a certificate with its own code.",
      "Anyone with the code can check on the Verify page that the certificate is genuine. The check shows your name, the event and the date.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy",
    items: [
      "We keep your name, email address and profile photo to run your account. If you sign in with Google, we receive only your name, email address and photo from Google.",
      "When you join an event, its organiser sees your name, email address and photo in the attendee list.",
      "We do not sell your information or use it for advertising. It is used only to run events, check-in and certificates on Uthon.",
    ],
  },
  {
    id: "project",
    title: "About this project",
    items: [
      "Uthon is a student portfolio project. Sample events and organisers are clearly labelled and are refreshed every day.",
      "To ask about your data or have your account removed, contact the team through the GitHub link at the bottom of every page.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Terms and privacy" title="The short rules, and how your information is used" description="What you agree to when you join or organise an event on Uthon." />
      {SECTIONS.map((section) => (
        <section key={section.id} id={section.id} className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-bold">{section.title}</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-muted-foreground">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

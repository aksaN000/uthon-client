import { MapPin, MessageSquare } from "lucide-react";
import Link from "next/link";
import { FacebookLogo, GitHubLogo, LinkedInLogo, XLogo } from "./SocialIcons";
import { LogoMark } from "./Logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/events", label: "Upcoming events" },
      { href: "/events/past", label: "Past events and impact" },
      { href: "/coverage", label: "Coverage map" },
      { href: "/events/create", label: "Organise an event" },
    ],
  },
  {
    title: "Volunteers",
    links: [
      { href: "/dashboard/joined", label: "My joined events" },
      { href: "/profile", label: "My impact" },
      { href: "/verify", label: "Verify a certificate" },
      { href: "/terms", label: "Terms and privacy" },
    ],
  },
];

const SOCIALS = [
  { href: "https://www.facebook.com", label: "Facebook", Icon: FacebookLogo },
  { href: "https://x.com", label: "X", Icon: XLogo },
  { href: "https://www.linkedin.com", label: "LinkedIn", Icon: LinkedInLogo },
  { href: "https://github.com/aksaN000", label: "GitHub", Icon: GitHubLogo },
];

export default function Footer() {
  return (
    <footer className="mt-auto print:hidden bg-[#1f2a23] text-[#efe7dc] dark:bg-[#0c110e]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-heading text-2xl font-semibold">Uthon</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#efe7dc]/70">
            A shared courtyard for community service in Bangladesh. See where help is going, show up for your
            neighbours, and keep proof of the good you do.
          </p>
          <div className="mt-6 flex gap-3">
            {SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-primary hover:text-primary-foreground"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-marigold">{column.title}</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[#efe7dc]/75 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-marigold">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-[#efe7dc]/75">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" /> Dhaka, Bangladesh
            </li>
            <li>
              <a
                href="https://github.com/aksaN000/uthon-client/issues"
                target="_blank"
                rel="noreferrer"
                className="flex gap-2 transition hover:text-white"
              >
                <MessageSquare className="mt-0.5 size-4 shrink-0" /> Suggest a feature or report a bug
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-[#efe7dc]/55 sm:px-6 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} Uthon. Built for neighbours who show up.</p>
          <p>
            Map data © OpenStreetMap contributors. District boundaries: BBS and OCHA via geoBoundaries (CC BY 3.0 IGO).
          </p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { Award, CalendarCheck, CalendarPlus, LayoutDashboard, LayoutList, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { DashboardProvider, useAttention, useDashboard } from "./DashboardData";

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: number };

function useNavGroups() {
  const attention = useAttention();
  return [
    { title: "", items: [{ href: "/dashboard", label: "Overview", icon: LayoutDashboard }] },
    {
      title: "Volunteering",
      items: [
        { href: "/dashboard/joined", label: "Joined events", icon: CalendarCheck, badge: attention?.toConfirm.length },
        { href: "/profile", label: "My impact", icon: Award },
      ],
    },
    {
      title: "Organising",
      items: [
        {
          href: "/dashboard/manage",
          label: "Manage events",
          icon: LayoutList,
          badge: attention ? attention.reports.length + attention.checkInNow.length : undefined,
        },
        { href: "/events/create", label: "New event", icon: CalendarPlus },
      ],
    },
  ] satisfies { title: string; items: NavItem[] }[];
}

function activeHref(pathname: string, hrefs: string[]) {
  return hrefs
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
        active ? "bg-card text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
      )}
    >
      <item.icon className={cn("size-4", active && "text-primary")} />
      <span className="flex-1">{item.label}</span>
      {!!item.badge && (
        <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

function JumpTo({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { joined, mine } = useDashboard();
  const groups = useNavGroups();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const pages = groups.flatMap((group) => group.items).map((item) => ({ href: item.href, label: item.label, hint: "Page" }));
  const organised = (mine ?? []).map((e) => ({ href: `/dashboard/manage/${e._id}`, label: e.title, hint: "You organise" }));
  const attending = (joined ?? []).map((j) => ({ href: `/events/${j.event._id}`, label: j.event.title, hint: "You joined" }));
  const results = [...pages, ...organised, ...attending]
    .filter((entry) => entry.label.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 8);

  const go = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-3 p-4 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Jump to</DialogTitle>
          <DialogDescription>Pages and your events. Press Enter to open the first match.</DialogDescription>
        </DialogHeader>
        <Input
          autoFocus
          value={query}
          placeholder="Type a page or an event name"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) go(results[0].href);
          }}
        />
        <ul className="max-h-80 overflow-y-auto">
          {results.length === 0 && <li className="p-3 text-sm text-muted-foreground">Nothing matches that.</li>}
          {results.map((entry) => (
            <li key={entry.href + entry.hint}>
              <button
                type="button"
                onClick={() => go(entry.href)}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
              >
                <span className="truncate">{entry.label}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{entry.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const groups = useNavGroups();
  const { data: session } = useSession();
  const [jumpOpen, setJumpOpen] = useState(false);
  const current = activeHref(pathname, groups.flatMap((g) => g.items.map((i) => i.href)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setJumpOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (pathname.endsWith("/check-in")) return children;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:py-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="hidden px-3 lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Dashboard</p>
          <p className="mt-1 truncate font-heading text-lg font-semibold">{session?.user.name ?? "Your space"}</p>
        </div>

        <button
          type="button"
          onClick={() => setJumpOpen(true)}
          className="mt-4 hidden w-full items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground lg:flex"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">Jump to</span>
          <kbd className="rounded border bg-muted px-1.5 font-mono text-[0.7rem]">Ctrl K</kbd>
        </button>

        <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 lg:mx-0 lg:mt-4 lg:block lg:space-y-5 lg:overflow-visible lg:px-0 lg:pb-0">
          {groups.map((group) => (
            <div key={group.title || "top"} className="flex shrink-0 gap-1 lg:block lg:space-y-1">
              {group.title && (
                <p className="hidden px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:block">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} active={item.href === current} />
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="mt-6 min-w-0 lg:mt-0">{children}</div>
      <JumpTo open={jumpOpen} onOpenChange={setJumpOpen} />
    </div>
  );
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProvider>
      <Shell>{children}</Shell>
    </DashboardProvider>
  );
}

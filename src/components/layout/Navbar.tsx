"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import UserMenu, { LogoutButton } from "./UserMenu";

const NAV_LINKS = [
  { href: "/events", label: "Upcoming Events" },
  { href: "/events/past", label: "Past Events" },
  { href: "/coverage", label: "Coverage Map" },
  { href: "/verify", label: "Verify Certificate" },
];

function NavLinks({ vertical = false }: { vertical?: boolean }) {
  const pathname = usePathname();
  const current = NAV_LINKS.map((link) => link.href)
    .filter((href) => pathname === href || (pathname.startsWith(`${href}/`) && pathname !== "/events/create"))
    .sort((a, b) => b.length - a.length)[0];
  return NAV_LINKS.map(({ href, label }) => {
    const active = href === current;
    return (
      <Link
        key={href}
        href={href}
        className={cn(
          "rounded-full px-4 py-2 text-sm font-medium transition-colors",
          vertical && "text-base",
          active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {label}
      </Link>
    );
  });
}

export default function Navbar() {
  const { data: session, isPending } = useSession();

  return (
    <header className="sticky top-0 z-40 print:hidden border-b bg-background/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          <NavLinks />
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isPending ? (
            <Skeleton className="size-10 rounded-full" />
          ) : session ? (
            <>
              <UserMenu user={session.user} />
              <LogoutButton />
            </>
          ) : (
            <Button asChild className="rounded-full px-5">
              <Link href="/login">Login</Link>
            </Button>
          )}

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <SheetHeader>
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                <NavLinks vertical />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}

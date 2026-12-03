import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-9", className)}>
      <rect width="40" height="40" rx="11" className="fill-primary" />
      <path
        d="M8 19.5 20 10l12 9.5"
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.5 30.5v-8.2M28.5 30.5v-8.2" className="stroke-primary-foreground" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16.2" cy="25.2" r="2.2" className="fill-marigold" />
      <circle cx="23.8" cy="25.2" r="2.2" className="fill-marigold" />
      <path d="M13.5 31c1-2.4 2.3-3.4 4.4-3.4s3.4 1 4.4 3.4" fill="none" className="stroke-marigold" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Uthon home">
      <LogoMark />
      <span className="font-heading text-2xl font-semibold tracking-tight">Uthon</span>
    </Link>
  );
}

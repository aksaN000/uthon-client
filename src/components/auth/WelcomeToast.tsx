"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";

export default function WelcomeToast() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const shown = useRef(false);

  useEffect(() => {
    if (params.get("welcome") !== "google" || isPending || shown.current) return;
    shown.current = true;
    if (session) toast.success(`Welcome, ${session.user.name.split(" ")[0]}! You're logged in with Google.`);
    const next = new URLSearchParams(params.toString());
    next.delete("welcome");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [params, pathname, router, session, isPending]);

  return null;
}

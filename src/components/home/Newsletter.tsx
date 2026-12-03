"use client";

import { Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogoMark } from "@/components/layout/Logo";

export default function Newsletter() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Thanks! We'll send you a short note when new events open near you.");
    setEmail("");
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-primary-foreground sm:px-14">
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-black/10" />
        <div className="relative grid items-center gap-8 lg:grid-cols-2">
          <div>
            <LogoMark className="size-11 [&_rect]:fill-white/15" />
            <h2 className="mt-5 text-3xl font-semibold sm:text-4xl">One email a month. Only events near you.</h2>
            <p className="mt-3 max-w-md text-primary-foreground/80">
              Get a short note when drives open in your district, plus a look at where help is needed most.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="h-12 rounded-full border-0 bg-white pl-10 text-[#2b211b] placeholder:text-[#75685d]"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 rounded-full bg-[#1f2a23] px-7 text-white hover:bg-[#1f2a23]/90">
              Subscribe
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}

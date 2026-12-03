"use client";

import { Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { LogoMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { DISTRICTS } from "@/lib/districts";

const ANY = "any";
const DISTRICT_NAMES = DISTRICTS.map((d) => d.name).sort((a, b) => a.localeCompare(b));

type SubscribeResult = { alreadySubscribed: boolean; message: string };

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState(ANY);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSending(true);
    try {
      const result = await apiFetch<SubscribeResult>("/newsletter", {
        method: "POST",
        body: JSON.stringify({ email, district: district === ANY ? null : district }),
      });
      if (result.alreadySubscribed) toast.info(result.message);
      else toast.success(result.message);
      setEmail("");
      setDistrict(ANY);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-primary-foreground sm:px-14">
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-black/10" />
        <div className="relative grid items-center gap-8 lg:grid-cols-2">
          <div>
            <LogoMark className="size-11 [&_rect]:fill-white/15" />
            <h2 className="mt-5 text-3xl font-semibold sm:text-4xl">Hear about events near you</h2>
            <p className="mt-3 max-w-md text-primary-foreground/80">
              Join the mailing list and tell us your district, so updates can be about the drives that matter to you.
            </p>
          </div>
          <form onSubmit={handleSubmit} noValidate className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="relative sm:col-span-2">
              <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="h-12 rounded-full border-0 bg-white pl-10 text-[#2b211b] placeholder:text-[#75685d] dark:bg-white"
              />
            </div>
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger
                aria-label="Your district"
                className="w-full rounded-full border-0 bg-white px-4 text-[#2b211b] data-[size=default]:h-12 dark:bg-white dark:hover:bg-white"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value={ANY}>Any district</SelectItem>
                {DISTRICT_NAMES.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="submit"
              size="lg"
              disabled={sending}
              className="h-12 rounded-full bg-[#1f2a23] px-7 text-white hover:bg-[#1f2a23]/90"
            >
              {sending ? "Joining..." : "Subscribe"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}

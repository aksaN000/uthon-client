"use client";

import { format, parse } from "date-fns";
import { CalendarDays, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const toDate = (value: string) => (value ? parse(value, "yyyy-MM-dd", new Date()) : undefined);

type Props = {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  min?: string;
  placeholder?: string;
  clearable?: boolean;
  invalid?: boolean;
  className?: string;
};

export default function DatePicker({ value, onChange, id, min, placeholder = "Pick a date", clearable, invalid, className }: Props) {
  const [open, setOpen] = useState(false);
  const selected = toDate(value);
  const earliest = toDate(min ?? "");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn("relative", className)}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-invalid={invalid}
            className={cn("w-full justify-start gap-2 px-3 font-normal", !selected && "text-muted-foreground", clearable && selected && "pr-9")}
          >
            <CalendarDays className="text-muted-foreground" />
            {selected ? format(selected, "EEE, d MMM yyyy") : placeholder}
          </Button>
        </PopoverTrigger>
        {clearable && selected && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear date"
            className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      <PopoverContent align="start" className="w-auto p-2">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? earliest}
          disabled={earliest ? { before: earliest } : undefined}
          onSelect={(day) => {
            onChange(day ? format(day, "yyyy-MM-dd") : "");
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

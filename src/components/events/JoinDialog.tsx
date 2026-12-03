"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { joinFormSchema } from "@/lib/schemas";
import { TRAVEL_MODES } from "@/lib/types";

type Values = z.infer<typeof joinFormSchema>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  full: boolean;
  onSubmit: (values: Values) => Promise<void>;
};

export default function JoinDialog({ open, onOpenChange, full, onSubmit }: Props) {
  const form = useForm<Values>({
    resolver: zodResolver(joinFormSchema),
    defaultValues: { travel: undefined, leaveAt: "" },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">{full ? "Join the waitlist" : "Make a quick plan"}</DialogTitle>
          <DialogDescription>
            People who plan how they&apos;ll get there are more likely to show up. We&apos;ll add your plan to your
            calendar reminder.
          </DialogDescription>
        </DialogHeader>
        <form id="join-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Controller
              control={form.control}
              name="travel"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="travel">How will you get there?</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="travel" aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder="Choose one" />
                    </SelectTrigger>
                    <SelectContent>
                      {TRAVEL_MODES.map((mode) => (
                        <SelectItem key={mode} value={mode}>
                          {mode}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <TextField control={form.control} name="leaveAt" label="What time will you leave?" type="time" />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="join-form" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Joining..." : full ? "Join waitlist" : "Join event"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

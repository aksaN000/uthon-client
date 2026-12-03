"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type ReportFormValues, reportFormSchema } from "@/lib/schemas";
import type { EventReport } from "@/lib/types";
import { sendJson } from "@/lib/use-api";

export default function ReportForm({ eventId, report, onSaved }: { eventId: string; report: EventReport | null; onSaved: () => void }) {
  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      itemsDistributed: report?.itemsDistributed.length ? report.itemsDistributed : [{ item: "", quantity: 0 }],
      peopleReached: report?.peopleReached ?? 0,
      notes: report?.notes ?? "",
      photos: report?.photos ?? [],
      photoConsent: report?.photoConsent ?? false,
    },
  });
  const items = useFieldArray({ control: form.control, name: "itemsDistributed" });

  const onSubmit = async (values: ReportFormValues) => {
    try {
      await sendJson(`/events/${eventId}/report`, "PUT", {
        ...values,
        itemsDistributed: values.itemsDistributed.filter((row) => row.item.trim()),
      });
      toast.success("Impact report published on the event page");
      onSaved();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel>Items distributed or work done</FieldLabel>
          <div className="space-y-2">
            {items.fields.map((row, index) => (
              <div key={row.id} className="flex gap-2">
                <Input {...form.register(`itemsDistributed.${index}.item`)} placeholder="e.g. Blankets" aria-label="Item" />
                <Input
                  {...form.register(`itemsDistributed.${index}.quantity`, { valueAsNumber: true })}
                  type="number"
                  min={0}
                  className="w-32"
                  aria-label="Quantity"
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => items.remove(index)} aria-label="Remove row">
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => items.append({ item: "", quantity: 0 })}>
            <Plus /> Add row
          </Button>
        </Field>

        <TextField control={form.control} name="peopleReached" label="People reached" type="number" min={0} />
        <TextField control={form.control} name="notes" label="What happened?" multiline placeholder="A few honest lines for volunteers and donors." />

        <Controller
          control={form.control}
          name="photos"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="photos">Photo links (optional)</FieldLabel>
              <Input
                id="photos"
                defaultValue={field.value.join(", ")}
                onBlur={(e) =>
                  field.onChange(
                    e.target.value
                      .split(",")
                      .map((url) => url.trim())
                      .filter(Boolean),
                  )
                }
                placeholder="https://..., https://..."
              />
              <FieldDescription>Separate links with commas. Up to 6 photos.</FieldDescription>
              <FieldError errors={Array.isArray(fieldState.error) ? fieldState.error : [fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="photoConsent"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} orientation="horizontal">
              <Checkbox id="consent" checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
              <FieldLabel htmlFor="consent" className="font-normal">
                People in these photos gave permission, or their faces are blurred. Nobody is shown as a prop.
              </FieldLabel>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-fit">
          {form.formState.isSubmitting ? "Publishing..." : report ? "Update report" : "Publish report"}
        </Button>
      </FieldGroup>
    </form>
  );
}

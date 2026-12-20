"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import DatePicker from "@/components/forms/DatePicker";
import TextField from "@/components/forms/TextField";
import { LocationPicker } from "@/components/map";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSet, FieldLegend } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DIVISIONS, districtsIn, findDistrict } from "@/lib/districts";
import { fromDhakaInputs, toDhakaInputs } from "@/lib/format";
import { type EventFormValues, eventFormSchema } from "@/lib/schemas";
import { EVENT_TYPES, type UthonEvent } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import DuplicateWarning from "./DuplicateWarning";
import EventImage from "./EventImage";

const DHAKA = findDistrict("Dhaka")!;

function defaults(event?: UthonEvent): EventFormValues {
  if (!event) {
    return {
      title: "",
      description: "",
      type: undefined as unknown as EventFormValues["type"],
      customType: "",
      thumbnail: "",
      division: "Dhaka",
      district: "Dhaka",
      area: "",
      meetingPoint: "",
      lat: DHAKA.lat,
      lng: DHAKA.lng,
      date: "",
      time: "10:00",
      durationHours: 3,
      capacity: 25,
      itemsToBring: [],
    };
  }
  const [lng, lat] = event.location.geo.coordinates;
  const { date, time } = toDhakaInputs(event.eventDate);
  return {
    title: event.title,
    description: event.description,
    type: event.type,
    customType: event.customType ?? "",
    thumbnail: event.thumbnail,
    division: event.location.division,
    district: event.location.district,
    area: event.location.area,
    meetingPoint: event.location.meetingPoint ?? "",
    lat,
    lng,
    date,
    time,
    durationHours: event.durationHours,
    capacity: event.capacity,
    itemsToBring: event.itemsToBring,
  };
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
  id,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  error?: { message?: string };
  id: string;
}) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} aria-invalid={Boolean(error)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError errors={[error]} />
    </Field>
  );
}

export default function EventForm({ event }: { event?: UthonEvent }) {
  const router = useRouter();
  const editing = Boolean(event);
  const [itemDraft, setItemDraft] = useState("");
  const [center, setCenter] = useState(() => {
    const values = defaults(event);
    return { lat: values.lat, lng: values.lng };
  });

  const form = useForm<EventFormValues>({ resolver: zodResolver(eventFormSchema), defaultValues: defaults(event) });
  const { control, setValue } = form;
  const [type, customType, thumbnail, division, lat, lng, date, time, capacity, items] = useWatch({
    control,
    name: ["type", "customType", "thumbnail", "division", "lat", "lng", "date", "time", "capacity", "itemsToBring"],
  });

  const eventDate = date && time ? fromDhakaInputs(date, time).toISOString() : undefined;
  const thumbnailValid = /^https?:\/\/\S+\.\S+/.test(thumbnail ?? "");
  const today = toDhakaInputs(new Date()).date;

  const chooseDistrict = (name: string) => {
    const district = findDistrict(name);
    setValue("district", name, { shouldValidate: true });
    if (district) {
      setValue("lat", district.lat);
      setValue("lng", district.lng);
      setCenter({ lat: district.lat, lng: district.lng });
    }
  };

  const addItem = () => {
    const value = itemDraft.trim();
    if (!value) return;
    if (items.length >= 10) {
      toast.error("You can add up to 10 items");
      return;
    }
    if (!items.includes(value)) setValue("itemsToBring", [...items, value], { shouldValidate: true });
    setItemDraft("");
  };

  const onSubmit = async (values: EventFormValues) => {
    const payload = {
      title: values.title,
      description: values.description,
      type: values.type,
      customType: values.type === "Other" ? values.customType.trim() : null,
      thumbnail: values.thumbnail,
      location: {
        division: values.division,
        district: values.district,
        area: values.area,
        meetingPoint: values.meetingPoint,
        lat: values.lat,
        lng: values.lng,
      },
      eventDate: fromDhakaInputs(values.date, values.time).toISOString(),
      durationHours: values.durationHours,
      capacity: values.capacity,
      itemsToBring: values.itemsToBring,
    };

    try {
      if (editing) {
        await sendJson(`/events/${event!._id}`, "PATCH", payload);
        toast.success("Event updated");
        router.push("/dashboard/manage");
      } else {
        await sendJson("/events", "POST", payload);
        toast.success("Event created! It's now live on Upcoming Events.");
        router.push("/events");
      }
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const onInvalid = () => toast.error("Please fix the highlighted fields");

  return (
    <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-10">
      <FieldSet>
        <FieldLegend className="font-heading text-2xl">The basics</FieldLegend>
        <FieldGroup>
          <TextField control={control} name="title" label="Event title" placeholder="e.g. Winter clothes drive for Mirpur 10 families" />
          <Controller
            control={control}
            name="type"
            render={({ field, fieldState }) => (
              <SelectField
                id="type"
                label="Event type"
                value={field.value}
                onChange={field.onChange}
                options={EVENT_TYPES}
                placeholder="Choose a type"
                error={fieldState.error}
              />
            )}
          />
          {type === "Other" && (
            <TextField
              control={control}
              name="customType"
              label="What kind of event is it?"
              placeholder="e.g. Animal Welfare, Elderly Care, Road Safety"
              description="This name is shown on your event instead of Other"
            />
          )}
          <TextField
            control={control}
            name="description"
            label="Description"
            multiline
            placeholder="Who is this for, what will volunteers do, and what difference will it make?"
            description="At least 30 characters"
          />
          <div className="grid gap-6 md:grid-cols-[1fr_220px]">
            <TextField
              control={control}
              name="thumbnail"
              label="Thumbnail image URL"
              type="url"
              placeholder="https://..."
              description="A wide photo works best"
            />
            <div className="overflow-hidden rounded-xl border">
              {type || thumbnailValid ? (
                <EventImage
                  src={thumbnailValid ? thumbnail : ""}
                  alt="Thumbnail preview"
                  type={type ?? "Cleanup"}
                  className="aspect-[16/10]"
                  sizes="220px"
                />
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center bg-muted text-xs text-muted-foreground">
                  Preview
                </div>
              )}
            </div>
          </div>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend className="font-heading text-2xl">Where</FieldLegend>
        <FieldGroup>
          <div className="grid gap-6 sm:grid-cols-2">
            <Controller
              control={control}
              name="division"
              render={({ field, fieldState }) => (
                <SelectField
                  id="division"
                  label="Division"
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    chooseDistrict(districtsIn(value)[0].name);
                  }}
                  options={DIVISIONS}
                  placeholder="Choose a division"
                  error={fieldState.error}
                />
              )}
            />
            <Controller
              control={control}
              name="district"
              render={({ field, fieldState }) => (
                <SelectField
                  id="district"
                  label="District"
                  value={field.value}
                  onChange={chooseDistrict}
                  options={districtsIn(division).map((d) => d.name)}
                  placeholder="Choose a district"
                  error={fieldState.error}
                />
              )}
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField control={control} name="area" label="Area or neighbourhood" placeholder="e.g. Mirpur 10" />
            <TextField
              control={control}
              name="meetingPoint"
              label="Exact meeting point"
              placeholder="e.g. Exit 2, Mirpur 10 metro station"
              description="Only shown to volunteers with a confirmed spot"
            />
          </div>
          <Field>
            <FieldLabel>Pin the location</FieldLabel>
            <FieldDescription>Click the map or drag the pin. It powers the coverage map and duplicate check.</FieldDescription>
            <LocationPicker
              value={{ lat, lng }}
              center={center}
              onChange={(point) => {
                setValue("lat", point.lat);
                setValue("lng", point.lng);
              }}
            />
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend className="font-heading text-2xl">When and who</FieldLegend>
        <FieldGroup>
          <div className="grid gap-6 sm:grid-cols-3">
            <Controller
              control={control}
              name="date"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="date">Date</FieldLabel>
                  <DatePicker id="date" value={field.value} onChange={field.onChange} min={today} invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <TextField control={control} name="time" label="Start time" type="time" />
            <TextField control={control} name="durationHours" label="Duration (hours)" type="number" min={0.5} step={0.5} />
          </div>

          <Controller
            control={control}
            name="capacity"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between gap-4">
                  <FieldLabel htmlFor="capacity">Volunteer limit</FieldLabel>
                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Switch
                      checked={capacity === null}
                      onCheckedChange={(open) => field.onChange(open ? null : 25)}
                      aria-label="No limit"
                    />
                    No limit
                  </label>
                </div>
                {capacity !== null && (
                  <Input
                    id="capacity"
                    type="number"
                    min={1}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value === "" ? null : e.target.valueAsNumber)}
                    aria-invalid={fieldState.invalid}
                  />
                )}
                <FieldDescription>
                  When it fills up, people join a waitlist and get spots automatically if someone drops out.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Field>
            <FieldLabel htmlFor="item">What should volunteers bring?</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="item"
                value={itemDraft}
                onChange={(e) => setItemDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem();
                  }
                }}
                placeholder="e.g. Gloves"
                maxLength={60}
              />
              <Button type="button" variant="outline" onClick={addItem}>
                <Plus /> Add
              </Button>
            </div>
            {items.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                    {item}
                    <button
                      type="button"
                      aria-label={`Remove ${item}`}
                      onClick={() => setValue("itemsToBring", items.filter((i) => i !== item))}
                    >
                      <X className="size-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Field>
        </FieldGroup>
      </FieldSet>

      <DuplicateWarning type={type} customType={customType} lat={lat} lng={lng} date={eventDate} excludeId={event?._id} />

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : editing ? "Save changes" : "Create event"}
        </Button>
      </div>
    </form>
  );
}

import { z } from "zod";
import { EVENT_TYPES, TRAVEL_MODES } from "./types";

export const passwordRule = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter");

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name is too long"),
  email: z.email("Enter a valid email address"),
  photoURL: z.url("Enter a valid image URL (starting with https://)"),
  password: passwordRule,
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name is too long"),
  image: z.union([z.url("Enter a valid image URL"), z.literal("")]),
});

export const eventFormSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(100, "Title is too long"),
  description: z
    .string()
    .trim()
    .min(30, "Description must be at least 30 characters")
    .max(2000, "Description is too long"),
  type: z.enum(EVENT_TYPES, { message: "Choose an event type" }),
  customType: z.string().trim().max(40, "Keep it under 40 characters"),
  thumbnail: z.url("Enter a valid image URL"),
  division: z.string().min(1, "Choose a division"),
  district: z.string().min(1, "Choose a district"),
  area: z.string().trim().min(2, "Enter the area or neighbourhood").max(80, "Area name is too long"),
  meetingPoint: z.string().trim().max(200, "Meeting point is too long"),
  lat: z.number(),
  lng: z.number(),
  date: z.string().min(1, "Choose a date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a start time"),
  durationHours: z.number({ message: "Enter the duration" }).min(0.5, "At least 30 minutes").max(12, "At most 12 hours"),
  capacity: z.number().int("Whole numbers only").min(1, "At least 1 volunteer").max(5000, "Too many").nullable(),
  itemsToBring: z.array(z.string().trim().min(1).max(60)).max(10, "Add at most 10 items"),
}).refine((data) => new Date(`${data.date}T${data.time}`).getTime() > Date.now(), {
  message: "The event must be in the future",
  path: ["date"],
}).refine((data) => data.type !== "Other" || data.customType.trim().length >= 3, {
  message: "Name the type of event, for example Animal Welfare",
  path: ["customType"],
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

export const joinFormSchema = z.object({
  travel: z.enum(TRAVEL_MODES, { message: "Tell us how you will get there" }),
  leaveAt: z.string().regex(/^\d{2}:\d{2}$/, "Tell us what time you will leave"),
});

export const reportFormSchema = z
  .object({
    itemsDistributed: z
      .array(z.object({ item: z.string().trim().min(1, "Item name"), quantity: z.number().int().min(0, "0 or more") }))
      .max(20),
    peopleReached: z.number({ message: "Enter a number" }).int().min(0, "Cannot be negative"),
    notes: z.string().trim().max(2000, "Notes are too long"),
    photos: z.array(z.url("Enter a valid photo URL")).max(6, "Add at most 6 photos"),
    photoConsent: z.boolean(),
  })
  .refine((report) => report.photos.length === 0 || report.photoConsent, {
    message: "Confirm you have consent for the photos (faces blurred or permission given)",
    path: ["photoConsent"],
  });

export type ReportFormValues = z.infer<typeof reportFormSchema>;

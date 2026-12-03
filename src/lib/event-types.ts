import {
  BookOpen,
  Droplet,
  HandHelping,
  HeartPulse,
  type LucideIcon,
  Shirt,
  Soup,
  Sprout,
  Trash2,
  Waves,
} from "lucide-react";
import type { EventType } from "./types";

type TypeMeta = { slug: string; icon: LucideIcon; color: string; cover: string };

export const TYPE_META: Record<EventType, TypeMeta> = {
  "Winter Clothes": { slug: "winter-clothes", icon: Shirt, color: "#2f6f8f", cover: "/covers/winter-clothes.svg" },
  "Food Distribution": { slug: "food-distribution", icon: Soup, color: "#c2502a", cover: "/covers/food-distribution.svg" },
  "Flood Relief": { slug: "flood-relief", icon: Waves, color: "#25627a", cover: "/covers/flood-relief.svg" },
  Cleanup: { slug: "cleanup", icon: Trash2, color: "#3f7d4f", cover: "/covers/cleanup.svg" },
  Plantation: { slug: "plantation", icon: Sprout, color: "#4d8a3c", cover: "/covers/plantation.svg" },
  "Health Camp": { slug: "health-camp", icon: HeartPulse, color: "#b2445a", cover: "/covers/health-camp.svg" },
  Education: { slug: "education", icon: BookOpen, color: "#c98a1d", cover: "/covers/education.svg" },
  "Blood Donation Camp": { slug: "blood-donation-camp", icon: Droplet, color: "#a83232", cover: "/covers/blood-donation-camp.svg" },
  Other: { slug: "other", icon: HandHelping, color: "#76598a", cover: "/covers/other.svg" },
};

export function typeLabel(event: { type: EventType; customType?: string | null }) {
  return event.type === "Other" && event.customType ? event.customType : event.type;
}

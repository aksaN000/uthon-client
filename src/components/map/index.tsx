"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const loading = () => <Skeleton className="h-[560px] w-full rounded-2xl" />;

export const EventsMap = dynamic(() => import("./EventsMap"), { ssr: false, loading });
export const SmallEventMap = dynamic(() => import("./EventsMap"), { ssr: false, loading: () => <Skeleton className="h-80 w-full rounded-2xl" /> });
export const LocationPicker = dynamic(() => import("./LocationPicker"), { ssr: false, loading });
export const CoverageMap = dynamic(() => import("./CoverageMap"), { ssr: false, loading });
